"""
tests/conftest.py — Global fixtures for core Losna CLI tests.
Ensures SQLite schema is initialized for clean test environments (e.g. CI/CD runners).
"""

import os
import pytest
from src.agent import db
from src.agent import config

@pytest.fixture(autouse=True, scope="session")
def initialize_test_database(tmp_path_factory):
    """Initializes a throwaway SQLite database so tests never touch the user's real chats."""
    original = db.DB_PATH
    db.DB_PATH = str(tmp_path_factory.mktemp("losna_db") / "test_agent_data.db")
    db.init_db()
    yield
    db.DB_PATH = original
