"""
Thin wrapper around the Anthropic API.

If ANTHROPIC_API_KEY is not set, every method falls back to a clearly-labeled
placeholder response so the rest of the app (and a demo/grader) works without
any key configured. Once a key is added to backend/.env, real responses kick
in automatically — no other code changes needed.
"""

import time

from app.core.config import get_settings

settings = get_settings()

_client = None
if settings.ai_enabled:
    try:
        import anthropic

        _client = anthropic.Anthropic(api_key=settings.anthropic_api_key)
    except Exception:
        _client = None

MODEL = "claude-sonnet-4-6"


def is_live() -> bool:
    return _client is not None


def complete(system_prompt: str, user_prompt: str, max_tokens: int = 1024) -> str:
    """Send a single-turn prompt to Claude, or return a mock string if no key is set."""
    if not _client:
        return (
            "[PLACEHOLDER RESPONSE — set ANTHROPIC_API_KEY in backend/.env to enable "
            "live AI responses]\n\n"
            f"Mock reply to: {user_prompt[:200]}"
        )

    response = _client.messages.create(
        model=MODEL,
        max_tokens=max_tokens,
        system=system_prompt,
        messages=[{"role": "user", "content": user_prompt}],
    )
    return "".join(block.text for block in response.content if block.type == "text")


def chat(system_prompt: str, messages: list[dict], max_tokens: int = 1024) -> str:
    """Send a multi-turn conversation to Claude, or return a mock string if no key is set."""
    if not _client:
        last_user = next((m["content"] for m in reversed(messages) if m["role"] == "user"), "")
        return (
            "[PLACEHOLDER RESPONSE — set ANTHROPIC_API_KEY in backend/.env to enable "
            "live AI responses]\n\n"
            f"Mock reply to: {last_user[:200]}"
        )

    response = _client.messages.create(
        model=MODEL,
        max_tokens=max_tokens,
        system=system_prompt,
        messages=messages,
    )
    return "".join(block.text for block in response.content if block.type == "text")


def stream_chat(system_prompt: str, messages: list[dict], max_tokens: int = 1024):
    """
    Generator that yields text chunks as they arrive, so the UI can render the
    reply progressively instead of waiting for the full response.

    Falls back to a simulated word-by-word stream of a placeholder message
    when no ANTHROPIC_API_KEY is configured, so the streaming UI can still be
    demoed/tested without a key.
    """
    if not _client:
        last_user = next((m["content"] for m in reversed(messages) if m["role"] == "user"), "")
        mock_text = (
            "[PLACEHOLDER RESPONSE — set ANTHROPIC_API_KEY in backend/.env to enable "
            f"live AI responses]\n\nMock reply to: {last_user[:200]}"
        )
        for word in mock_text.split(" "):
            yield word + " "
            time.sleep(0.03)
        return

    with _client.messages.stream(
        model=MODEL,
        max_tokens=max_tokens,
        system=system_prompt,
        messages=messages,
    ) as stream:
        for text in stream.text_stream:
            yield text
