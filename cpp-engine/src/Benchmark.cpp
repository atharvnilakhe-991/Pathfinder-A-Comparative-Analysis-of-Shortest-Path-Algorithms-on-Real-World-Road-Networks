#include "Benchmark.h"

#include <iomanip>
#include <iostream>
#include <limits>

void Benchmark::printResult(
    const std::string& algorithmName,
    const PathResult& result
) {
    std::cout << "----------------------------------------\n";
    std::cout << "Algorithm: " << algorithmName << "\n";
    std::cout << "----------------------------------------\n";

    if (!result.pathFound) {
        std::cout << "Path: NOT FOUND\n";
        std::cout << "Nodes Explored: " << result.nodesExplored << '\n';
        std::cout << "Edges Explored: " << result.edgesExplored << '\n';
        std::cout << "Execution Time: " << result.executionTime << " ms\n";
        std::cout << "----------------------------------------\n";
        return;
    }

    std::cout << std::fixed << std::setprecision(4);
    std::cout << "Distance: " << result.distance << " km\n";
    std::cout << "Execution Time: " << result.executionTime << " ms\n";
    std::cout << "Nodes Explored: " << result.nodesExplored << '\n';
    std::cout << "Edges Explored: " << result.edgesExplored << '\n';
    std::cout << "Path Nodes: " << result.pathNodeCount << '\n';

    std::cout << "Path: ";
    for (std::size_t i = 0; i < result.path.size(); ++i) {
        std::cout << result.path[i];
        if (i + 1 < result.path.size()) {
            std::cout << " -> ";
        }
    }
    std::cout << "\n----------------------------------------\n";
}

void Benchmark::printResult(
    const PathResult& result
) {
    printResult("Algorithm", result);
}

void Benchmark::compare(
    const PathResult& dijkstraResult,
    const PathResult& aStarResult
) {
    std::vector<AlgorithmEntry> entries = {
        {"Dijkstra", "dijkstra", "SSSP", "weighted_distance", dijkstraResult},
        {"A* Search", "astar", "SSSP", "weighted_distance", aStarResult}
    };
    compareAll(entries);
}

void Benchmark::compareAll(
    const std::vector<AlgorithmEntry>& entries
) {
    std::cout << "\n===================================================================================================\n";
    std::cout << "                         PATHFINDER 6-ALGORITHM BENCHMARK MATRIX\n";
    std::cout << "===================================================================================================\n";

    std::cout << std::left
              << std::setw(22) << "Algorithm"
              << std::setw(12) << "Category"
              << std::setw(12) << "Path Found"
              << std::setw(16) << "Distance (km)"
              << std::setw(16) << "Time (ms)"
              << std::setw(14) << "Nodes Visited"
              << std::setw(14) << "Edges Relaxed"
              << std::setw(10) << "Path Nodes"
              << '\n';

    std::cout << "---------------------------------------------------------------------------------------------------\n";

    for (const auto& entry : entries) {
        const auto& r = entry.result;
        std::string distStr = r.pathFound ? std::to_string(r.distance).substr(0, 7) : "N/A";

        std::cout << std::left
                  << std::setw(22) << entry.name
                  << std::setw(12) << ("[" + entry.category + "]")
                  << std::setw(12) << (r.pathFound ? "Yes" : "No")
                  << std::setw(16) << distStr
                  << std::setw(16) << (std::to_string(r.executionTime).substr(0, 7))
                  << std::setw(14) << r.nodesExplored
                  << std::setw(14) << r.edgesExplored
                  << std::setw(10) << r.pathNodeCount
                  << '\n';
    }

    std::cout << "===================================================================================================\n";
    std::cout << "Note: BFS distance reflects physical road distance of the minimum-hop path (not shortest weighted).\n";
    std::cout << "Note: Floyd-Warshall computes all-pairs internally; pair result is extracted for comparison.\n";
    std::cout << "===================================================================================================\n";
}