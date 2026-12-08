import os
import time
import json
import threading
from openrouter import OpenRouter
from . import db
from .logger import get_logger

logger = get_logger(__name__)

def _extract_json_array(text):
    """
    Extract raw JSON array substring between '[' and ']' from LLM output,
    stripping markdown fences and extraneous leading/trailing text.
    """
    if not text:
        return ""
    cleaned = text.strip()
    if "```" in cleaned:
        lines = cleaned.splitlines()
        filtered = [l for l in lines if not l.strip().startswith("```")]
        cleaned = "\n".join(filtered).strip()

    start_idx = cleaned.find("[")
    end_idx = cleaned.rfind("]")
    if start_idx != -1 and end_idx != -1 and end_idx > start_idx:
        return cleaned[start_idx : end_idx + 1]
    return cleaned


def _parse_yaml_like_facts(text):
    """
    Fallback for models that answer FACTS as a YAML-style list instead of the requested JSON:

        - action: ADD
          text: The user's name is Sam.
          is_pinned: true

    Returns a list of fact dicts (only the known keys); [] if nothing recognizable is found.
    """
    known = {"action", "text", "old", "is_pinned"}
    items = []
    current = None
    for line in text.splitlines():
        stripped = line.strip()
        if not stripped or stripped in ("[", "]"):
            continue
        if stripped.startswith("- "):
            current = {}
            items.append(current)
            stripped = stripped[2:].strip()
        if current is None or ":" not in stripped:
            continue
        key, _, value = stripped.partition(":")
        key = key.strip().strip("\"'").lower()
        if key not in known:
            continue
        value = value.strip().strip(",").strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        if key == "is_pinned":
            current[key] = value.lower() == "true"
        else:
            current[key] = value
    return [i for i in items if i.get("action") or i.get("text")]


def _parse_compaction_response(raw_text):
    """
    Split a combined 'SUMMARY: ... FACTS: [...]' response into (summary, facts).
    FACTS is expected to be a JSON array of objects:
    [
        {"action": "ADD", "text": "...", "is_pinned": false},
        {"action": "SUPERSEDE", "old": "...", "text": "...", "is_pinned": false},
        {"action": "SKIP", "text": "..."}
    ]
    Also supports fallback list of strings if model returns plain string array.
    """
    summary = raw_text.strip()
    facts = []

    if "FACTS:" in raw_text:
        summary_part, facts_part = raw_text.split("FACTS:", 1)
        summary_part = summary_part.strip()
        if summary_part.upper().startswith("SUMMARY:"):
            summary_part = summary_part[len("SUMMARY:"):].strip()
        summary = summary_part or summary

        json_str = _extract_json_array(facts_part)
        try:
            parsed = json.loads(json_str)
            if isinstance(parsed, list):
                for item in parsed:
                    if isinstance(item, dict):
                        facts.append(item)
                    elif isinstance(item, str) and item.strip():
                        facts.append({"action": "ADD", "text": item.strip()})
        except Exception as exc:
            # Keep the raw model output in the log (not on screen) so the failure can be diagnosed.
            logger.warning("FACTS JSON parse failed (%s). Raw FACTS section (first 1500 chars): %r",
                           exc, facts_part.strip()[:1500])
            facts = _parse_yaml_like_facts(facts_part)
            if facts:
                logger.info("Recovered %d facts from a YAML-style FACTS section", len(facts))
            else:
                print("  [Warning]: Could not parse FACTS JSON from LLM response.")
    elif raw_text.strip().upper().startswith("SUMMARY:"):
        summary = raw_text.strip()[len("SUMMARY:"):].strip()

    return summary, facts


def _apply_extracted_facts(extracted_facts, session_id):
    """
    Applies the LLM's ADD / SUPERSEDE / SKIP decisions to long-term memory.

    Network and disk work is batched: all new texts are embedded in ONE API call and the
    existing memory is loaded ONCE, then reused for every duplicate check. Facts saved earlier
    in the same batch count as known, so near-duplicates inside one batch are also skipped.

    Returns:
        tuple[int, int, int, int]: (saved, superseded, skipped, auto_pinned)
    """
    parsed = []
    for item in extracted_facts:
        action = str(item.get("action", "ADD")).upper()
        text = str(item.get("text", "")).strip()
        old_text = str(item.get("old", "")).strip()
        is_pinned = bool(item.get("is_pinned", False))
        parsed.append((action, text, old_text, is_pinned))

    texts_to_embed = []
    for action, text, old_text, _pinned in parsed:
        if text and ((action == "SUPERSEDE" and old_text) or action == "ADD") and text not in texts_to_embed:
            texts_to_embed.append(text)
    vectors = dict(zip(texts_to_embed, db.embed_facts(texts_to_embed)))
    index = db.load_memory_index() if texts_to_embed else None

    saved = superseded = skipped = pinned_cnt = 0
    for action, text, old_text, is_pinned in parsed:
        if is_pinned:
            pinned_cnt += 1
        vec = vectors.get(text)

        if action == "SUPERSEDE" and old_text:
            db.delete_fact_by_text(old_text, replaced_by_text=text)
            if index is not None:
                index.remove_text(old_text)
            if text:
                db.save_memory_fact(text, session_id, is_pinned=is_pinned, vector=vec)
                index.add(text, vec)
                superseded += 1
        elif action == "ADD" and text:
            if not index.is_duplicate(text, vec):
                db.save_memory_fact(text, session_id, is_pinned=is_pinned, vector=vec)
                index.add(text, vec)
                saved += 1
            else:
                skipped += 1
        elif action == "SKIP":
            skipped += 1

    return saved, superseded, skipped, pinned_cnt


def compact_memory(conversation_history, max_active_messages, keep_recent, model_name, system_prompt, session_id=None):
    """
    Function: Triggers memory compaction if active history exceeds max_active_messages.
    Extracts durable facts with structured LLM decisions (ADD, SUPERSEDE, SKIP, is_pinned)
    and updates SQLite long-term memory.

    Returns:
        list: The updated conversation history (compacted or not).
    """
    if len(conversation_history) > max_active_messages:
        print("\n  [System]: Memory full. Triggering Compaction...")
        
        messages_to_compact = conversation_history[:-keep_recent] if keep_recent > 0 else conversation_history
        recent_messages = conversation_history[-keep_recent:] if keep_recent > 0 else []
        
        db.archive_messages(session_id, messages_to_compact)
        print(f"  [Storage]: Archived {len(messages_to_compact)} messages.")

        newly_archived_count = sum(1 for m in messages_to_compact if m.get("role") != "system")
        
        # Fetch existing facts from DB to provide to LLM for deduplication and supersede checks
        existing_facts = db.get_all_fact_texts()
        existing_facts_block = "\n".join(f"- {f}" for f in existing_facts) if existing_facts else "None"

        combined_prompt = (
            "You are compacting a conversation history into durable facts.\n\n"
            f"--- EXISTING FACTS IN MEMORY DATABASE ---\n{existing_facts_block}\n\n"
            "Read the messages below and respond in EXACTLY this format:\n\n"
            "SUMMARY: <a concise summary of the key context from these messages>\n"
            "FACTS: <a valid JSON array (square brackets, double-quoted keys; NOT YAML, NOT a bullet list) of objects with keys:\n"
            "  - \"action\": \"ADD\" | \"SUPERSEDE\" | \"SKIP\"\n"
            "  - \"text\": \"<new or updated fact sentence>\"\n"
            "  - \"old\": \"<exact text of old fact being replaced>\" (ONLY required if action is \"SUPERSEDE\")\n"
            "  - \"is_pinned\": true | false (Set true ONLY for core identity e.g. user name, primary language preference, medical/allergy safety, or critical rules; false for general facts)\n"
            ">\n\n"
            "Rules for FACTS:\n"
            "1. ADD: New durable fact not covered by existing facts.\n"
            "2. SUPERSEDE: New fact updates, replaces, or contradicts an existing fact.\n"
            "3. SKIP: Fact is already fully covered in EXISTING FACTS.\n\n"
            "Messages to compact:\n"
        )
        for msg in messages_to_compact:
            combined_prompt += f"{msg['role'].upper()}: {msg.get('content') or ''}\n"
            
        try:
            print("  [System]: Compacting context (summarizing + extracting memory via LLM)...")
            compaction_start_time = time.time()
            
            from . import config
            with OpenRouter(api_key=config.OPENROUTER_API_KEY) as client:
                sum_response = client.chat.send(
                    model=model_name,
                    messages=[{"role": "user", "content": combined_prompt}]
                )
                raw_content = sum_response.choices[0].message.content
                
            compaction_duration = time.time() - compaction_start_time
            compacted_summary, extracted_facts = _parse_compaction_response(raw_content)

            if extracted_facts:
                saved, superseded, skipped, pinned_cnt = _apply_extracted_facts(extracted_facts, session_id)
                print(f"  [Memory]: LLM Actions -> Saved: {saved}, Superseded: {superseded}, Skipped: {skipped} (Auto-Pinned: {pinned_cnt})")

            # Consolidation can take several seconds (LLM call), so it runs off the user's turn.
            start_consolidation(model_name, session_id=session_id)

            prev_archived_count, _ = db.get_compaction_state(session_id)
            db.update_compaction_state(session_id, prev_archived_count + newly_archived_count, compacted_summary)
            
            # Fetch active Hybrid Relevant Facts for last user query
            last_user_msg = conversation_history[-1].get("content", "") if conversation_history else ""
            relevant_facts = db.load_relevant_memory(last_user_msg, session_id=session_id)

            from . import prompts
            use_cache = bool(model_name and ("anthropic" in model_name.lower() or "claude" in model_name.lower()))
            system_msg = prompts.build_system_message(
                previous_summary=compacted_summary,
                relevant_facts=relevant_facts,
                use_cache_control=use_cache
            )

            updated_history = [system_msg] + recent_messages
            print(f"  [System]: Compaction complete in {compaction_duration:.2f}s. Context compressed.\n")
            return updated_history
            
        except Exception as e:
            print(f"  [System Error]: Compaction failed ({e}). Using sliding window.")
            return recent_messages
            
    return conversation_history


# ---------------------------------------------------------------------------
# Long-term memory consolidation
# ---------------------------------------------------------------------------

CONSOLIDATION_THRESHOLD = 40   # trigger when unpinned facts exceed this
CONSOLIDATION_TARGET    = 20   # merge down to at most this many

CONSOLIDATION_PROMPT = """\
You are a memory-management system. Below is a list of {count} facts previously \
learned about the user across multiple conversations.

Your job is to produce a SHORTER, HIGHER-QUALITY list of at most {target} facts by applying these rules:

1. **Merge** facts that talk about the same topic into one richer sentence.
2. **Supersede**: When a newer fact contradicts an older one, keep ONLY the newer version.
3. **Deduplicate**: Drop facts that are near-identical in meaning, keeping the more detailed one.
4. **Preserve breadth**: Do not over-merge unrelated facts. Each output fact should cover one coherent topic.
5. **Keep it factual**: Do not invent new information. Only combine or prune what is given.

Return ONLY a JSON array of plain-text strings. No objects, no markdown fences, no commentary.
Example output: ["User's name is Nell", "User works as a DevOps engineer"]

--- FACTS ---
{facts}
"""


def consolidate_memory(model_name, session_id=None, quiet=False):
    """
    Merge and deduplicate long-term facts when unpinned facts exceed the threshold.

    quiet=True logs instead of printing; required when running in a background thread,
    because stdout belongs to the interactive prompt.
    """
    def say(msg):
        if quiet:
            logger.info("Memory consolidation: %s", msg.replace("  [Memory]: ", "", 1))
        else:
            print(msg)

    try:
        total = int(db.count_memory(include_pinned=False, session_id=session_id))
    except Exception:
        total = 0

    if total <= CONSOLIDATION_THRESHOLD:
        return

    facts_with_ids = db.load_all_memory_with_ids(limit=total, session_id=session_id)
    if not facts_with_ids:
        return

    target_ids = [item[0] for item in facts_with_ids]
    all_facts = [item[1] for item in facts_with_ids]
    numbered = "\n".join(f"{i+1}. {f}" for i, f in enumerate(all_facts))

    prompt = CONSOLIDATION_PROMPT.format(
        count=len(all_facts),
        target=CONSOLIDATION_TARGET,
        facts=numbered,
    )

    try:
        say(f"  [Memory]: {total} unpinned facts exceed threshold ({CONSOLIDATION_THRESHOLD}). Consolidating...")
        consolidation_start = time.time()

        from . import config
        with OpenRouter(api_key=config.OPENROUTER_API_KEY) as client:
            response = client.chat.send(
                model=model_name,
                messages=[{"role": "user", "content": prompt}],
            )
            raw = response.choices[0].message.content.strip()

        json_str = _extract_json_array(raw)
        consolidated = json.loads(json_str)
        if not isinstance(consolidated, list) or len(consolidated) == 0:
            say("  [Memory]: Consolidation returned invalid data. Skipping.")
            return

        consolidated = [str(f).strip() for f in consolidated if str(f).strip()][:CONSOLIDATION_TARGET]

        db.replace_all_memory(consolidated, target_ids=target_ids, source_session_id=session_id)
        duration = time.time() - consolidation_start
        say(f"  [Memory]: Consolidated {total} → {len(consolidated)} unpinned facts in {duration:.2f}s.")

    except Exception as e:
        say(f"  [Memory]: Consolidation failed ({e}). Will retry next cycle.")


# Tests set this to False so consolidation runs inline and deterministically.
BACKGROUND_CONSOLIDATION = True
_consolidation_lock = threading.Lock()


def start_consolidation(model_name, session_id=None):
    """
    Runs consolidate_memory off the caller's thread so the user's turn is not blocked.

    A second request while one is still running is skipped (non-blocking lock), so threads
    never stack up. The thread is a daemon, logs instead of printing, and swallows all errors.
    """
    if not BACKGROUND_CONSOLIDATION:
        consolidate_memory(model_name, session_id=session_id)
        return None

    def _worker():
        try:
            consolidate_memory(model_name, session_id=session_id, quiet=True)
        except Exception:
            logger.exception("Background memory consolidation crashed")
        finally:
            _consolidation_lock.release()

    if not _consolidation_lock.acquire(blocking=False):
        logger.info("Memory consolidation already running; skipping this cycle")
        return None
    thread = threading.Thread(target=_worker, name="memory-consolidation", daemon=True)
    thread.start()
    return thread
