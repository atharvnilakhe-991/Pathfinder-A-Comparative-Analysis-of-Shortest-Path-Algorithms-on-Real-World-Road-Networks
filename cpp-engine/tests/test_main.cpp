#include <cassert>
#include <cmath>
#include <iostream>
#include <limits>
#include <string>
#include <vector>

#include "AStar.h"
#include "BellmanFord.h"
#include "Benchmark.h"
#include "BFS.h"
#include "BidirectionalSearch.h"
#include "Dijkstra.h"
#include "FloydWarshall.h"
#include "Graph.h"
#include "RoadNetworkLoader.h"

int gPassCount = 0;
int gFailCount = 0;

void recordTest(bool condition, const std::string& testName, const std::string& details = "") {
    if (condition) {
        std::cout << "[PASS] " << testName << "\n";
        gPassCount++;
    } else {
        std::cerr << "[FAIL] " << testName;
        if (!details.empty()) {
            std::cerr << " - " << details;
        }
        std::cerr << "\n";
        gFailCount++;
    }
}

int main() {
    std::cout << "===============================================\n";
    std::cout << "       PATHFINDER ENGINE TEST SUITE (6 ALGORITHMS)\n";
    std::cout << "===============================================\n\n";

    // -------------------------------------------------------------
    // TEST 1: Simple Graph (Diamond Graph)
    // 1 -> 2 -> 4 (weight: 4 + 3 = 7)
    // 1 -> 3 -> 4 (weight: 2 + 1 = 3)
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 18.520, 73.850);
        g.addNode(2, 18.530, 73.860);
        g.addNode(3, 18.510, 73.860);
        g.addNode(4, 18.520, 73.870);

        g.addEdge(1, 2, 4.0);
        g.addEdge(1, 3, 2.0);
        g.addEdge(2, 4, 3.0);
        g.addEdge(3, 4, 1.0);

        PathResult dRes = Dijkstra::findShortestPath(g, 1, 4);
        PathResult aRes = AStar::findShortestPath(g, 1, 4);

        bool dCorrect = dRes.pathFound && std::abs(dRes.distance - 3.0) < 1e-6 &&
                        dRes.path == std::vector<NodeId>{1, 3, 4};
        bool aCorrect = aRes.pathFound && std::abs(aRes.distance - 3.0) < 1e-6 &&
                        aRes.path == std::vector<NodeId>{1, 3, 4};

        recordTest(dCorrect && aCorrect, "TEST 1: Simple graph shortest path 1 -> 3 -> 4 (distance = 3.0)");
    }

    // -------------------------------------------------------------
    // TEST 2: Multiple Possible Routes
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 10.1, 10.1);
        g.addNode(3, 10.2, 10.2);
        g.addNode(4, 10.3, 10.3);
        g.addNode(5, 10.4, 10.4);

        // Path A: 1 -> 2 -> 5 (weight: 5 + 5 = 10)
        g.addEdge(1, 2, 5.0);
        g.addEdge(2, 5, 5.0);

        // Path B: 1 -> 3 -> 4 -> 5 (weight: 2 + 2 + 2 = 6)
        g.addEdge(1, 3, 2.0);
        g.addEdge(3, 4, 2.0);
        g.addEdge(4, 5, 2.0);

        PathResult dRes = Dijkstra::findShortestPath(g, 1, 5);
        PathResult aRes = AStar::findShortestPath(g, 1, 5);

        bool pass = dRes.pathFound && std::abs(dRes.distance - 6.0) < 1e-6 &&
                    dRes.path == std::vector<NodeId>{1, 3, 4, 5} &&
                    std::abs(aRes.distance - 6.0) < 1e-6 &&
                    aRes.path == std::vector<NodeId>{1, 3, 4, 5};
        recordTest(pass, "TEST 2: Multiple routes selects optimal multi-hop path (distance = 6.0)");
    }

    // -------------------------------------------------------------
    // TEST 3: Unreachable Destination
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 10.1, 10.1);
        g.addNode(3, 20.0, 20.0); // Disconnected component

        g.addEdge(1, 2, 3.0);

        PathResult dRes = Dijkstra::findShortestPath(g, 1, 3);
        PathResult aRes = AStar::findShortestPath(g, 1, 3);

        bool pass = !dRes.pathFound && std::isinf(dRes.distance) && dRes.path.empty() &&
                    !aRes.pathFound && std::isinf(aRes.distance) && aRes.path.empty();
        recordTest(pass, "TEST 3: Unreachable destination returns pathFound=false and inf distance");
    }

    // -------------------------------------------------------------
    // TEST 4: Source == Destination
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(42, 18.5204, 73.8567);
        g.addNode(43, 18.5210, 73.8580);
        g.addEdge(42, 43, 1.5);

        PathResult dRes = Dijkstra::findShortestPath(g, 42, 42);
        PathResult aRes = AStar::findShortestPath(g, 42, 42);

        bool pass = dRes.pathFound && std::abs(dRes.distance) < 1e-9 &&
                    dRes.path == std::vector<NodeId>{42} && dRes.pathNodeCount == 1 &&
                    aRes.pathFound && std::abs(aRes.distance) < 1e-9 &&
                    aRes.path == std::vector<NodeId>{42} && aRes.pathNodeCount == 1;
        recordTest(pass, "TEST 4: Source == Destination returns zero distance and single-node path");
    }

    // -------------------------------------------------------------
    // TEST 5: Invalid Source
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(10, 18.52, 73.85);
        g.addNode(20, 18.53, 73.86);
        g.addEdge(10, 20, 2.0);

        PathResult dRes = Dijkstra::findShortestPath(g, 999, 20); // 999 does not exist
        PathResult aRes = AStar::findShortestPath(g, 999, 20);

        bool pass = !dRes.pathFound && std::isinf(dRes.distance) &&
                    !aRes.pathFound && std::isinf(aRes.distance);
        recordTest(pass, "TEST 5: Invalid source node handled gracefully without crash");
    }

    // -------------------------------------------------------------
    // TEST 6: Invalid Destination
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(10, 18.52, 73.85);
        g.addNode(20, 18.53, 73.86);
        g.addEdge(10, 20, 2.0);

        PathResult dRes = Dijkstra::findShortestPath(g, 10, 888); // 888 does not exist
        PathResult aRes = AStar::findShortestPath(g, 10, 888);

        bool pass = !dRes.pathFound && std::isinf(dRes.distance) &&
                    !aRes.pathFound && std::isinf(aRes.distance);
        recordTest(pass, "TEST 6: Invalid destination node handled gracefully without crash");
    }

    // -------------------------------------------------------------
    // TEST 7: Dijkstra and A* return identical distance on valid graph
    // -------------------------------------------------------------
    {
        Graph g;
        RoadNetworkLoader::loadDefaultRoadNetwork(g);

        PathResult dRes = Dijkstra::findShortestPath(g, 1001, 1040);
        PathResult aRes = AStar::findShortestPath(g, 1001, 1040);

        bool pass = dRes.pathFound && aRes.pathFound &&
                    std::abs(dRes.distance - aRes.distance) < 1e-4;
        recordTest(pass, "TEST 7: Dijkstra and A* optimality equivalence (distance: " +
                         std::to_string(dRes.distance) + " km)");
    }

    // -------------------------------------------------------------
    // TEST 8: Path starts at source
    // -------------------------------------------------------------
    {
        Graph g;
        RoadNetworkLoader::loadDefaultRoadNetwork(g);

        PathResult dRes = Dijkstra::findShortestPath(g, 1001, 1040);
        PathResult aRes = AStar::findShortestPath(g, 1001, 1040);

        bool pass = !dRes.path.empty() && dRes.path.front() == 1001 &&
                    !aRes.path.empty() && aRes.path.front() == 1001;
        recordTest(pass, "TEST 8: Reconstructed path begins exactly at source node (1001)");
    }

    // -------------------------------------------------------------
    // TEST 9: Path ends at destination
    // -------------------------------------------------------------
    {
        Graph g;
        RoadNetworkLoader::loadDefaultRoadNetwork(g);

        PathResult dRes = Dijkstra::findShortestPath(g, 1001, 1040);
        PathResult aRes = AStar::findShortestPath(g, 1001, 1040);

        bool pass = !dRes.path.empty() && dRes.path.back() == 1040 &&
                    !aRes.path.empty() && aRes.path.back() == 1040;
        recordTest(pass, "TEST 9: Reconstructed path ends exactly at destination node (1040)");
    }

    // -------------------------------------------------------------
    // TEST 10: Every consecutive pair corresponds to an actual graph edge
    // -------------------------------------------------------------
    {
        Graph g;
        RoadNetworkLoader::loadDefaultRoadNetwork(g);

        PathResult dRes = Dijkstra::findShortestPath(g, 1001, 1040);

        bool allEdgesValid = true;
        for (std::size_t i = 0; i + 1 < dRes.path.size(); ++i) {
            NodeId u = dRes.path[i];
            NodeId v = dRes.path[i + 1];
            bool edgeFound = false;
            for (const auto& edge : g.getNeighbors(u)) {
                if (edge.destination == v) {
                    edgeFound = true;
                    break;
                }
            }
            if (!edgeFound) {
                allEdgesValid = false;
                break;
            }
        }
        recordTest(allEdgesValid, "TEST 10: Every consecutive pair in path is a valid directed edge in graph");
    }

    // -------------------------------------------------------------
    // TEST 11: Negative edge weight safety (default addEdge rejects negative)
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 10.1, 10.1);
        bool edgeAdded = g.addEdge(1, 2, -5.0); // Negative weight rejected by default

        recordTest(!edgeAdded, "TEST 11: Negative edge weights are rejected for algorithm correctness");
    }

    // -------------------------------------------------------------
    // TEST 12: Bidirectional road traversal
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 10.1, 10.1);
        g.addUndirectedEdge(1, 2, 4.0);

        PathResult forward = Dijkstra::findShortestPath(g, 1, 2);
        PathResult backward = Dijkstra::findShortestPath(g, 2, 1);

        bool pass = forward.pathFound && backward.pathFound &&
                    std::abs(forward.distance - 4.0) < 1e-6 &&
                    std::abs(backward.distance - 4.0) < 1e-6;
        recordTest(pass, "TEST 12: Bidirectional roads traversable in both directions");
    }

    // -------------------------------------------------------------
    // TEST 13: Nearest-node geographic calculation
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(100, 18.5200, 73.8500);
        g.addNode(200, 18.5900, 73.7300);

        NodeId nearest1 = g.findNearestNode(18.5201, 73.8502);
        NodeId nearest2 = g.findNearestNode(18.5895, 73.7305);

        bool pass = (nearest1 == 100) && (nearest2 == 200);
        recordTest(pass, "TEST 13: Nearest-node lookup maps GPS coordinates to nearest graph vertex");
    }

    // -------------------------------------------------------------
    // TEST 14: Heuristic Admissibility (h(n) <= true distance)
    // -------------------------------------------------------------
    {
        Graph g;
        RoadNetworkLoader::loadDefaultRoadNetwork(g);

        bool admissible = true;
        for (const auto& pair : g.getAllNodes()) {
            NodeId id = pair.first;
            double h = AStar::heuristic(g, id, 1040);
            PathResult truePath = Dijkstra::findShortestPath(g, id, 1040);
            if (truePath.pathFound && h > truePath.distance + 1e-6) {
                admissible = false;
                break;
            }
        }
        recordTest(admissible, "TEST 14: Haversine heuristic is admissible (h(n) <= d*(n, dest))");
    }

    // =============================================================
    // BELLMAN-FORD TESTS
    // =============================================================

    // -------------------------------------------------------------
    // TEST 15: Bellman-Ford Basic Shortest Path
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 10.1, 10.1);
        g.addNode(3, 10.2, 10.2);
        g.addNode(4, 10.3, 10.3);

        g.addEdge(1, 2, 4.0);
        g.addEdge(1, 3, 2.0);
        g.addEdge(2, 4, 3.0);
        g.addEdge(3, 4, 1.0);

        PathResult res = BellmanFord::findShortestPath(g, 1, 4);
        bool pass = res.pathFound && std::abs(res.distance - 3.0) < 1e-6 &&
                    res.path == std::vector<NodeId>{1, 3, 4};
        recordTest(pass, "TEST 15: Bellman-Ford basic shortest path on diamond graph (3.0 km)");
    }

    // -------------------------------------------------------------
    // TEST 16: Bellman-Ford with Negative Edge (No Negative Cycle)
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 10.1, 10.1);
        g.addNode(3, 10.2, 10.2);

        g.addEdge(1, 2, 5.0);
        g.addEdge(1, 3, 10.0);
        // Add negative edge with allowNegative=true
        g.addEdge(2, 3, -2.0, false, true);

        PathResult res = BellmanFord::findShortestPath(g, 1, 3);
        bool pass = res.pathFound && std::abs(res.distance - 3.0) < 1e-6 &&
                    res.path == std::vector<NodeId>{1, 2, 3};
        recordTest(pass, "TEST 16: Bellman-Ford correctly handles negative edge weight (5.0 + -2.0 = 3.0)");
    }

    // -------------------------------------------------------------
    // TEST 17: Bellman-Ford Negative Cycle Detection
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 10.1, 10.1);
        g.addNode(3, 10.2, 10.2);

        g.addEdge(1, 2, 1.0);
        g.addEdge(2, 3, 1.0);
        g.addEdge(3, 1, -5.0, false, true); // Net cycle weight = -3.0

        PathResult res = BellmanFord::findShortestPath(g, 1, 3);
        bool pass = !res.pathFound;
        recordTest(pass, "TEST 17: Bellman-Ford detects reachable negative cycle safely");
    }

    // -------------------------------------------------------------
    // TEST 18: Bellman-Ford Unreachable Destination
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 10.1, 10.1);
        g.addNode(3, 20.0, 20.0);
        g.addEdge(1, 2, 2.0);

        PathResult res = BellmanFord::findShortestPath(g, 1, 3);
        bool pass = !res.pathFound && std::isinf(res.distance);
        recordTest(pass, "TEST 18: Bellman-Ford unreachable destination returns pathFound=false");
    }

    // =============================================================
    // BFS TESTS
    // =============================================================

    // -------------------------------------------------------------
    // TEST 19: BFS Basic Path
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 10.1, 10.1);
        g.addNode(3, 10.2, 10.2);
        g.addEdge(1, 2, 3.5);
        g.addEdge(2, 3, 2.5);

        PathResult res = BFS::findShortestPath(g, 1, 3);
        bool pass = res.pathFound && res.path == std::vector<NodeId>{1, 2, 3} &&
                    std::abs(res.distance - 6.0) < 1e-6;
        recordTest(pass, "TEST 19: BFS basic path correctly reconstructs hops and physical distance");
    }

    // -------------------------------------------------------------
    // TEST 20: BFS Minimum-Hop Behavior (Edge Count vs Weighted Distance)
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 10.1, 10.1);
        g.addNode(3, 10.2, 10.2);
        g.addNode(4, 10.3, 10.3);

        // Path A: 1 -> 4 (1 hop, weight: 15.0 km)
        g.addEdge(1, 4, 15.0);

        // Path B: 1 -> 2 -> 3 -> 4 (3 hops, weight: 1.0 + 1.0 + 1.0 = 3.0 km)
        g.addEdge(1, 2, 1.0);
        g.addEdge(2, 3, 1.0);
        g.addEdge(3, 4, 1.0);

        PathResult bfsRes = BFS::findShortestPath(g, 1, 4);
        PathResult dijkstraRes = Dijkstra::findShortestPath(g, 1, 4);

        // BFS must choose 1-hop path (distance 15.0), whereas Dijkstra chooses 3-hop path (distance 3.0)
        bool pass = bfsRes.pathFound && bfsRes.path == std::vector<NodeId>{1, 4} &&
                    std::abs(bfsRes.distance - 15.0) < 1e-6 &&
                    dijkstraRes.pathFound && dijkstraRes.path == std::vector<NodeId>{1, 2, 3, 4} &&
                    std::abs(dijkstraRes.distance - 3.0) < 1e-6;
        recordTest(pass, "TEST 20: BFS minimizes hop count (1 hop = 15 km) vs Dijkstra weighted distance (3 hops = 3 km)");
    }

    // -------------------------------------------------------------
    // TEST 21: BFS Unreachable Destination
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 20.0, 20.0);

        PathResult res = BFS::findShortestPath(g, 1, 2);
        bool pass = !res.pathFound && std::isinf(res.distance);
        recordTest(pass, "TEST 21: BFS unreachable destination returns pathFound=false");
    }

    // -------------------------------------------------------------
    // TEST 22: BFS Source equals Destination
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(50, 18.5, 73.8);

        PathResult res = BFS::findShortestPath(g, 50, 50);
        bool pass = res.pathFound && res.distance == 0.0 && res.path == std::vector<NodeId>{50};
        recordTest(pass, "TEST 22: BFS source == destination returns 0 distance and 1 path node");
    }

    // =============================================================
    // BIDIRECTIONAL SEARCH TESTS
    // =============================================================

    // -------------------------------------------------------------
    // TEST 23: Bidirectional Search Basic Shortest Path
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 18.520, 73.850);
        g.addNode(2, 18.530, 73.860);
        g.addNode(3, 18.510, 73.860);
        g.addNode(4, 18.520, 73.870);

        g.addEdge(1, 2, 4.0);
        g.addEdge(1, 3, 2.0);
        g.addEdge(2, 4, 3.0);
        g.addEdge(3, 4, 1.0);

        PathResult res = BidirectionalSearch::findShortestPath(g, 1, 4);
        bool pass = res.pathFound && std::abs(res.distance - 3.0) < 1e-6 &&
                    res.path == std::vector<NodeId>{1, 3, 4};
        recordTest(pass, "TEST 23: Bidirectional Search basic diamond graph (3.0 km)");
    }

    // -------------------------------------------------------------
    // TEST 24: Bidirectional Search Optimality Equivalence with Dijkstra
    // -------------------------------------------------------------
    {
        Graph g;
        RoadNetworkLoader::loadDefaultRoadNetwork(g);

        PathResult dRes = Dijkstra::findShortestPath(g, 1001, 1040);
        PathResult biRes = BidirectionalSearch::findShortestPath(g, 1001, 1040);

        bool pass = dRes.pathFound && biRes.pathFound &&
                    std::abs(dRes.distance - biRes.distance) < 1e-4;
        recordTest(pass, "TEST 24: Bidirectional Search returns identical distance as Dijkstra on road network (" +
                         std::to_string(biRes.distance) + " km)");
    }

    // -------------------------------------------------------------
    // TEST 25: Bidirectional Search Unreachable Destination
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 20.0, 20.0);

        PathResult res = BidirectionalSearch::findShortestPath(g, 1, 2);
        bool pass = !res.pathFound && std::isinf(res.distance);
        recordTest(pass, "TEST 25: Bidirectional Search unreachable destination returns pathFound=false");
    }

    // -------------------------------------------------------------
    // TEST 26: Bidirectional Search Source == Destination
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(77, 18.5, 73.8);

        PathResult res = BidirectionalSearch::findShortestPath(g, 77, 77);
        bool pass = res.pathFound && res.distance == 0.0 && res.path == std::vector<NodeId>{77};
        recordTest(pass, "TEST 26: Bidirectional Search source == destination handled properly");
    }

    // -------------------------------------------------------------
    // TEST 27: Bidirectional Search Directed Graph Correctness
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 10.1, 10.1);
        g.addEdge(1, 2, 4.0, false); // Directed only: 1 -> 2

        PathResult forward = BidirectionalSearch::findShortestPath(g, 1, 2);
        PathResult reverse = BidirectionalSearch::findShortestPath(g, 2, 1);

        bool pass = forward.pathFound && std::abs(forward.distance - 4.0) < 1e-6 &&
                    !reverse.pathFound;
        recordTest(pass, "TEST 27: Bidirectional Search respects one-way directed roads");
    }

    // =============================================================
    // FLOYD-WARSHALL TESTS
    // =============================================================

    // -------------------------------------------------------------
    // TEST 28: Floyd-Warshall Basic Shortest Path
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 18.520, 73.850);
        g.addNode(2, 18.530, 73.860);
        g.addNode(3, 18.510, 73.860);
        g.addNode(4, 18.520, 73.870);

        g.addEdge(1, 2, 4.0);
        g.addEdge(1, 3, 2.0);
        g.addEdge(2, 4, 3.0);
        g.addEdge(3, 4, 1.0);

        PathResult res = FloydWarshall::findShortestPath(g, 1, 4);
        bool pass = res.pathFound && std::abs(res.distance - 3.0) < 1e-6 &&
                    res.path == std::vector<NodeId>{1, 3, 4};
        recordTest(pass, "TEST 28: Floyd-Warshall basic diamond graph (3.0 km)");
    }

    // -------------------------------------------------------------
    // TEST 29: Floyd-Warshall Intermediate Vertices Reconstruction
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 10.1, 10.1);
        g.addNode(3, 10.2, 10.2);
        g.addNode(4, 10.3, 10.3);
        g.addNode(5, 10.4, 10.4);

        g.addEdge(1, 2, 1.0);
        g.addEdge(2, 3, 1.5);
        g.addEdge(3, 4, 2.0);
        g.addEdge(4, 5, 2.5);

        PathResult res = FloydWarshall::findShortestPath(g, 1, 5);
        bool pass = res.pathFound && std::abs(res.distance - 7.0) < 1e-6 &&
                    res.path == std::vector<NodeId>{1, 2, 3, 4, 5};
        recordTest(pass, "TEST 29: Floyd-Warshall reconstructs multi-hop path accurately (1->2->3->4->5)");
    }

    // -------------------------------------------------------------
    // TEST 30: Floyd-Warshall Negative Edge Support
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 10.1, 10.1);
        g.addNode(3, 10.2, 10.2);

        g.addEdge(1, 2, 5.0);
        g.addEdge(1, 3, 10.0);
        g.addEdge(2, 3, -2.0, false, true);

        PathResult res = FloydWarshall::findShortestPath(g, 1, 3);
        bool pass = res.pathFound && std::abs(res.distance - 3.0) < 1e-6 &&
                    res.path == std::vector<NodeId>{1, 2, 3};
        recordTest(pass, "TEST 30: Floyd-Warshall supports negative edge weights without cycle");
    }

    // -------------------------------------------------------------
    // TEST 31: Floyd-Warshall Negative Cycle Detection
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 10.1, 10.1);
        g.addNode(3, 10.2, 10.2);

        g.addEdge(1, 2, 1.0);
        g.addEdge(2, 3, 1.0);
        g.addEdge(3, 1, -5.0, false, true);

        PathResult res = FloydWarshall::findShortestPath(g, 1, 3);
        bool pass = !res.pathFound;
        recordTest(pass, "TEST 31: Floyd-Warshall detects negative cycles safely");
    }

    // -------------------------------------------------------------
    // TEST 32: Floyd-Warshall Unreachable Nodes
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(1, 10.0, 10.0);
        g.addNode(2, 20.0, 20.0);

        PathResult res = FloydWarshall::findShortestPath(g, 1, 2);
        bool pass = !res.pathFound && std::isinf(res.distance);
        recordTest(pass, "TEST 32: Floyd-Warshall unreachable nodes returns pathFound=false");
    }

    // -------------------------------------------------------------
    // TEST 33: Floyd-Warshall Source == Destination
    // -------------------------------------------------------------
    {
        Graph g;
        g.addNode(10, 18.5, 73.8);

        PathResult res = FloydWarshall::findShortestPath(g, 10, 10);
        bool pass = res.pathFound && res.distance == 0.0 && res.path == std::vector<NodeId>{10};
        recordTest(pass, "TEST 33: Floyd-Warshall source == destination handled properly");
    }

    // =============================================================
    // CROSS-ALGORITHM EQUIVALENCE TESTS
    // =============================================================

    // -------------------------------------------------------------
    // TEST 34: 5 Weighted Algorithms Return Identical Optimal Distance
    // on Authentic Road Network (Shivajinagar 1001 to Hinjawadi 1040)
    // -------------------------------------------------------------
    {
        Graph g;
        RoadNetworkLoader::loadDefaultRoadNetwork(g);

        PathResult dijkstraRes = Dijkstra::findShortestPath(g, 1001, 1040);
        PathResult astarRes = AStar::findShortestPath(g, 1001, 1040);
        PathResult bfRes = BellmanFord::findShortestPath(g, 1001, 1040);
        PathResult biRes = BidirectionalSearch::findShortestPath(g, 1001, 1040);
        PathResult fwRes = FloydWarshall::findShortestPath(g, 1001, 1040);
        PathResult bfsRes = BFS::findShortestPath(g, 1001, 1040);

        double targetDist = dijkstraRes.distance;

        bool allWeightedMatch =
            dijkstraRes.pathFound &&
            astarRes.pathFound && std::abs(astarRes.distance - targetDist) < 1e-4 &&
            bfRes.pathFound && std::abs(bfRes.distance - targetDist) < 1e-4 &&
            biRes.pathFound && std::abs(biRes.distance - targetDist) < 1e-4 &&
            fwRes.pathFound && std::abs(fwRes.distance - targetDist) < 1e-4;

        // BFS produces a valid path (which minimizes hop count)
        bool bfsValid = bfsRes.pathFound && bfsRes.pathNodeCount > 0;

        recordTest(allWeightedMatch && bfsValid,
                   "TEST 34: Cross-Algorithm Optimality (Dijkstra == A* == Bellman-Ford == Bidirectional == Floyd-Warshall = " +
                   std::to_string(targetDist) + " km; BFS hop path = " + std::to_string(bfsRes.distance) + " km)");
    }

    // =============================================================
    // DYNAMIC COORDINATE ROUTING & COVERAGE TESTS
    // =============================================================

    // -------------------------------------------------------------
    // TEST 35: Dynamic Coordinate Pair A (Shivajinagar area -> Hinjawadi area)
    // -------------------------------------------------------------
    {
        Graph g;
        RoadNetworkLoader::loadDefaultRoadNetwork(g);

        double srcLat = 18.5350, srcLon = 73.8400; // Near node 1003
        double dstLat = 18.5900, dstLon = 73.7400; // Near node 1040

        double srcDistKm = 0.0, dstDistKm = 0.0;
        NodeId srcNode = g.findNearestNode(srcLat, srcLon, &srcDistKm);
        NodeId dstNode = g.findNearestNode(dstLat, dstLon, &dstDistKm);

        bool snappedValid = (srcNode == 1003) && (dstNode == 1040) &&
                            (srcDistKm < 1.0) && (dstDistKm < 1.0);

        PathResult res = Dijkstra::findShortestPath(g, static_cast<int>(srcNode), static_cast<int>(dstNode));
        bool pass = snappedValid && res.pathFound && res.pathCoordinates.size() == res.pathNodeCount;
        recordTest(pass, "TEST 35: Dynamic Coordinate Pair A (18.535, 73.840 -> 18.590, 73.740) snapped to " +
                         std::to_string(srcNode) + "->" + std::to_string(dstNode) + " (dist: " + std::to_string(res.distance) + " km)");
    }

    // -------------------------------------------------------------
    // TEST 36: Dynamic Coordinate Pair B (University -> Balewadi High St)
    // -------------------------------------------------------------
    {
        Graph g;
        RoadNetworkLoader::loadDefaultRoadNetwork(g);

        double srcLat = 18.5520, srcLon = 73.8250; // Near node 1010
        double dstLat = 18.5715, dstLon = 73.7685; // Near node 1025

        double srcDistKm = 0.0, dstDistKm = 0.0;
        NodeId srcNode = g.findNearestNode(srcLat, srcLon, &srcDistKm);
        NodeId dstNode = g.findNearestNode(dstLat, dstLon, &dstDistKm);

        bool snappedValid = (srcNode == 1010) && (dstNode == 1025) &&
                            (srcDistKm < 0.5) && (dstDistKm < 0.5);

        PathResult res = AStar::findShortestPath(g, static_cast<int>(srcNode), static_cast<int>(dstNode));
        bool pass = snappedValid && res.pathFound && res.distance > 0.0;
        recordTest(pass, "TEST 36: Dynamic Coordinate Pair B (18.552, 73.825 -> 18.5715, 73.7685) snapped to " +
                         std::to_string(srcNode) + "->" + std::to_string(dstNode) + " (dist: " + std::to_string(res.distance) + " km)");
    }

    // -------------------------------------------------------------
    // TEST 37: Dynamic Coordinate Pair C (Pashan Circle -> Wakad Bridge)
    // -------------------------------------------------------------
    {
        Graph g;
        RoadNetworkLoader::loadDefaultRoadNetwork(g);

        double srcLat = 18.5445, srcLon = 73.8065; // Near node 1020
        double dstLat = 18.5845, dstLon = 73.7575; // Near node 1031

        double srcDistKm = 0.0, dstDistKm = 0.0;
        NodeId srcNode = g.findNearestNode(srcLat, srcLon, &srcDistKm);
        NodeId dstNode = g.findNearestNode(dstLat, dstLon, &dstDistKm);

        bool snappedValid = (srcNode == 1020) && (dstNode == 1031) &&
                            (srcDistKm < 0.5) && (dstDistKm < 0.5);

        PathResult res = BidirectionalSearch::findShortestPath(g, srcNode, dstNode);
        bool pass = snappedValid && res.pathFound && res.distance > 0.0;
        recordTest(pass, "TEST 37: Dynamic Coordinate Pair C (18.5445, 73.8065 -> 18.5845, 73.7575) snapped to " +
                         std::to_string(srcNode) + "->" + std::to_string(dstNode) + " (dist: " + std::to_string(res.distance) + " km)");
    }

    // -------------------------------------------------------------
    // TEST 38: Coverage Boundary Check - Distant Point Rejected
    // -------------------------------------------------------------
    {
        Graph g;
        RoadNetworkLoader::loadDefaultRoadNetwork(g);

        // Coordinates in New Delhi (~1100 km away)
        double delhiLat = 28.6139, delhiLon = 77.2090;
        double distKm = 0.0;
        bool inCoverage = g.isWithinCoverage(delhiLat, delhiLon, 25.0, &distKm);

        bool pass = (!inCoverage) && (distKm > 500.0);
        recordTest(pass, "TEST 38: Point outside network coverage (Delhi) rejected by isWithinCoverage (dist=" +
                         std::to_string(static_cast<int>(distKm)) + " km > 25 km threshold)");
    }

    // -------------------------------------------------------------
    // TEST 39: Geographic Bounds Validation (Invalid Lat/Lon Ranges)
    // -------------------------------------------------------------
    {
        Graph g;
        RoadNetworkLoader::loadDefaultRoadNetwork(g);

        bool invalidLat = g.isWithinCoverage(105.0, 73.8);   // Lat > 90
        bool invalidLon = g.isWithinCoverage(18.5, -200.0);  // Lon < -180

        bool pass = (!invalidLat) && (!invalidLon);
        recordTest(pass, "TEST 39: Invalid geographic coordinates (lat 105, lon -200) rejected");
    }

    // -------------------------------------------------------------
    // TEST 40: Source == Destination Coordinate Snapping
    // -------------------------------------------------------------
    {
        Graph g;
        RoadNetworkLoader::loadDefaultRoadNetwork(g);

        double lat = 18.5310, lon = 73.8440; // Both near Shivajinagar 1001
        NodeId src = g.findNearestNode(lat, lon);
        NodeId dst = g.findNearestNode(lat, lon);

        PathResult res = Dijkstra::findShortestPath(g, static_cast<int>(src), static_cast<int>(dst));
        bool pass = (src == dst) && res.pathFound && res.distance == 0.0 && res.path.size() == 1;
        recordTest(pass, "TEST 40: Identical source/dest coordinates snap to same node and return 0 distance path");
    }

    // -------------------------------------------------------------
    // TEST 41: All 6 Algorithms Run on Dynamic Matched Nodes
    // -------------------------------------------------------------
    {
        Graph g;
        RoadNetworkLoader::loadDefaultRoadNetwork(g);

        double srcLat = 18.5620, srcLon = 73.8075; // Bremen Chowk (1012)
        double dstLat = 18.5715, dstLon = 73.7685; // Balewadi High St (1025)

        NodeId u = g.findNearestNode(srcLat, srcLon);
        NodeId v = g.findNearestNode(dstLat, dstLon);

        PathResult r1 = Dijkstra::findShortestPath(g, static_cast<int>(u), static_cast<int>(v));
        PathResult r2 = AStar::findShortestPath(g, static_cast<int>(u), static_cast<int>(v));
        PathResult r3 = BellmanFord::findShortestPath(g, u, v);
        PathResult r4 = BFS::findShortestPath(g, u, v);
        PathResult r5 = BidirectionalSearch::findShortestPath(g, u, v);
        PathResult r6 = FloydWarshall::findShortestPath(g, u, v);

        bool allFound = r1.pathFound && r2.pathFound && r3.pathFound &&
                        r4.pathFound && r5.pathFound && r6.pathFound;
        bool distMatch = std::abs(r1.distance - r2.distance) < 1e-4 &&
                         std::abs(r1.distance - r3.distance) < 1e-4 &&
                         std::abs(r1.distance - r5.distance) < 1e-4 &&
                         std::abs(r1.distance - r6.distance) < 1e-4;

        recordTest(allFound && distMatch,
                   "TEST 41: All 6 algorithms execute successfully on dynamically matched nodes (" +
                   std::to_string(u) + "->" + std::to_string(v) + ", dist=" + std::to_string(r1.distance) + " km)");
    }

    // -------------------------------------------------------------
    // TEST 42: Data-Driven Road Network Loader (JSON vs In-Memory)
    // -------------------------------------------------------------
    {
        Graph g;
        RoadNetworkLoader::loadRoadNetwork(g);
        bool pass = g.nodeCount() > 0 && g.edgeCount() > 0;
        recordTest(pass, "TEST 42: RoadNetworkLoader::loadRoadNetwork successfully populates graph (" +
                         std::to_string(g.nodeCount()) + " nodes, " + std::to_string(g.edgeCount()) + " edges)");
    }

    std::cout << "\n-----------------------------------------------\n";
    std::cout << "TEST RESULTS: " << gPassCount << " PASSED, " << gFailCount << " FAILED\n";
    std::cout << "-----------------------------------------------\n";

    return (gFailCount == 0) ? 0 : 1;
}
