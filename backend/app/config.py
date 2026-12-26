import os
from typing import List
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Pathfinder: Comparative Analysis of Shortest-Path Algorithms on Real-World Road Networks"
    VERSION: str = "2.0.0"
    API_PREFIX: str = "/api"
    
    # Engine service mode: "cpp" (Native C++ DSA Engine) or "mock" (Fallback simulated data)
    SERVICE_MODE: str = os.getenv("SERVICE_MODE", "cpp")
    
    # Allowed CORS origins
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "*"
    ]
    
    class Config:
        env_file = ".env"

settings = Settings()
