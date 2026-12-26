import logging
from app.config import settings
from app.services.pathfinding_service import PathfindingService
from app.services.mock_pathfinding_service import MockPathfindingService

logger = logging.getLogger("pathfinder.services")

# Singleton service instance
_pathfinding_service_instance: PathfindingService = None

def get_pathfinding_service() -> PathfindingService:
    """
    Dependency provider for FastAPI.
    Instantiates CppPathfindingService when SERVICE_MODE='cpp' (or if C++ binary is ready),
    with seamless fallback to MockPathfindingService if necessary.
    """
    global _pathfinding_service_instance
    if _pathfinding_service_instance is None:
        if settings.SERVICE_MODE.lower() == "cpp":
            try:
                from app.services.cpp_pathfinding_service import CppPathfindingService
                cpp_svc = CppPathfindingService()
                if cpp_svc.is_engine_ready():
                    logger.info("Activated native C++ DSA Engine at %s", cpp_svc.binary_path)
                    _pathfinding_service_instance = cpp_svc
                else:
                    logger.warning("C++ engine binary not found at %s. Falling back to MockPathfindingService.", cpp_svc.binary_path)
                    _pathfinding_service_instance = MockPathfindingService()
            except Exception as e:
                logger.warning("Failed to initialize CppPathfindingService: %s. Using MockPathfindingService.", e)
                _pathfinding_service_instance = MockPathfindingService()
        else:
            _pathfinding_service_instance = MockPathfindingService()
            
    return _pathfinding_service_instance
