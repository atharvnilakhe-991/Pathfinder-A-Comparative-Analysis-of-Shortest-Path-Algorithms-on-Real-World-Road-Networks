# Pathfinder Backend (FastAPI)

FastAPI REST API layer for **Pathfinder: A Comparative Analysis of Shortest-Path Algorithms on Real-World Road Networks**.

## Architecture & Native C++ Engine Integration

The backend is built around a service abstraction interface:
`app.services.pathfinding_service.PathfindingService`

`CppPathfindingService` communicates directly with the compiled C++17 binary `pathfinder.exe`, supporting all 6 algorithms:
1. Dijkstra's Algorithm (SSSP)
2. A* Search (SSSP)
3. Bellman-Ford (SSSP)
4. BFS (SSSP)
5. Bidirectional Search (Single-Pair)
6. Floyd-Warshall (APSP)

If the binary is unavailable, `MockPathfindingService` acts as a seamless fallback.

## Endpoints

* `POST /api/route`: Compute route using any of the 6 algorithms.
* `POST /api/compare`: Benchmark all 6 algorithms independently on identical coordinates.
* `GET /api/network/info`: Query graph vertex/edge count and bounding box.
* `GET /api/health`: Verify API status and native C++ engine binding.

## Running the Backend Locally

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Start the development server with Uvicorn:
   ```bash
   uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
   ```

3. Explore interactive Swagger documentation:
   Open [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) in your browser.
