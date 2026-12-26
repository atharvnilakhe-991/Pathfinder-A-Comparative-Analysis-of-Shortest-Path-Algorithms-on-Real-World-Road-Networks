from fastapi import APIRouter, Depends, HTTPException
from app.models.route import CompareRequest, AlgorithmComparison
from app.services import get_pathfinding_service
from app.services.pathfinding_service import PathfindingService

router = APIRouter(tags=["Comparison"])

@router.post("/compare", response_model=AlgorithmComparison)
async def compare_algorithms(
    request: CompareRequest,
    service: PathfindingService = Depends(get_pathfinding_service)
):
    """
    Run comparative analysis of all 6 algorithms (Dijkstra, A*, Bellman-Ford, BFS,
    Bidirectional Search, Floyd-Warshall) on identical source and destination endpoints.
    Returns metrics (nodes, edges, execution time, path length) for all algorithms.
    """
    try:
        if (
            abs(request.source.latitude - request.destination.latitude) < 1e-7 and
            abs(request.source.longitude - request.destination.longitude) < 1e-7
        ):
            raise HTTPException(
                status_code=400, 
                detail="Source and destination coordinates must be distinct points."
            )
            
        return await service.compare_algorithms(request.source, request.destination, request.mode)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Algorithm comparison failed: {str(e)}")
