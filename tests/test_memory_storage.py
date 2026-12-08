"""Tests for compact vector storage, legacy migration, and consolidation behavior."""

import json
import sqlite3
import threading
from unittest.mock import patch

import pytest

from src.agent import db, memory
from src.agent import embedding_utils as eu


# --- vector encoding -------------------------------------------------------

def test_blob_round_trip_is_unit_length():
    blob = eu.vector_to_blob([3.0, 4.0])
    assert isinstance(blob, bytes) and len(blob) == 8  # two float32
    vec = eu.decode_unit_vector(blob)
    assert list(vec) == pytest.approx([0.6, 0.8], abs=1e-6)


def test_legacy_json_is_decoded_and_normalized():
    vec = eu.decode_unit_vector(json.dumps([3.0, 4.0]))
    assert list(vec) == pytest.approx([0.6, 0.8])


def test_decode_rejects_bad_input():
    assert eu.decode_unit_vector(None) is None
    assert eu.decode_unit_vector("not json") is None
    assert eu.decode_unit_vector(b"abc") is None  # not a multiple of 4 bytes
    assert eu.vector_to_blob([]) is None
    assert eu.vector_to_blob([0.0, 0.0]) is None


def test_dot_product_matches_cosine_and_guards_dimensions():
    a, b = [1.0, 2.0, 3.0], [3.0, -1.0, 2.0]
    ua, ub = eu.normalize_vector(a), eu.normalize_vector(b)
    assert eu.dot_product(ua, ub) == pytest.approx(eu.cosine_similarity(a, b))
    assert eu.dot_product([1.0, 0.0], [1.0, 0.0, 0.0]) == 0.0  # mismatch: no silent truncation
    assert eu.dot_product(None, [1.0]) == 0.0


# --- MemoryIndex -----------------------------------------------------------

def test_memory_index_semantic_and_exact_duplicates():
    index = db.MemoryIndex([
        {"fact_text": "Likes tea", "embedding": eu.vector_to_blob([1.0, 0.0])},
        {"fact_text": "Legacy fact", "embedding": json.dumps([0.0, 5.0])},
    ])
    assert index.is_duplicate("LIKES TEA ", None)              # exact, case-insensitive
    assert index.is_duplicate("Enjoys tea", [0.99, 0.05])      # semantic
    assert index.is_duplicate("Something legacy", [0.0, 1.0])  # legacy JSON row compared correctly
    assert not index.is_duplicate("Other", [0.0, 0.0, 1.0])    # dimension mismatch -> not a match


def test_memory_index_add_and_remove():
    index = db.MemoryIndex([])
    index.add("New fact", [1.0, 0.0])
    assert index.is_duplicate("New fact")
    assert index.is_duplicate("Reworded", [1.0, 0.01])
    index.remove_text("New fact")
    assert not index.is_duplicate("New fact")


# --- migration -------------------------------------------------------------

def test_init_db_migrates_legacy_embeddings(tmp_path, monkeypatch):
    path = str(tmp_path / "legacy.db")
    monkeypatch.setattr(db, "DB_PATH", path)
    db.init_db()

    conn = sqlite3.connect(path)
    conn.execute("INSERT INTO memory (fact_text, embedding, extracted_at, last_used_at) VALUES ('good', ?, 't', 't')",
                 (json.dumps([3.0, 4.0]),))
    conn.execute("INSERT INTO memory (fact_text, embedding, extracted_at, last_used_at) VALUES ('broken', 'not json', 't', 't')")
    conn.commit()
    conn.close()

    db.init_db()  # migration runs; malformed rows must not abort startup
    db.init_db()  # second run is a no-op

    conn = sqlite3.connect(path)
    rows = dict(conn.execute("SELECT fact_text, embedding FROM memory").fetchall())
    conn.close()
    assert isinstance(rows["good"], bytes)
    assert list(eu.decode_unit_vector(rows["good"])) == pytest.approx([0.6, 0.8], abs=1e-6)
    assert rows["broken"] == "not json"  # left untouched


# --- save / replace never embed inside a write transaction -------------------

def test_save_memory_fact_embeds_before_transaction(tmp_path, monkeypatch):
    monkeypatch.setattr(db, "DB_PATH", str(tmp_path / "t.db"))
    db.init_db()
    events = []
    real_get_connection = db.get_connection

    def tracking_get_connection(*a, **kw):
        events.append("connect")
        return real_get_connection(*a, **kw)

    def fake_embed(text):
        events.append("embed")
        return [1.0, 0.0]

    monkeypatch.setattr(db, "get_connection", tracking_get_connection)
    monkeypatch.setattr(db, "embed_passage", fake_embed)
    db.save_memory_fact("fact")
    assert events == ["embed", "connect"]


def test_save_memory_fact_with_precomputed_vector_skips_api(tmp_path, monkeypatch):
    monkeypatch.setattr(db, "DB_PATH", str(tmp_path / "t.db"))
    db.init_db()
    with patch.object(db, "embed_passage", side_effect=AssertionError("must not embed")):
        db.save_memory_fact("a", vector=[1.0, 0.0])
        db.save_memory_fact("b", vector=None)  # explicit "no vector": no API call either


def test_replace_all_memory_embeds_before_transaction(tmp_path, monkeypatch):
    monkeypatch.setattr(db, "DB_PATH", str(tmp_path / "t.db"))
    db.init_db()
    db.save_memory_fact("old", vector=None)
    events = []
    real_get_connection = db.get_connection
    monkeypatch.setattr(db, "get_connection", lambda *a, **k: (events.append("connect"), real_get_connection(*a, **k))[1])
    monkeypatch.setattr(db, "embed_passages_batch", lambda texts: (events.append("embed"), [[1.0, 0.0]] * len(texts))[1])

    assert db.replace_all_memory(["new"]) is True
    assert events == ["embed", "connect"]


def test_embed_facts_single_batch_and_failure_fallback(monkeypatch):
    calls = []
    monkeypatch.setattr(db, "embed_passages_batch", lambda t: (calls.append(list(t)), [[1.0]] * len(t))[1])
    assert db.embed_facts(["a", "b"]) == [[1.0], [1.0]]
    assert calls == [["a", "b"]]

    def boom(_):
        raise RuntimeError("network down")

    monkeypatch.setattr(db, "embed_passages_batch", boom)
    assert db.embed_facts(["a", "b"]) == [None, None]
    assert db.embed_facts([]) == []


# --- background consolidation ------------------------------------------------

def test_start_consolidation_inline_when_disabled():
    with patch.object(memory, "consolidate_memory") as mock_consolidate:
        assert memory.start_consolidation("m", session_id=1) is None
        mock_consolidate.assert_called_once_with("m", session_id=1)


def test_start_consolidation_background_is_quiet_and_not_stacked(monkeypatch):
    monkeypatch.setattr(memory, "BACKGROUND_CONSOLIDATION", True)
    started, release = threading.Event(), threading.Event()
    seen = {}

    def slow_consolidate(model, session_id=None, quiet=False):
        seen["quiet"] = quiet
        started.set()
        release.wait(5)

    monkeypatch.setattr(memory, "consolidate_memory", slow_consolidate)
    thread = memory.start_consolidation("m", session_id=1)
    assert thread is not None and thread.daemon
    assert started.wait(5)
    assert memory.start_consolidation("m", session_id=1) is None  # second request skipped while running
    release.set()
    thread.join(5)
    assert seen["quiet"] is True
    # lock released: a new run can start again
    thread2 = memory.start_consolidation("m", session_id=1)
    assert thread2 is not None
    thread2.join(5)


def test_background_consolidation_survives_errors(monkeypatch):
    monkeypatch.setattr(memory, "BACKGROUND_CONSOLIDATION", True)

    def crash(*a, **k):
        raise RuntimeError("boom")

    monkeypatch.setattr(memory, "consolidate_memory", crash)
    thread = memory.start_consolidation("m")
    thread.join(5)
    assert memory._consolidation_lock.acquire(blocking=False)  # released despite the crash
    memory._consolidation_lock.release()


# --- end to end with a real database ---------------------------------------

def test_apply_extracted_facts_end_to_end(tmp_path, monkeypatch):
    monkeypatch.setattr(db, "DB_PATH", str(tmp_path / "e2e.db"))
    db.init_db()
    db.save_memory_fact("User likes tea", vector=[1.0, 0.0])

    batch_calls = []

    def fake_batch(texts):
        batch_calls.append(list(texts))
        table = {"User enjoys tea": [0.99, 0.05], "User uses Windows": [0.0, 1.0], "User uses Windows 11": [0.02, 1.0]}
        return [table[t] for t in texts]

    monkeypatch.setattr(db, "embed_passages_batch", fake_batch)
    monkeypatch.setattr(db, "embed_passage", lambda t: (_ for _ in ()).throw(AssertionError("no per-fact embedding")))

    facts = [
        {"action": "ADD", "text": "User enjoys tea"},        # semantic duplicate of stored fact
        {"action": "ADD", "text": "User uses Windows"},      # new
        {"action": "ADD", "text": "User uses Windows 11"},   # near-duplicate of the one just saved
    ]
    saved, superseded, skipped, pinned = memory._apply_extracted_facts(facts, session_id=None)

    assert (saved, superseded, skipped) == (1, 0, 2)
    assert len(batch_calls) == 1
    assert sorted(db.get_all_fact_texts()) == ["User likes tea", "User uses Windows"]


def test_superseded_fact_no_longer_blocks_later_adds():
    """SUPERSEDE then ADD in one batch: the old fact's vector must not cause a false duplicate."""
    index = db.MemoryIndex([{"fact_text": "Editor is VS Code", "embedding": eu.vector_to_blob([1.0, 0.0])}])
    index.remove_text("Editor is VS Code")
    index.add("Editor is Neovim", [0.0, 1.0])
    assert not index.is_duplicate("Uses VS Code for notebooks", [0.99, 0.05])
    assert index.is_duplicate("Likes Neovim", [0.02, 1.0])


# --- YAML-style FACTS fallback (observed from a real model response) ----------

def test_parse_compaction_accepts_yaml_style_facts():
    raw = (
        "SUMMARY: user said hi.\n"
        "FACTS:\n"
        "- action: SKIP\n"
        "  text: Existing project fact.\n"
        "- action: ADD\n"
        "  text: The user's name is Sam.\n"
        "  is_pinned: true\n"
        "- action: SUPERSEDE\n"
        '  old: "User likes React"\n'
        '  text: "User likes Vue"\n'
    )
    summary, facts = memory._parse_compaction_response(raw)
    assert summary == "user said hi."
    assert facts == [
        {"action": "SKIP", "text": "Existing project fact."},
        {"action": "ADD", "text": "The user's name is Sam.", "is_pinned": True},
        {"action": "SUPERSEDE", "old": "User likes React", "text": "User likes Vue"},
    ]


def test_parse_compaction_unrecognizable_facts_gives_empty(capsys):
    _, facts = memory._parse_compaction_response("SUMMARY: x\nFACTS: not json at all")
    assert facts == []
    assert "Could not parse FACTS" in capsys.readouterr().out
