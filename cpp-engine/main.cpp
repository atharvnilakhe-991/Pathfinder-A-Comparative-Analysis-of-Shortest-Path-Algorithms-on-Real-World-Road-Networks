#include <iostream>
#include <map>
#include <sstream>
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
#include "JsonHelper.h"
#include "RoadNetworkLoader.h"

PathResult runSingleAlgorithm(
    const std::string& algorithm,
    const Graph& graph,
    NodeId source,
    NodeId destination
) {
    if (algorithm == "dijkstra") {
        return Dijkstra::findShortestPath(graph, static_cast<int>(source), static_cast<int>(destination));
    } else if (algorithm == "astar") {
        return AStar::findShortestPath(graph, static_cast<int>(source), static_cast<int>(destination));
    } else if (algorithm == "bellman_ford") {
        return BellmanFord::findShortestPath(graph, source, destination);
    } else if (algorithm == "bfs") {
        return BFS::findShortestPath(graph, source, destination);
    } else if (algorithm == "bidirectional") {
        return BidirectionalSearch::findShortestPath(graph, source, destination);
    } else if (algorithm == "floyd_warshall") {
        return FloydWarshall::findShortestPath(graph, source, destination);
    } else {
        // Fallback default
        return Dijkstra::findShortestPath(graph, static_cast<int>(source), static_cast<int>(destination));
    }
}

int main(int argc, char* argv[]) {
    bool jsonMode = false;
    bool infoMode = false;

    for (int i = 1; i < argc; ++i) {
        std::string arg = argv[i];
        if (arg == "--json") {
            jsonMode = true;
        } else if (arg == "--info") {
            infoMode = true;
        }
    }

    Graph graph;
    RoadNetworkLoader::loadRoadNetwork(graph);

    if (infoMode) {
        std::cout << JsonHelper::serializeNetworkInfo(
            graph,
            "OpenStreetMap Road Network (Pune IT Corridor & Multi-City Testbed)",
            "Pune Urban Region"
        );
        return 0;
    }

    if (jsonMode) {
        // Read JSON payload from standard input
        std::ostringstream buffer;
        buffer << std::cin.rdbuf();
        std::string jsonInput = buffer.str();

        std::string algorithm = "dijkstra";
        JsonHelper::extractString(jsonInput, "algorithm", algorithm);

        Coordinate srcCoord{0.0, 0.0};
        Coordinate dstCoord{0.0, 0.0};
        bool hasSrc = JsonHelper::extractCoordinate(jsonInput, "source", srcCoord);
        bool hasDst = JsonHelper::extractCoordinate(jsonInput, "destination", dstCoord);

        if (!hasSrc || !hasDst) {
            std::cout << "{\n  \"status\": \"error\",\n  \"detail\": \"Missing required 'source' or 'destination' coordinate objects in request.\"\n}\n";
            return 0;
        }

        // Validate geographic ranges
        if (srcCoord.latitude < -90.0 || srcCoord.latitude > 90.0 || srcCoord.longitude < -180.0 || srcCoord.longitude > 180.0) {
            std::cout << "{\n  \"status\": \"error\",\n  \"detail\": \"Source coordinate is invalid. Latitude must be between -90 and 90, and longitude between -180 and 180.\"\n}\n";
            return 0;
        }
        if (dstCoord.latitude < -90.0 || dstCoord.latitude > 90.0 || dstCoord.longitude < -180.0 || dstCoord.longitude > 180.0) {
            std::cout << "{\n  \"status\": \"error\",\n  \"detail\": \"Destination coordinate is invalid. Latitude must be between -90 and 90, and longitude between -180 and 180.\"\n}\n";
            return 0;
        }

        // Dynamic nearest road-node mapping with network coverage verification
        double srcDistKm = 0.0;
        double dstDistKm = 0.0;
        NodeId srcNode = graph.findNearestNode(srcCoord.latitude, srcCoord.longitude, &srcDistKm);
        NodeId dstNode = graph.findNearestNode(dstCoord.latitude, dstCoord.longitude, &dstDistKm);

        constexpr double MAX_COVERAGE_SNAP_KM = 25.0;

        if (srcNode == -1 || srcDistKm > MAX_COVERAGE_SNAP_KM) {
            std::cout << "{\n  \"status\": \"error\",\n  \"detail\": \"Source coordinate is outside the supported road-network coverage.\"\n}\n";
            return 0;
        }
        if (dstNode == -1 || dstDistKm > MAX_COVERAGE_SNAP_KM) {
            std::cout << "{\n  \"status\": \"error\",\n  \"detail\": \"Destination coordinate is outside the supported road-network coverage.\"\n}\n";
            return 0;
        }

        if (algorithm == "compare") {
            // Execute all six algorithms independently on identical matched road-network nodes
            std::map<std::string, PathResult> algoResults;
            algoResults["dijkstra"] = Dijkstra::findShortestPath(graph, static_cast<int>(srcNode), static_cast<int>(dstNode));
            algoResults["astar"] = AStar::findShortestPath(graph, static_cast<int>(srcNode), static_cast<int>(dstNode));
            algoResults["bellman_ford"] = BellmanFord::findShortestPath(graph, srcNode, dstNode);
            algoResults["bfs"] = BFS::findShortestPath(graph, srcNode, dstNode);
            algoResults["bidirectional"] = BidirectionalSearch::findShortestPath(graph, srcNode, dstNode);
            algoResults["floyd_warshall"] = FloydWarshall::findShortestPath(graph, srcNode, dstNode);

            std::cout << JsonHelper::serializeSixAlgorithmComparison(
                algoResults,
                &srcCoord,
                &dstCoord,
                srcNode,
                dstNode,
                srcDistKm,
                dstDistKm
            );
            return 0;
        } else {
            // Execute only requested algorithm
            PathResult result = runSingleAlgorithm(algorithm, graph, srcNode, dstNode);
            std::cout << JsonHelper::serializeRouteResult(
                algorithm,
                result,
                &srcCoord,
                &dstCoord,
                srcNode,
                dstNode,
                srcDistKm,
                dstDistKm
            );
            return 0;
        }
    }

    // Interactive CLI Terminal Mode
    std::cout << "===================================================================================================\n";
    std::cout << "               PATHFINDER NATIVE C++ ENGINE — 6-ALGORITHM BENCHMARK SUITE\n";
    std::cout << "===================================================================================================\n";
    std::cout << "Loaded Road Network Graph: " << graph.nodeCount() << " vertices, " << graph.edgeCount() << " directed road edges.\n\n";

    NodeId source = 1001;       // Shivajinagar Station
    NodeId destination = 1040;  // Hinjawadi Phase 1

    std::cout << "Test Route: Node " << source << " (Shivajinagar) -> Node " << destination << " (Hinjawadi IT Corridor)\n\n";

    std::vector<Benchmark::AlgorithmEntry> entries;

    // 1. Dijkstra
    entries.push_back({
        "Dijkstra",
        "dijkstra",
        "SSSP",
        "weighted_distance",
        Dijkstra::findShortestPath(graph, static_cast<int>(source), static_cast<int>(destination))
    });

    // 2. A*
    entries.push_back({
        "A* Search",
        "astar",
        "SSSP",
        "weighted_distance",
        AStar::findShortestPath(graph, static_cast<int>(source), static_cast<int>(destination))
    });

    // 3. Bellman-Ford
    entries.push_back({
        "Bellman-Ford",
        "bellman_ford",
        "SSSP",
        "weighted_distance",
        BellmanFord::findShortestPath(graph, source, destination)
    });

    // 4. BFS
    entries.push_back({
        "BFS",
        "bfs",
        "SSSP",
        "minimum_hops",
        BFS::findShortestPath(graph, source, destination)
    });

    // 5. Bidirectional Search
    entries.push_back({
        "Bidirectional Search",
        "bidirectional",
        "Single-Pair",
        "weighted_distance",
        BidirectionalSearch::findShortestPath(graph, source, destination)
    });

    // 6. Floyd-Warshall
    entries.push_back({
        "Floyd-Warshall",
        "floyd_warshall",
        "APSP",
        "all_pairs_weighted_distance",
        FloydWarshall::findShortestPath(graph, source, destination)
    });

    Benchmark::compareAll(entries);

    std::cout << "\nTo run with JSON input: pathfinder.exe --json < input.json\n";
    std::cout << "To query network metadata: pathfinder.exe --info\n";

    return 0;
}