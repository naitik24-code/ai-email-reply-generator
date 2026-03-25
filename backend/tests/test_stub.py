"""
Unit tests for the Flask backend — Task 6.2 (Phase 1 stub coverage).

Tests the /generate-reply endpoint for:
- Valid JSON → 200 + reply key
- Missing body → 400
- Missing email_text → defaults/validation
Requirements: 8.2, 8.3, 8.4, 8.5, 8.6
"""
import sys
import os
import pytest
from unittest.mock import MagicMock, patch


# ---------------------------------------------------------------------------
# Patch groq and env before importing app
# ---------------------------------------------------------------------------
@pytest.fixture(scope="module", autouse=True)
def patch_groq_and_env():
    os.environ.setdefault("GROQ_API_KEY", "test-key")
    fake_groq = MagicMock()
    fake_client = MagicMock()
    fake_choice = MagicMock()
    fake_choice.message.content = "Test reply"
    fake_client.chat.completions.create.return_value = MagicMock(choices=[fake_choice])
    fake_groq.Groq.return_value = fake_client
    with patch.dict(sys.modules, {"groq": fake_groq}):
        yield fake_client


@pytest.fixture(scope="module")
def app(patch_groq_and_env):
    if "app" in sys.modules:
        del sys.modules["app"]
    import app as flask_app
    flask_app.app.config["TESTING"] = True
    return flask_app.app


@pytest.fixture()
def client(app):
    return app.test_client()


# ---------------------------------------------------------------------------
# Test: missing body → 400
# ---------------------------------------------------------------------------
def test_missing_body_returns_400(client):
    resp = client.post("/generate-reply", content_type="application/json")
    assert resp.status_code == 400
    assert "error" in resp.get_json()


# ---------------------------------------------------------------------------
# Test: valid JSON → 200 + reply key present
# ---------------------------------------------------------------------------
def test_valid_json_returns_200_with_reply_key(client, mocker):
    import app as flask_app
    mock_choice = MagicMock()
    mock_choice.message.content = "Here is your reply."
    mocker.patch.object(
        flask_app.client.chat.completions,
        "create",
        return_value=MagicMock(choices=[mock_choice])
    )
    resp = client.post(
        "/generate-reply",
        json={"email_text": "Please reply to this.", "tone": "formal"}
    )
    assert resp.status_code == 200
    data = resp.get_json()
    assert "reply" in data


# ---------------------------------------------------------------------------
# Test: missing email_text → 400
# ---------------------------------------------------------------------------
def test_missing_email_text_returns_400(client):
    resp = client.post(
        "/generate-reply",
        json={"tone": "formal"}
    )
    assert resp.status_code == 400
    assert "error" in resp.get_json()


# ---------------------------------------------------------------------------
# Test: empty email_text → 400
# ---------------------------------------------------------------------------
def test_empty_email_text_returns_400(client):
    resp = client.post(
        "/generate-reply",
        json={"email_text": "", "tone": "professional"}
    )
    assert resp.status_code == 400
    assert "error" in resp.get_json()
