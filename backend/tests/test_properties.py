"""
Property-based tests using Hypothesis (Tasks 2.2 + 3.2).

Property 1: Empty email_text always returns 400          — Validates: Requirements 1.2, 2.2
Property 2: Invalid tone always returns 400              — Validates: Requirements 1.2, 2.3
Property 7: build_prompt is deterministic + contains inputs — Validates: Requirements 4.1, 4.2
"""
import sys
import pytest
from hypothesis import given, settings, HealthCheck
import hypothesis.strategies as st

# conftest.py has already patched google.generativeai and set GEMINI_API_KEY


@pytest.fixture(scope="module")
def flask_app():
    if "app" in sys.modules:
        del sys.modules["app"]
    import app as _app
    _app.app.config["TESTING"] = True
    return _app.app


@pytest.fixture(scope="module")
def client(flask_app):
    return flask_app.test_client()


# ---------------------------------------------------------------------------
# Property 1: Empty / whitespace-only email_text → 400
# Validates: Requirements 1.2, 2.2
# ---------------------------------------------------------------------------
@given(
    email_text=st.text().filter(lambda s: s.strip() == ""),
    tone=st.sampled_from(["formal", "casual", "professional"]),
)
@settings(suppress_health_check=[HealthCheck.function_scoped_fixture], max_examples=50)
def test_property_empty_email_text_returns_400(email_text, tone, client):
    """**Validates: Requirements 1.2, 2.2**"""
    resp = client.post("/generate-reply", json={"email_text": email_text, "tone": tone})
    assert resp.status_code == 400
    assert "error" in resp.get_json()


# ---------------------------------------------------------------------------
# Property 2: Invalid tone → 400
# Validates: Requirements 1.2, 2.3
# ---------------------------------------------------------------------------
_VALID_TONES = {"formal", "casual", "professional"}


@given(
    email_text=st.text(min_size=1),
    tone=st.text().filter(lambda t: t not in _VALID_TONES),
)
@settings(suppress_health_check=[HealthCheck.function_scoped_fixture], max_examples=50)
def test_property_invalid_tone_returns_400(email_text, tone, client):
    """**Validates: Requirements 1.2, 2.3**"""
    resp = client.post("/generate-reply", json={"email_text": email_text, "tone": tone})
    assert resp.status_code == 400
    assert "error" in resp.get_json()


# ---------------------------------------------------------------------------
# Property 7: build_prompt is deterministic and contains both inputs
# Validates: Requirements 4.1, 4.2
# ---------------------------------------------------------------------------
@given(
    email_text=st.text(min_size=1),
    tone=st.sampled_from(["formal", "casual", "professional"]),
)
@settings(max_examples=100)
def test_property_build_prompt_deterministic_and_contains_inputs(email_text, tone):
    """**Validates: Requirements 4.1, 4.2**"""
    if "app" not in sys.modules:
        import app  # noqa: F401
    from app import build_prompt

    result1 = build_prompt(email_text, tone)
    result2 = build_prompt(email_text, tone)

    # Deterministic: same inputs → same output
    assert result1 == result2

    # Contains both inputs
    assert email_text in result1
    assert tone in result1
