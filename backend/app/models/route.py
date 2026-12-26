from enum import Enum
from typing import Dict, List, Optional
from pydantic import BaseModel, Field

class Coordinate(BaseModel):
    latitude: float = Field(..., ge=-90.0, le=90.0, description="Latitude in decimal degrees")
    longitude: float = Field(..., ge=-180.0, le=180.0, description="Longitude in decimal degrees")

class AlgorithmType(str, Enum):
    dijkstra = "dijkstra"
    astar = "astar"
    bellman_ford = "bellman_ford"
    bfs = "bfs"
    bidirectional = "bidirectional"
    floyd_warshall = "floyd_warshall"
    compare = "compare"

class RouteMode(str, Enum):
    shortest_distance = "shortest_distance"
    fastest_route = "fastest_route"

class RouteRequest(BaseModel):
    source: Coordinate
    destination: Coordinate
    algorithm: AlgorithmType = AlgorithmType.dijkstra
    mode: RouteMode = RouteMode.shortest_distance

class CompareRequest(BaseModel):
    source: Coordinate
    destination: Coordinate
    mode: RouteMode = RouteMode.shortest_distance

class AlgorithmMetrics(BaseModel):
    distance: float = Field(..., description="Shortest path distance in kilometers (km)")
    executionTime: float = Field(..., description="Engine execution time in milliseconds (ms)")
    nodesExplored: int = Field(..., description="Total graph vertices visited/expanded")
    edgesExplored: int = Field(..., description="Total graph edges relaxed/inspected")
    pathNodeCount: int = Field(..., description="Number of nodes along reconstructed path")
    algorithmType: Optional[str] = Field(default=None, description="Category: SSSP, APSP, Single-Pair")
    optimizationTarget: Optional[str] = Field(default=None, description="Target: weighted_distance, minimum_hops, etc.")
    path: Optional[List[Coordinate]] = Field(default=None, description="Sequence of path coordinates")
    exploredNodes: Optional[List[Coordinate]] = Field(default=None, description="Sample of visited nodes for visualization")
    frontierNodes: Optional[List[Coordinate]] = Field(default=None, description="Sample of open set / frontier nodes")

class RouteResult(BaseModel):
    status: str = "success"
    algorithm: str
    algorithmType: Optional[str] = None
    optimizationTarget: Optional[str] = None
    source: Optional[Coordinate] = None
    destination: Optional[Coordinate] = None
    sourceNode: Optional[int] = Field(default=None, description="Matched road network intersection ID for source")
    destinationNode: Optional[int] = Field(default=None, description="Matched road network intersection ID for destination")
    sourceSnappedDistanceKm: Optional[float] = Field(default=None, description="Distance from user source coordinate to matched road node in km")
    destinationSnappedDistanceKm: Optional[float] = Field(default=None, description="Distance from user destination coordinate to matched road node in km")
    distance: float
    executionTime: float
    nodesExplored: int
    edgesExplored: int
    pathNodeCount: int
    path: List[Coordinate]
    exploredNodes: Optional[List[Coordinate]] = None
    frontierNodes: Optional[List[Coordinate]] = None
    detail: Optional[str] = None

class AlgorithmComparison(BaseModel):
    status: str = "success"
    source: Optional[Coordinate] = None
    destination: Optional[Coordinate] = None
    sourceNode: Optional[int] = Field(default=None, description="Matched road network intersection ID for source")
    destinationNode: Optional[int] = Field(default=None, description="Matched road network intersection ID for destination")
    sourceSnappedDistanceKm: Optional[float] = Field(default=None, description="Distance from user source coordinate to matched road node in km")
    destinationSnappedDistanceKm: Optional[float] = Field(default=None, description="Distance from user destination coordinate to matched road node in km")
    algorithms: Dict[str, AlgorithmMetrics] = Field(
        default_factory=dict, 
        description="Dictionary mapping algorithm keys to their performance metrics"
    )
    # Retain backward compatibility fields for legacy clients
    dijkstra: Optional[AlgorithmMetrics] = None
    astar: Optional[AlgorithmMetrics] = None
    efficiencyGainPercent: Optional[float] = Field(
        default=None, 
        description="Percentage reduction in explored nodes by A* compared to Dijkstra"
    )
