"""Tests for bundled skills, case-tolerant SKILL.md lookup, and DB path resolution."""

import os

from src.agent import db, skills_loader


def _write_skill(base, name, filename="SKILL.md", body="# Title\nDesc line.\n"):
    folder = base / name
    folder.mkdir(parents=True)
    (folder / filename).write_text(body, encoding="utf-8")


def test_builtin_skills_listed_outside_project(tmp_path, monkeypatch):
    monkeypatch.setattr(skills_loader, "_project_root", lambda: str(tmp_path))
    names = {s["name"] for s in skills_loader.list_skills()}
    assert {"code-navigation", "file-editing", "git-operations"} <= names


def test_project_skill_overrides_builtin(tmp_path, monkeypatch):
    monkeypatch.setattr(skills_loader, "_project_root", lambda: str(tmp_path))
    _write_skill(tmp_path / "skills", "file-editing", body="# X\nCustom override text.\n")
    assert "Custom override" in skills_loader.read_skill("file-editing")


def test_uppercase_skill_filename_is_found(tmp_path, monkeypatch):
    monkeypatch.setattr(skills_loader, "_project_root", lambda: str(tmp_path))
    _write_skill(tmp_path / "skills", "my-skill", filename="SKILL.MD", body="# T\nUpper ext skill.\n")
    assert "my-skill" in {s["name"] for s in skills_loader.list_skills()}
    assert "Upper ext skill" in skills_loader.read_skill("my-skill")


def test_read_skill_blocks_traversal(tmp_path, monkeypatch):
    monkeypatch.setattr(skills_loader, "_project_root", lambda: str(tmp_path))
    assert "Invalid skill name" in skills_loader.read_skill("../secret")


def test_db_path_env_override(tmp_path, monkeypatch):
    target = tmp_path / "custom.db"
    monkeypatch.setenv("LOSNA_DB_PATH", str(target))
    assert db._resolve_db_path() == str(target)


def test_db_path_defaults_to_home_and_migrates_legacy(tmp_path, monkeypatch):
    monkeypatch.delenv("LOSNA_DB_PATH", raising=False)
    monkeypatch.setattr(os.path, "expanduser", lambda p: str(tmp_path) if p == "~" else p)
    legacy = tmp_path / "legacy.db"
    legacy.write_bytes(b"legacy-data")
    monkeypatch.setattr(db, "_LEGACY_DB_PATH", str(legacy))

    path = db._resolve_db_path()
    assert path == os.path.join(str(tmp_path), ".losna", "agent_data.db")
    with open(path, "rb") as f:
        assert f.read() == b"legacy-data"
    assert legacy.exists()  # old file is left untouched
