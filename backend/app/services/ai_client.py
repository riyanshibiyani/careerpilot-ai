try:
    import anthropic

    print("API KEY:", settings.anthropic_api_key[:10] if settings.anthropic_api_key else "EMPTY")

    _client = anthropic.Anthropic(api_key=settings.anthropic_api_key)
    print("Anthropic client initialized successfully")

except Exception as e:
    print("Anthropic initialization failed:", repr(e))
    _client = None
