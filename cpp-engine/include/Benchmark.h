#pragma once

#include "Types.h"

#include <string>
#include <vector>

class Benchmark {
public:
    struct AlgorithmEntry {
        std::string name;
        std::string key;
        std::string category;
        std::string optimizationTarget;
        PathResult result;
    };

    // Print result of one algorithm with name
    static void printResult(
        const std::string& algorithmName,
        const PathResult& result
    );

    // Legacy print overload
    static void printResult(
        const PathResult& result
    );

    // Legacy Dijkstra vs A* compare
    static void compare(
        const PathResult& dijkstraResult,
        const PathResult& aStarResult
    );

    // Full 6-algorithm comparative benchmark table
    static void compareAll(
        const std::vector<AlgorithmEntry>& entries
    );
};