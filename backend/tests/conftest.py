"""
Pytest configuration: mock GEMINI_API_KEY and Google Generative AI SDK
before app.py is imported, so the module-level RuntimeError is never raised.
"""
import os
import sys
from unittest.mock import MagicMock, patch

import pytest

# ---------------------------------------------------------------------------
# Patch the google.generativeai module BEFORE app.py is imported.
# This prevents the real SDK from being loaded and avoids the RuntimeError
# that fires when GEMINI_API_KEY is missing.
# ---------------------------------------------------------------------------

# Build a lightweight fake for the genai module
_fake_genai = MagicMock()
_fake_model = MagicMock()
_fake_genai.GenerativeModel.return_value = _fake_model

# Register the fake in sys.modules so any `import google.generativeai` picks it up
sys.modules.setdefault("google", MagicMock())
sys.modules["google.generativeai"] = _fake_genai

# Ensure the env var is present for the duration of the test session
os.environ.setdefault("GEMINI_API_KEY", "test-key")


@pytest.fixture(autouse=True)
def _reset_fake_model():
    """Reset the shared mock model between tests so calls don't bleed over."""
    _fake_model.reset_mock()
    yield
