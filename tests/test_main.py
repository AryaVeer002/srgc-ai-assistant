
from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_home_endpoint():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {
        "message": "Welcome to SRGC AI Assistant!",
        "status": "running",
    }


def test_health_endpoint():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy",
        "service": "SRGC AI Assistant",
    }


def test_application_metadata():
    assert app.title == "SRGC AI Assistant"
    assert app.version == "0.1.0"
