from abc import ABC, abstractmethod
from app.models.route import RouteRequest, RouteResult, AlgorithmComparison, Coordinate, RouteMode
from app.models.network import NetworkInfo

class PathfindingService(ABC):
    """
    Abstract interface for pathfinding engine integrations supporting 6 algorithms:
    Dijkstra, A*, Bellman-Ford, BFS, Bidirectional Search, Floyd-Warshall.
    """

    @abstractmethod
    async def find_route(self, request: RouteRequest) -> RouteResult:
        """
        Execute single algorithm shortest-path calculation.
        Returns route metrics, reconstructed coordinate path, and exploration points.
        """
        pass

    @abstractmethod
    async def compare_algorithms(
        self, 
        source: Coordinate, 
        destination: Coordinate, 
        mode: RouteMode = RouteMode.shortest_distance
    ) -> AlgorithmComparison:
        """
        Execute all 6 algorithms on the road network for the exact same source
        and destination pair, returning comprehensive performance metrics.
        """
        pass

    @abstractmethod
    async def get_network_info(self) -> NetworkInfo:
        """
        Retrieve metadata regarding the currently loaded road network graph
        (node count, edge count, geographical region, bounding box).
        """
        pass
