"""
Root conftest.py — shared by tests/ and evals/.
Points the app at a throwaway SQLite database so test runs never touch the user's real chats,
and so a fresh checkout (CI) has the schema initialized.
"""

import pytest
from src.agent import db, memory


@pytest.fixture(autouse=True, scope="session")
def initialize_test_database(tmp_path_factory):
    original = db.DB_PATH
    db.DB_PATH = str(tmp_path_factory.mktemp("losna_db") / "test_agent_data.db")
    db.init_db()
    yield
    db.DB_PATH = original


@pytest.fixture(autouse=True)
def inline_memory_consolidation(monkeypatch):
    """Run memory consolidation inline so no background thread outlives a test's mocks."""
    monkeypatch.setattr(memory, "BACKGROUND_CONSOLIDATION", False)
