"""
skills_loader.py — Loads project context and SKILL.md packages for system prompts.

Two layers:
1. README.md at project root — loaded in full as static context.
2. <name>/SKILL.md — only short descriptions are loaded upfront.
   The full content is loaded on demand via read_skill() when requested.
   Skills come from two places: the built-in set bundled inside the package
   (builtin_skills/) and the project's ./skills/ folder. A project skill with
   the same name overrides the built-in one.
"""

import os
from . import config

README_MAX_CHARS = 20000   # Cap so a giant README cannot overflow prompt
SKILL_MAX_CHARS = 20000    # Cap for a single skill's full content when loaded


def _builtin_skills_dir():
    """Absolute path of the skills bundled with the package."""
    return os.path.join(os.path.dirname(os.path.abspath(__file__)), "builtin_skills")


def _project_skills_dir():
    """Absolute path of the current project's ./skills folder."""
    return os.path.join(_project_root(), "skills")


def find_skill_file(folder):
    """
    Returns the path of the SKILL.md inside a skill folder, matching the file
    name case-insensitively (so SKILL.MD works on case-sensitive filesystems).
    Returns None if the folder has no skill file.
    """
    exact = os.path.join(folder, "SKILL.md")
    if os.path.isfile(exact):
        return exact
    try:
        for entry in os.listdir(folder):
            if entry.lower() == "skill.md" and os.path.isfile(os.path.join(folder, entry)):
                return os.path.join(folder, entry)
    except OSError:
        pass
    return None


def _skill_roots():
    """Skill directories in priority order (project overrides built-in)."""
    return [_project_skills_dir(), _builtin_skills_dir()]


def _project_root():
    """
    Resolves the canonical project root directory path.

    Returns:
        str: Absolute path to the current working directory root.
    """
    return os.path.realpath(os.getcwd())


def load_readme():
    """
    Reads README.md at the project root in full, if it exists.

    Returns:
        str: Full or truncated README content, or empty string if not present.
    """
    root = _project_root()
    readme_path = os.path.join(root, "README.md")

    if not os.path.exists(readme_path):
        return ""

    try:
        with open(readme_path, "r", encoding="utf-8") as f:
            content = f.read()
    except Exception as e:
        print(f"  [Skills]: Could not read README.md ({e})")
        return ""

    if len(content) > README_MAX_CHARS:
        content = content[:README_MAX_CHARS] + "\n\n[...README truncated, too long to include in full...]"

    return content


def _extract_description(content, skill_name):
    """
    Extracts a one-line description out of a SKILL.md file's content.

    Args:
        content (str): Full text of SKILL.md.
        skill_name (str): Skill folder name fallback.

    Returns:
        str: Description string extracted from SKILL.md.
    """
    lines = content.splitlines()

    for line in lines:
        stripped = line.strip()
        if stripped.lower().startswith("description:"):
            return stripped[len("description:"):].strip()

    for line in lines:
        stripped = line.strip()
        if stripped and not stripped.startswith("#") and not stripped.startswith("---"):
            return stripped[:200]

    return f"(no description provided for '{skill_name}')"


def list_skills():
    """
    Scans <name>/SKILL.md in the project's ./skills folder and the built-in
    skills bundled with the package. Project skills override built-in ones.

    Returns:
        list[dict]: List of skill dicts containing 'name', 'description', and 'path'.
    """
    found = {}
    # Reversed so the higher-priority (project) root is written last and wins.
    for skills_dir in reversed(_skill_roots()):
        if not os.path.isdir(skills_dir):
            continue
        try:
            entries = sorted(os.listdir(skills_dir))
        except Exception as e:
            print(f"  [Skills]: Could not scan skills directory ({e})")
            continue

        for entry in entries:
            skill_folder = os.path.join(skills_dir, entry)
            if not os.path.isdir(skill_folder):
                continue
            skill_file = find_skill_file(skill_folder)
            if not skill_file:
                continue

            try:
                with open(skill_file, "r", encoding="utf-8") as f:
                    content = f.read()
            except Exception as e:
                print(f"  [Skills]: Could not read {skill_file} ({e})")
                continue

            found[entry] = {
                "name": entry,
                "description": _extract_description(content, entry),
                "path": os.path.join("skills", entry, "SKILL.md"),
            }

    return [found[name] for name in sorted(found)]


def build_skills_prompt_block():
    """
    Formats the skills list for inclusion in the system prompt.

    Returns:
        str: Formatted system prompt block summarizing available skills.
    """
    skills = [s for s in list_skills() if not config.is_skill_disabled(s["name"])]
    if not skills:
        return ""

    lines = [
        "\n\nAVAILABLE SKILLS (call the 'read_skill' tool to load full details when a task needs one):",
    ]
    for s in skills:
        lines.append(f"- {s['name']}: {s['description']}")
    lines.append(
        "\nIf a task matches MORE THAN ONE skill (e.g. a security review that also "
        "requires careful code reading), call 'read_skill' for every relevant skill "
        "before starting the task - you can pass multiple skill names at once as a "
        "comma-separated list (e.g. skill_name='security-review,code-navigation') "
        "instead of calling the tool once per skill."
    )
    return "\n".join(lines)


def read_skill(skill_name):
    """
    Tool function: loads full content of one or more skills' SKILL.md on demand.

    Args:
        skill_name (str): Single skill name or comma-separated list of skill names.

    Returns:
        str: Markdown content of requested skill(s) or error string.
    """
    if not skill_name or not skill_name.strip():
        return "Error: No skill name provided."

    names = [n.strip() for n in skill_name.split(",") if n.strip()]
    if not names:
        return "Error: No valid skill name provided."

    results = []
    for name in names:
        if config.is_skill_disabled(name):
            results.append(f"Error: Skill '{name}' is currently disabled.")
            continue

        if "/" in name or "\\" in name or ".." in name:
            results.append(f"Error: Invalid skill name '{name}'.")
            continue

        skill_file = None
        blocked = False
        for root_dir in _skill_roots():
            base = os.path.realpath(root_dir)
            candidate = find_skill_file(os.path.join(base, name))
            if not candidate:
                continue
            candidate = os.path.realpath(candidate)
            # Guard against path traversal / symlink tricks
            if os.path.commonpath([base, candidate]) != base:
                blocked = True
                continue
            skill_file = candidate
            break

        if not skill_file:
            if blocked:
                results.append(f"Error: Security block! Invalid skill path for '{name}'.")
            else:
                results.append(f"Error: Skill '{name}' not found. Use one of the listed skill names.")
            continue

        try:
            with open(skill_file, "r", encoding="utf-8") as f:
                content = f.read()
        except Exception as e:
            results.append(f"Error reading skill '{name}': {str(e)}")
            continue

        if len(content) > SKILL_MAX_CHARS:
            content = content[:SKILL_MAX_CHARS] + "\n\n[...skill content truncated...]"

        results.append(f"Content of skill '{name}':\n{content}")

    return "\n\n---\n\n".join(results)