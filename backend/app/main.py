from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api.network import router as network_router
from app.api.routes import router as routes_router
from app.api.comparison import router as comparison_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Backend API layer for Pathfinder: Comparative Analysis of 6 Shortest-Path Algorithms on Real-World Road Networks"
)

# Configure Cross-Origin Resource Sharing (CORS) for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health endpoint (as requested in Section 12)
@app.get("/api/health", tags=["Health"])
async def health_check():
    from app.services import get_pathfinding_service
    from app.services.cpp_pathfinding_service import CppPathfindingService
    svc = get_pathfinding_service()
    is_cpp = isinstance(svc, CppPathfindingService) and svc.is_engine_ready()
    return {
        "status": "ok",
        "service": "pathfinder-backend",
        "engine": "C++ Native (Compiled)" if is_cpp else "Mock/Fallback",
        "isCpp": is_cpp
    }

# Mount sub-routers under API prefix
app.include_router(network_router, prefix=settings.API_PREFIX)
app.include_router(routes_router, prefix=settings.API_PREFIX)
app.include_router(comparison_router, prefix=settings.API_PREFIX)

@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "Welcome to Pathfinder API. Visit /docs for OpenAPI documentation.",
        "status": "online"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
