from app.core.config import settings

print("Application:", settings.APP_NAME)
print("Version:", settings.APP_VERSION)
print("LLM Provider:", settings.LLM_PROVIDER)
print("LLM Model:", settings.LLM_MODEL)
print("LLM URL:", settings.LLM_BASE_URL)