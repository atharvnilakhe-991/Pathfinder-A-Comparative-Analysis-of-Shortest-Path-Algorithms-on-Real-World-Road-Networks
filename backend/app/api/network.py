from fastapi import APIRouter, Depends
from app.models.network import NetworkInfo
from app.services import get_pathfinding_service
from app.services.pathfinding_service import PathfindingService

router = APIRouter(tags=["Network"])

@router.get("/network/info", response_model=NetworkInfo)
async def get_network_info(
    service: PathfindingService = Depends(get_pathfinding_service)
):
    """
    Retrieve loaded road network graph metadata (nodes, edges, geographical extent).
    """
    return await service.get_network_info()
