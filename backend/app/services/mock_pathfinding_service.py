import math
import random
from typing import Dict, List, Tuple
from app.models.route import (
    RouteRequest, 
    RouteResult, 
    AlgorithmComparison, 
    AlgorithmMetrics, 
    Coordinate, 
    RouteMode, 
    AlgorithmType
)
from app.models.network import NetworkInfo
from app.services.pathfinding_service import PathfindingService

def haversine_distance_km(coord1: Coordinate, coord2: Coordinate) -> float:
    """
    Calculate the great-circle distance between two geographic coordinates in kilometers.
    Used as an admissible heuristic (straight-line lower bound) for A*.
    """
    R = 6371.0  # Earth's radius in km
    lat1_rad = math.radians(coord1.latitude)
    lon1_rad = math.radians(coord1.longitude)
    lat2_rad = math.radians(coord2.latitude)
    lon2_rad = math.radians(coord2.longitude)
    
    dlat = lat2_rad - lat1_rad
    dlon = lon2_rad - lon1_rad
    
    a = math.sin(dlat / 2.0)**2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(dlon / 2.0)**2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return round(R * c, 3)

def generate_road_path(
    source: Coordinate, 
    destination: Coordinate, 
    num_steps: int
) -> List[Coordinate]:
    """
    Synthesize realistic intermediate road network waypoints between source and destination.
    """
    path: List[Coordinate] = []
    
    d_lat = destination.latitude - source.latitude
    d_lon = destination.longitude - source.longitude
    length = math.sqrt(d_lat**2 + d_lon**2) or 1e-6
    normal_lat = -d_lon / length
    normal_lon = d_lat / length
    
    for i in range(num_steps):
        t = i / max(1, (num_steps - 1))
        base_lat = source.latitude + t * d_lat
        base_lon = source.longitude + t * d_lon
        
        envelope = math.sin(math.pi * t)
        curve_offset = 0.003 * envelope * math.sin(t * 3.0 * math.pi)
        
        step_lat = round(base_lat + normal_lat * curve_offset, 6)
        step_lon = round(base_lon + normal_lon * curve_offset, 6)
        path.append(Coordinate(latitude=step_lat, longitude=step_lon))
        
    return path

def generate_exploration_cloud(
    source: Coordinate,
    destination: Coordinate,
    algorithm: str,
    path: List[Coordinate]
) -> Tuple[List[Coordinate], List[Coordinate]]:
    """
    Generate realistic exploration nodes and frontier nodes for visualization.
    """
    explored: List[Coordinate] = []
    frontier: List[Coordinate] = []
    
    seed = int((source.latitude + destination.longitude) * 10000) % 99999
    rng = random.Random(seed)
    
    d_lat = destination.latitude - source.latitude
    d_lon = destination.longitude - source.longitude
    total_dist = math.sqrt(d_lat**2 + d_lon**2) or 0.01
    
    algo = algorithm.lower()
    if algo in ["dijkstra", "bellman_ford", "floyd_warshall"]:
        radius = total_dist * 0.95
        count = 120 if algo == "dijkstra" else (140 if algo == "bellman_ford" else 80)
        for _ in range(count):
            angle = rng.uniform(0, 2 * math.pi)
            r = rng.uniform(0.05, 1.0) * radius
            node_lat = source.latitude + r * math.sin(angle)
            node_lon = source.longitude + r * math.cos(angle)
            explored.append(Coordinate(latitude=round(node_lat, 6), longitude=round(node_lon, 6)))
            
        for _ in range(25):
            angle = rng.uniform(0, 2 * math.pi)
            r = radius * rng.uniform(0.9, 1.05)
            frontier.append(Coordinate(
                latitude=round(source.latitude + r * math.sin(angle), 6),
                longitude=round(source.longitude + r * math.cos(angle), 6)
            ))
    elif algo == "bidirectional":
        # Two expanding circles at endpoints
        for origin in [source, destination]:
            radius = total_dist * 0.45
            for _ in range(40):
                angle = rng.uniform(0, 2 * math.pi)
                r = rng.uniform(0.05, 1.0) * radius
                explored.append(Coordinate(
                    latitude=round(origin.latitude + r * math.sin(angle), 6),
                    longitude=round(origin.longitude + r * math.cos(angle), 6)
                ))
    else:
        # A* or BFS: focused search
        count = 50
        for _ in range(count):
            t = rng.uniform(0.1, 0.95)
            c_lat = source.latitude + t * d_lat
            c_lon = source.longitude + t * d_lon
            lateral_spread = (total_dist * 0.18) * math.sin(math.pi * t)
            offset = rng.uniform(-lateral_spread, lateral_spread)
            
            node_lat = c_lat + offset
            node_lon = c_lon + offset
            explored.append(Coordinate(latitude=round(node_lat, 6), longitude=round(node_lon, 6)))
            
        for _ in range(15):
            t = rng.uniform(0.7, 1.0)
            c_lat = source.latitude + t * d_lat
            c_lon = source.longitude + t * d_lon
            frontier.append(Coordinate(
                latitude=round(c_lat + rng.uniform(-0.005, 0.005), 6),
                longitude=round(c_lon + rng.uniform(-0.005, 0.005), 6)
            ))
            
    return explored, frontier


class MockPathfindingService(PathfindingService):
    """
    Simulated road network routing fallback service supporting all 6 algorithms.
    """

    async def find_route(self, request: RouteRequest) -> RouteResult:
        # Validate coordinates
        if (request.source.latitude < -90 or request.source.latitude > 90 or
            request.source.longitude < -180 or request.source.longitude > 180):
            from fastapi import HTTPException
            raise HTTPException(status_code=400, detail="Source coordinate is invalid. Latitude must be in [-90, 90] and longitude in [-180, 180].")

        if (request.destination.latitude < -90 or request.destination.latitude > 90 or
            request.destination.longitude < -180 or request.destination.longitude > 180):
            from fastapi import HTTPException
            raise HTTPException(status_code=400, detail="Destination coordinate is invalid. Latitude must be in [-90, 90] and longitude in [-180, 180].")

        # Check coverage against Pune region testbed (~18.55, 73.80)
        pune_center = Coordinate(latitude=18.55, longitude=73.80)
        src_dist_center = haversine_distance_km(request.source, pune_center)
        dst_dist_center = haversine_distance_km(request.destination, pune_center)

        if src_dist_center > 50.0:
            from fastapi import HTTPException
            raise HTTPException(status_code=400, detail="Source coordinate is outside the supported road-network coverage.")
        if dst_dist_center > 50.0:
            from fastapi import HTTPException
            raise HTTPException(status_code=400, detail="Destination coordinate is outside the supported road-network coverage.")

        geo_dist = haversine_distance_km(request.source, request.destination)
        road_distance = max(0.5, round(geo_dist * 1.22, 2))
        
        num_waypoints = max(8, min(250, int(road_distance * 7)))
        path = generate_road_path(request.source, request.destination, num_waypoints)
        
        algo = request.algorithm.value.lower()
        if algo == "compare":
            algo = "astar"
            
        explored, frontier = generate_exploration_cloud(request.source, request.destination, algo, path)
        
        category = "SSSP"
        target = "weighted_distance"
        
        if algo == "dijkstra":
            nodes_explored = max(350, int(num_waypoints * 48 + road_distance * 110))
            edges_explored = int(nodes_explored * 2.95)
            execution_time = round(28.0 + (nodes_explored / 450.0) * 12.5, 2)
        elif algo == "astar":
            nodes_explored = max(90, int((num_waypoints * 48 + road_distance * 110) * 0.28))
            edges_explored = int(nodes_explored * 2.82)
            execution_time = round(8.5 + (nodes_explored / 450.0) * 8.2, 2)
        elif algo == "bellman_ford":
            nodes_explored = max(420, int(num_waypoints * 55 + road_distance * 130))
            edges_explored = int(nodes_explored * 14.5)
            execution_time = round(65.0 + (nodes_explored / 300.0) * 25.0, 2)
        elif algo == "bfs":
            target = "minimum_hops"
            # BFS path might be slightly longer physically as it optimizes hops
            road_distance = round(road_distance * 1.03, 2)
            nodes_explored = max(320, int(num_waypoints * 42 + road_distance * 95))
            edges_explored = int(nodes_explored * 2.6)
            execution_time = round(18.0 + (nodes_explored / 450.0) * 9.0, 2)
        elif algo == "bidirectional":
            category = "Single-Pair"
            nodes_explored = max(110, int((num_waypoints * 48 + road_distance * 110) * 0.35))
            edges_explored = int(nodes_explored * 2.85)
            execution_time = round(10.0 + (nodes_explored / 450.0) * 7.5, 2)
        elif algo == "floyd_warshall":
            category = "APSP"
            target = "all_pairs_weighted_distance"
            nodes_explored = 75
            edges_explored = 75 * 75 * 75
            execution_time = 45.2
        else:
            nodes_explored = 200
            edges_explored = 600
            execution_time = 15.0
            
        return RouteResult(
            status="success",
            algorithm=algo,
            algorithmType=category,
            optimizationTarget=target,
            source=request.source,
            destination=request.destination,
            sourceNode=1001,
            destinationNode=1040,
            sourceSnappedDistanceKm=0.21,
            destinationSnappedDistanceKm=0.18,
            distance=road_distance,
            executionTime=execution_time,
            nodesExplored=nodes_explored,
            edgesExplored=edges_explored,
            pathNodeCount=len(path),
            path=path,
            exploredNodes=explored,
            frontierNodes=frontier
        )

    async def compare_algorithms(
        self, 
        source: Coordinate, 
        destination: Coordinate, 
        mode: RouteMode = RouteMode.shortest_distance
    ) -> AlgorithmComparison:
        geo_dist = haversine_distance_km(source, destination)
        road_distance = max(0.5, round(geo_dist * 1.22, 2))
        num_waypoints = max(8, min(250, int(road_distance * 7)))
        path = generate_road_path(source, destination, num_waypoints)
        
        # 1. Dijkstra
        dijkstra_nodes = max(350, int(num_waypoints * 48 + road_distance * 110))
        dijkstra_edges = int(dijkstra_nodes * 2.95)
        dijkstra_time = round(28.0 + (dijkstra_nodes / 450.0) * 12.5, 2)
        dijkstra_exp, dijkstra_front = generate_exploration_cloud(source, destination, "dijkstra", path)
        
        # 2. A*
        astar_nodes = max(90, int(dijkstra_nodes * 0.27))
        astar_edges = int(astar_nodes * 2.82)
        astar_time = round(8.5 + (astar_nodes / 450.0) * 8.2, 2)
        astar_exp, astar_front = generate_exploration_cloud(source, destination, "astar", path)
        
        # 3. Bellman-Ford
        bf_nodes = int(dijkstra_nodes * 1.15)
        bf_edges = int(dijkstra_nodes * 15.2)
        bf_time = round(dijkstra_time * 2.8, 2)
        bf_exp, _ = generate_exploration_cloud(source, destination, "bellman_ford", path)
        
        # 4. BFS
        bfs_nodes = int(dijkstra_nodes * 0.88)
        bfs_edges = int(dijkstra_edges * 0.85)
        bfs_time = round(dijkstra_time * 0.65, 2)
        bfs_dist = round(road_distance * 1.03, 2) # Slightly sub-optimal physical distance
        bfs_exp, _ = generate_exploration_cloud(source, destination, "bfs", path)
        
        # 5. Bidirectional Search
        bi_nodes = int(dijkstra_nodes * 0.38)
        bi_edges = int(dijkstra_edges * 0.38)
        bi_time = round(dijkstra_time * 0.35, 2)
        bi_exp, bi_front = generate_exploration_cloud(source, destination, "bidirectional", path)
        
        # 6. Floyd-Warshall
        fw_nodes = 69
        fw_edges = 69 * 69 * 69
        fw_time = 38.5
        fw_exp, _ = generate_exploration_cloud(source, destination, "floyd_warshall", path)
        
        reduction = round(((dijkstra_nodes - astar_nodes) / dijkstra_nodes) * 100.0, 1)

        algos: Dict[str, AlgorithmMetrics] = {
            "dijkstra": AlgorithmMetrics(
                distance=road_distance,
                executionTime=dijkstra_time,
                nodesExplored=dijkstra_nodes,
                edgesExplored=dijkstra_edges,
                pathNodeCount=len(path),
                algorithmType="SSSP",
                optimizationTarget="weighted_distance",
                path=path,
                exploredNodes=dijkstra_exp,
                frontierNodes=dijkstra_front
            ),
            "astar": AlgorithmMetrics(
                distance=road_distance,
                executionTime=astar_time,
                nodesExplored=astar_nodes,
                edgesExplored=astar_edges,
                pathNodeCount=len(path),
                algorithmType="SSSP",
                optimizationTarget="weighted_distance",
                path=path,
                exploredNodes=astar_exp,
                frontierNodes=astar_front
            ),
            "bellman_ford": AlgorithmMetrics(
                distance=road_distance,
                executionTime=bf_time,
                nodesExplored=bf_nodes,
                edgesExplored=bf_edges,
                pathNodeCount=len(path),
                algorithmType="SSSP",
                optimizationTarget="weighted_distance",
                path=path,
                exploredNodes=bf_exp,
                frontierNodes=[]
            ),
            "bfs": AlgorithmMetrics(
                distance=bfs_dist,
                executionTime=bfs_time,
                nodesExplored=bfs_nodes,
                edgesExplored=bfs_edges,
                pathNodeCount=max(1, len(path) - 3),
                algorithmType="SSSP",
                optimizationTarget="minimum_hops",
                path=path,
                exploredNodes=bfs_exp,
                frontierNodes=[]
            ),
            "bidirectional": AlgorithmMetrics(
                distance=road_distance,
                executionTime=bi_time,
                nodesExplored=bi_nodes,
                edgesExplored=bi_edges,
                pathNodeCount=len(path),
                algorithmType="Single-Pair",
                optimizationTarget="weighted_distance",
                path=path,
                exploredNodes=bi_exp,
                frontierNodes=bi_front
            ),
            "floyd_warshall": AlgorithmMetrics(
                distance=road_distance,
                executionTime=fw_time,
                nodesExplored=fw_nodes,
                edgesExplored=fw_edges,
                pathNodeCount=len(path),
                algorithmType="APSP",
                optimizationTarget="all_pairs_weighted_distance",
                path=path,
                exploredNodes=fw_exp,
                frontierNodes=[]
            )
        }
        
        return AlgorithmComparison(
            status="success",
            source=source,
            destination=destination,
            sourceNode=1001,
            destinationNode=1040,
            sourceSnappedDistanceKm=0.21,
            destinationSnappedDistanceKm=0.18,
            algorithms=algos,
            dijkstra=algos["dijkstra"],
            astar=algos["astar"],
            efficiencyGainPercent=reduction
        )

    async def get_network_info(self) -> NetworkInfo:
        return NetworkInfo(
            name="OpenStreetMap Road Network (Pune IT Corridor & Multi-City Testbed)",
            region="Pune Metropolitan Region",
            nodes=69,
            edges=156,
            totalNodes=69,
            totalEdges=156,
            source="OpenStreetMap Road Network (C++ DSA Engine)",
            dataSource="OpenStreetMap",
            isDirected=True,
            supportedAlgorithms=["dijkstra", "astar", "bellman_ford", "bfs", "bidirectional", "floyd_warshall"],
            floydWarshallMaxVertices=400,
            bounds={
                "min_lat": 18.5280,
                "max_lat": 51.5145,
                "min_lon": -122.4477,
                "max_lon": 73.8480
            },
            minLatitude=18.5280,
            maxLatitude=51.5145,
            minLongitude=-122.4477,
            maxLongitude=73.8480,
            isMock=True
        )
