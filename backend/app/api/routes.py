from typing import Union
from fastapi import APIRouter, Depends, HTTPException
from app.models.route import RouteRequest, RouteResult, AlgorithmComparison, AlgorithmType
from app.services import get_pathfinding_service
from app.services.pathfinding_service import PathfindingService

router = APIRouter(tags=["Route"])

@router.post("/route", response_model=Union[RouteResult, AlgorithmComparison])
async def compute_route(
    request: RouteRequest,
    service: PathfindingService = Depends(get_pathfinding_service)
):
    """
    Compute shortest path on the road network using specified algorithm:
    Dijkstra, A*, Bellman-Ford, BFS, Bidirectional Search, or Floyd-Warshall.
    If algorithm='compare', computes all six algorithms side-by-side.
    """
    try:
        if (
            abs(request.source.latitude - request.destination.latitude) < 1e-7 and
            abs(request.source.longitude - request.destination.longitude) < 1e-7
        ):
            raise HTTPException(
                status_code=400, 
                detail="Source and destination coordinates must be distinct points on the road network."
            )
            
        if request.algorithm == AlgorithmType.compare:
            return await service.compare_algorithms(request.source, request.destination, request.mode)
            
        return await service.find_route(request)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Routing computation failed: {str(e)}")
