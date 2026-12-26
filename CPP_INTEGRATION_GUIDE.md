# Pathfinder — C++ DSA Engine Integration Guide

This guide describes the architecture and integration of the native C++ pathfinding engine within Pathfinder.

---

## 1. Engine Responsibilities & 6 Algorithms

The native C++ pathfinding engine implements all core DSA algorithms:

| Component | Responsibility | Algorithm Paradigm | C++ Abstraction |
|---|---|---|---|
| **Graph** | Forward and reverse adjacency lists | Graph representation | `class Graph` |
| **Dijkstra** | Uniform-cost search via Min-Heap | SSSP | `class Dijkstra` |
| **A\*** | Heuristic search evaluating $f(n) = g(n) + h(n)$ | SSSP | `class AStar` |
| **Bellman-Ford** | Repeated edge relaxation & cycle detection | SSSP | `class BellmanFord` |
| **BFS** | Level-order queue traversal minimizing hops | SSSP | `class BFS` |
| **Bidirectional Search** | Dual-wavefront search from source & target | Single-Pair | `class BidirectionalSearch` |
| **Floyd-Warshall** | Dynamic programming matrix all-pairs paths | APSP | `class FloydWarshall` |
| **Benchmark** | Comparative multi-algorithm matrix | Benchmarking | `class Benchmark` |
| **JSON Serializer** | Serialization & lightweight parsing | CLI Interface | `class JsonHelper` |

---

## 2. CLI and JSON Contract

The compiled executable `pathfinder.exe` communicates with the FastAPI backend using standard subprocess execution.

### Single Algorithm Execution:
Command:
```bash
./pathfinder.exe --json
```
Standard Input (stdin):
```json
{
  "algorithm": "bellman_ford",
  "source": { "latitude": 18.5350, "longitude": 73.8400 },
  "destination": { "latitude": 18.5900, "longitude": 73.7400 },
  "mode": "shortest_distance"
}
```
Supported algorithm keys:
* `dijkstra`
* `astar`
* `bellman_ford`
* `bfs`
* `bidirectional`
* `floyd_warshall`
* `compare`

Standard Output (stdout):
```json
{
  "status": "success",
  "algorithm": "bellman_ford",
  "algorithmType": "SSSP",
  "optimizationTarget": "weighted_distance",
  "source": { "latitude": 18.535000, "longitude": 73.840000 },
  "destination": { "latitude": 18.590000, "longitude": 73.740000 },
  "sourceNode": 1003,
  "destinationNode": 1040,
  "sourceSnappedDistanceKm": 0.193,
  "destinationSnappedDistanceKm": 0.185,
  "distance": 17.7610,
  "executionTime": 0.9990,
  "nodesExplored": 44,
  "edgesExplored": 1116,
  "pathNodeCount": 14,
  "path": [ ... ],
  "exploredNodes": [ ... ],
  "frontierNodes": [ ... ]
}
```

### Dynamic Coordinate Routing & Snapping:
Arbitrary user-provided coordinates within the supported road network coverage are dynamically mapped to the nearest road network vertices using Haversine distance in `Graph::findNearestNode`. If points fall outside coverage (> 25 km threshold), a clear error is returned:
```json
{
  "status": "error",
  "detail": "Source coordinate is outside the supported road-network coverage."
}
```

### Comparative Analysis:
When `"algorithm": "compare"` is passed, all six algorithms are executed independently on identical matched road nodes and returned in an `algorithms` map:
```json
{
  "status": "success",
  "source": { "latitude": 18.535000, "longitude": 73.840000 },
  "destination": { "latitude": 18.590000, "longitude": 73.740000 },
  "sourceNode": 1003,
  "destinationNode": 1040,
  "algorithms": {
    "dijkstra": { ... },
    "astar": { ... },
    "bellman_ford": { ... },
    "bfs": { ... },
    "bidirectional": { ... },
    "floyd_warshall": { ... }
  },
  "dijkstra": { ... },
  "astar": { ... },
  "efficiencyGainPercent": 20.5
}
```

---

## 3. Building and Testing

From `cpp-engine/`:
```bash
cmake -B build -S .
cmake --build build --config Release
build\test_runner.exe
```

The test runner validates 42 unit and cross-algorithm equivalence tests verifying correctness, dynamic coordinate snapping, negative cycles, hop count optimization, and directed edge traversal.
