from typing import Dict, List, Optional
from pydantic import BaseModel, Field

class NetworkInfo(BaseModel):
    name: str = Field(..., description="Name of the road network dataset")
    region: str = Field(..., description="Geographical coverage area")
    nodes: int = Field(..., description="Total vertex count in the road graph")
    edges: int = Field(..., description="Total directed edge count in the road graph")
    totalNodes: Optional[int] = Field(default=None, description="Total node count alias")
    totalEdges: Optional[int] = Field(default=None, description="Total edge count alias")
    source: str = Field(..., description="Primary geographic data source")
    dataSource: Optional[str] = Field(default="OpenStreetMap", description="Underlying road network data provider")
    isDirected: bool = Field(default=True, description="Whether the graph preserves directed road constraints")
    supportedAlgorithms: Optional[List[str]] = Field(
        default=["dijkstra", "astar", "bellman_ford", "bfs", "bidirectional", "floyd_warshall"],
        description="Supported algorithmic routing engines"
    )
    floydWarshallMaxVertices: Optional[int] = Field(default=400, description="Upper vertex threshold for O(V^3) Floyd-Warshall")
    bounds: Optional[Dict[str, float]] = Field(
        default=None, 
        description="Bounding box coordinates (min_lat, max_lat, min_lon, max_lon)"
    )
    minLatitude: Optional[float] = None
    maxLatitude: Optional[float] = None
    minLongitude: Optional[float] = None
    maxLongitude: Optional[float] = None
    isMock: bool = Field(
        default=False, 
        description="Indicates whether data is currently served from the mock service"
    )
