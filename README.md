# Pathfinder: A Comparative Analysis of Shortest-Path Algorithms on Real-World Road Networks

A comprehensive full-stack Data Structures and Algorithms (DSA) research dashboard designed to visualize, evaluate, and empirically compare **six fundamental shortest-path algorithms** across real-world road networks extracted from OpenStreetMap.

---

## 1. Project Overview

Pathfinder models real-world road topologies as directed weighted graphs $G = (V, E)$, where street intersections represent vertices $V$ and road segments represent directed edges $E$. Distances are computed using the spherical Haversine formula based on authentic GPS coordinates.

The system features an independent, high-performance **native C++17 DSA engine** implementing all six pathfinding algorithms, integrated with a **FastAPI REST API** and a **React 19 + TypeScript + Tailwind CSS** analytical dashboard.

---

## 2. The Six Shortest-Path Algorithms

Pathfinder implements exactly six core pathfinding algorithms spanning Single-Source Shortest Path (**SSSP**), All-Pairs Shortest Path (**APSP**), and **Single-Pair** paradigms:

| Algorithm | Category | Main Principle | Weighted Graph | Time Complexity | Special Property |
|---|---|---|---|---|---|
| **Dijkstra's Algorithm** | SSSP | Greedy uniform-cost search via Min-Heap | Yes | $O((V + E) \log V)$ | Non-negative edge weights; global optimality |
| **A\* Search** | SSSP | Heuristic-guided priority queue search | Yes | $O((V + E) \log V)$ | Admissible Haversine heuristic; pruned search space |
| **Bellman-Ford** | SSSP | Repeated edge relaxations ($V - 1$ rounds) | Yes | $O(V \cdot E)$ | Supports negative weights; detects negative cycles |
| **BFS** | SSSP | Level-order unweighted queue traversal | No / Hop-based | $O(V + E)$ | Minimizes number of hops/edges; measures path road length |
| **Bidirectional Search** | Single-Pair | Dual-frontier Dijkstra meeting in middle | Yes | $O(b^{d/2})$ | Forward and reverse adjacency; cuts exploration area |
| **Floyd-Warshall** | APSP | Dynamic programming matrix recurrence | Yes | $O(V^3)$ | Computes all-pairs shortest paths; $O(V^2)$ memory |

### Algorithmic Distinctions:
* **SSSP (Single-Source Shortest Path)**: Computes the shortest path from a designated source to all reachable destinations (Dijkstra, A*, Bellman-Ford, BFS).
* **Single-Pair**: Specifically optimized for routing between a designated source-destination pair by searching inward from both ends (Bidirectional Search).
* **APSP (All-Pairs Shortest Path)**: Computes the shortest distance between every pair of vertices in the network simultaneously using dynamic programming (Floyd-Warshall).
* **BFS vs Dijkstra**: BFS minimizes **hop count** (number of road intersections), not physical distance. In road networks, the path with fewest intersections may have a greater physical road distance in kilometers than the weighted optimal path found by Dijkstra.

---

## 3. End-to-End System Architecture

```text
                                  OpenStreetMap Data
                                          │
                                          ▼
                                 Graph Construction
                                          │
                                          ▼
                     Graph (Forward & Reverse Adjacency Lists)
                                          │
          ┌───────────────────────┬───────┴───────┬───────────────────────┐
          │                       │               │                       │
          ▼                       ▼               ▼                       ▼
       Dijkstra                  A*          Bellman-Ford                BFS
  (Min-Heap Queue)        (Haversine H)    (Relaxation DP)          (FIFO Queue)
          │                       │               │                       │
          │                       │               │                       │
          └───────────────────────┼───────────────┴───────────────────────┘
                                  │
          ┌───────────────────────┴───────────────────────┐
          │                                               │
          ▼                                               ▼
  Bidirectional Search                             Floyd-Warshall
 (Dual Wavefronts)                               (All-Pairs O(V³) DP)
          │                                               │
          └───────────────────────┬───────────────────────┘
                                  │
                                  ▼
                          Algorithm Results
                      (Compatible PathResult)
                                  │
                                  ▼
                         Benchmark System
                                  │
                                  ▼
                        JSON Serializer / CLI
                                  │
                                  ▼
                           FastAPI Backend
                                  │
                                  ▼
                        React 19 Dashboard
```

---

## 4. C++ DSA Engine Implementation

The C++ engine is located in `cpp-engine/` and strictly adheres to standard C++17 without external graph libraries:

```text
cpp-engine/
├── CMakeLists.txt              # CMake build configuration
├── main.cpp                    # JSON CLI, --info, and benchmark terminal mode
├── include/
│   ├── Types.h                 # Coordinate, Edge, Node, and PathResult structs
│   ├── Graph.h                 # Adjacency list & reverse adjacency list
│   ├── Dijkstra.h              # Dijkstra SSSP
│   ├── AStar.h                 # A* heuristic search
│   ├── BellmanFord.h           # Bellman-Ford SSSP & cycle detection
│   ├── BFS.h                   # Breadth-First Search
│   ├── BidirectionalSearch.h   # Bidirectional Dijkstra
│   ├── FloydWarshall.h         # Floyd-Warshall APSP
│   ├── Benchmark.h             # Multi-algorithm benchmark matrix
│   ├── JsonHelper.h            # JSON serialization & parsing
│   └── RoadNetworkLoader.h     # Authentic OSM road graph loader
├── src/
│   ├── Graph.cpp
│   ├── Dijkstra.cpp
│   ├── AStar.cpp
│   ├── BellmanFord.cpp
│   ├── BFS.cpp
│   ├── BidirectionalSearch.cpp
│   ├── FloydWarshall.cpp
│   └── Benchmark.cpp
└── tests/
    └── test_main.cpp           # 42-test comprehensive suite
```

### Compiling and Running Tests
From `cpp-engine/`:
```bash
cmake -B build -S .
cmake --build build --config Release
build\test_runner.exe
```

---

## 5. Dynamic Coordinate Routing & Snapping

Pathfinder supports routing between **any valid user-provided geographic coordinates** within the supported OpenStreetMap coverage area:
1. **Dynamic Mapping**: The user selects or inputs arbitrary source and destination coordinates (latitude, longitude).
2. **Nearest Road Intersection**: `Graph::findNearestNode` dynamically snaps GPS points to the nearest road vertices using the spherical Haversine formula.
3. **Coverage Boundary Protection**: If a point is outside the network extent (> 25 km threshold), a clear error (`"Source/Destination coordinate is outside the supported road-network coverage."`) is safely returned rather than computing an invalid path.
4. **Matched Node Feedback**: Responses return `sourceNode`, `destinationNode`, `sourceSnappedDistanceKm`, and `destinationSnappedDistanceKm` so the UI visually demonstrates road snapping.

---

## 6. Backend REST API (FastAPI)

Located in `backend/`:
* `POST /api/route`: Computes the shortest path using any of the 6 algorithms between arbitrary coordinates.
* `POST /api/compare`: Executes all 6 algorithms independently on identical dynamic coordinates and returns side-by-side performance metrics.
* `GET /api/network/info`: Returns loaded road network metadata, bounds, edge counts, and algorithm capabilities.
* `GET /api/health`: Health status reporting active native C++ engine mode.

To run backend:
```bash
cd backend
python -m uvicorn app.main:app --port 8000 --reload
```

---

## 6. Frontend React Dashboard

Located in `frontend/`:
* Built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS**, **Leaflet**, and **Recharts**.
* **Route Finder**: Interactive map supporting coordinate selection, dragging pins, and running any of the 6 algorithms or all simultaneously.
* **Comparison Dashboard**: Comparative matrix displaying all 6 algorithms side-by-side, academic overview cards, neutral benchmark metrics, and responsive bar/line charts.

To run frontend:
```bash
cd frontend
npm run dev
```

---

## 7. Starting the Entire Stack

To start both servers with a single command:
```cmd
start_servers.bat
```
Visit `http://localhost:5173` in your browser.
