
from fastapi import FastAPI

from app.core.config import settings


app = FastAPI(
    title=settings.APP_NAME,
    description="AI-powered voice and text assistant for Shriram Group of College",
    version=settings.APP_VERSION,
)


@app.get("/")
async def home():
    return {
        "message": f"Welcome to {settings.APP_NAME}!",
        "status": "running",
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
    }
