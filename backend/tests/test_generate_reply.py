"""
Unit tests for the /generate-reply endpoint (Task 3.4).

Requirements: 2.1, 2.2, 2.3, 3.1, 3.2
"""
import pytest

# conftest.py patches google.generativeai and sets GEMINI_API_KEY before this import
import sys
import importlib


@pytest.fixture(scope="module")
def app():
    """Import and return the Flask app after env/SDK mocks are in place."""
    # Remove any cached import so conftest patches take effect
    if "app" in sys.modules:
        del sys.modules["app"]
    import app as flask_app
    flask_app.app.config["TESTING"] = True
    return flask_app.app


@pytest.fixture()
def client(app):
    return app.test_client()


# ---------------------------------------------------------------------------
# 1. No body → 400
# ---------------------------------------------------------------------------
def test_no_body_returns_400(client):
    resp = client.post("/generate-reply", content_type="application/json")
    assert resp.status_code == 400


# ---------------------------------------------------------------------------
# 2. Empty email_text → 400
# ---------------------------------------------------------------------------
def test_empty_email_text_returns_400(client):
    resp = client.post(
        "/generate-reply",
        json={"email_text": "", "tone": "formal"},
    )
    assert resp.status_code == 400
    assert "error" in resp.get_json()


# ---------------------------------------------------------------------------
# 3. Whitespace-only email_text → 400
# ---------------------------------------------------------------------------
def test_whitespace_email_text_returns_400(client):
    resp = client.post(
        "/generate-reply",
        json={"email_text": "   \t\n  ", "tone": "casual"},
    )
    assert resp.status_code == 400
    assert "error" in resp.get_json()


# ---------------------------------------------------------------------------
# 4. Invalid tone → 400
# ---------------------------------------------------------------------------
def test_invalid_tone_returns_400(client):
    resp = client.post(
        "/generate-reply",
        json={"email_text": "Hello", "tone": "rude"},
    )
    assert resp.status_code == 400
    assert "error" in resp.get_json()


# ---------------------------------------------------------------------------
# 5. Valid payload + mocked model → 200 + { reply: ... }
# ---------------------------------------------------------------------------
def test_valid_payload_returns_200_with_reply(client, mocker):
    import app as flask_app

    mock_response = mocker.MagicMock()
    mock_response.text = "Hello"
    mocker.patch.object(flask_app.model, "generate_content", return_value=mock_response)

    resp = client.post(
        "/generate-reply",
        json={"email_text": "Please reply to this.", "tone": "formal"},
    )
    assert resp.status_code == 200
    data = resp.get_json()
    assert data == {"reply": "Hello"}


# ---------------------------------------------------------------------------
# 6. model.generate_content raises Exception → 500 + { error: ... }
# ---------------------------------------------------------------------------
def test_api_exception_returns_500(client, mocker):
    import app as flask_app

    mocker.patch.object(
        flask_app.model, "generate_content", side_effect=Exception("API error")
    )

    resp = client.post(
        "/generate-reply",
        json={"email_text": "Please reply to this.", "tone": "professional"},
    )
    assert resp.status_code == 500
    data = resp.get_json()
    assert data == {"error": "API error"}
