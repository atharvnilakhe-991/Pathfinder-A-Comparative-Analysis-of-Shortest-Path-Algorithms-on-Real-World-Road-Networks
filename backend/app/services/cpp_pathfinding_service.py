import json
import os
import subprocess
from pathlib import Path
from typing import Optional

from app.models.route import (
    RouteRequest,
    RouteResult,
    AlgorithmComparison,
    Coordinate,
    RouteMode,
)
from app.models.network import NetworkInfo
from app.services.pathfinding_service import PathfindingService
from app.services.mock_pathfinding_service import MockPathfindingService

from fastapi import HTTPException

class CppPathfindingService(PathfindingService):
    """
    Native C++ DSA Pathfinding Engine Integration Service.
    Invokes the high-performance compiled C++ binary supporting 6 algorithms:
    Dijkstra, A*, Bellman-Ford, BFS, Bidirectional Search, Floyd-Warshall.
    """

    def __init__(self, binary_path: Optional[str] = None):
        if binary_path and os.path.exists(binary_path):
            self.binary_path = binary_path
        else:
            self.binary_path = self._locate_binary()
        
        # Fallback to mock service if binary is unavailable
        self._fallback = MockPathfindingService()

    def _locate_binary(self) -> str:
        # Check environment variable
        env_path = os.getenv("CPP_ENGINE_BIN")
        if env_path and os.path.exists(env_path):
            return env_path

        # Candidate paths relative to backend directory or workspace root
        base_dir = Path(__file__).resolve().parent.parent.parent  # backend dir
        candidates = [
            base_dir.parent / "cpp-engine" / "build" / "pathfinder.exe",
            base_dir / "cpp_engine" / "bin" / "pathfinder_engine.exe",
            base_dir.parent / "cpp-engine" / "build" / "pathfinder",
            base_dir / "cpp_engine" / "bin" / "pathfinder",
        ]

        for p in candidates:
            if p.exists():
                return str(p)

        return str(candidates[0])

    def is_engine_ready(self) -> bool:
        return os.path.exists(self.binary_path)

    async def find_route(self, request: RouteRequest) -> RouteResult:
        if not self.is_engine_ready():
            print(f"[WARN] C++ engine not found at {self.binary_path}. Using fallback mock service.")
            return await self._fallback.find_route(request)

        payload = json.dumps({
            "algorithm": request.algorithm.value,
            "source": request.source.model_dump(),
            "destination": request.destination.model_dump(),
            "mode": request.mode.value
        })

        try:
            process = subprocess.run(
                [self.binary_path, "--json"],
                input=payload,
                capture_output=True,
                text=True,
                check=True,
                timeout=15
            )

            data = json.loads(process.stdout)
            if data.get("status") == "error":
                raise HTTPException(
                    status_code=400,
                    detail=data.get("detail", "Shortest path search failed.")
                )

            return RouteResult(**data)

        except HTTPException:
            raise
        except subprocess.CalledProcessError as cpe:
            error_msg = cpe.stderr.strip() if cpe.stderr else str(cpe)
            raise HTTPException(status_code=500, detail=f"C++ engine execution failed: {error_msg}")
        except Exception as e:
            print(f"[ERROR] C++ engine execution error: {e}. Falling back to mock service.")
            return await self._fallback.find_route(request)

    async def compare_algorithms(
        self,
        source: Coordinate,
        destination: Coordinate,
        mode: RouteMode = RouteMode.shortest_distance
    ) -> AlgorithmComparison:
        if not self.is_engine_ready():
            print(f"[WARN] C++ engine not found at {self.binary_path}. Using fallback mock service.")
            return await self._fallback.compare_algorithms(source, destination, mode)

        payload = json.dumps({
            "algorithm": "compare",
            "source": source.model_dump(),
            "destination": destination.model_dump(),
            "mode": mode.value
        })

        try:
            process = subprocess.run(
                [self.binary_path, "--json"],
                input=payload,
                capture_output=True,
                text=True,
                check=True,
                timeout=15
            )

            data = json.loads(process.stdout)
            if data.get("status") == "error":
                raise HTTPException(
                    status_code=400,
                    detail=data.get("detail", "Algorithm comparison failed.")
                )

            # Ensure algorithms dict exists and populate legacy fields if missing
            if "algorithms" in data:
                if "dijkstra" not in data and "dijkstra" in data["algorithms"]:
                    data["dijkstra"] = data["algorithms"]["dijkstra"]
                if "astar" not in data and "astar" in data["algorithms"]:
                    data["astar"] = data["algorithms"]["astar"]

            return AlgorithmComparison(**data)

        except HTTPException:
            raise
        except subprocess.CalledProcessError as cpe:
            error_msg = cpe.stderr.strip() if cpe.stderr else str(cpe)
            raise HTTPException(status_code=500, detail=f"C++ comparison execution failed: {error_msg}")
        except Exception as e:
            print(f"[ERROR] C++ comparison execution error: {e}. Falling back to mock service.")
            return await self._fallback.compare_algorithms(source, destination, mode)

    async def get_network_info(self) -> NetworkInfo:
        if not self.is_engine_ready():
            return await self._fallback.get_network_info()

        try:
            process = subprocess.run(
                [self.binary_path, "--info"],
                capture_output=True,
                text=True,
                check=True,
                timeout=5
            )
            data = json.loads(process.stdout)
            return NetworkInfo(**data)
        except Exception:
            return await self._fallback.get_network_info()
