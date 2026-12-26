#pragma once

#include "Graph.h"
#include "Types.h"

#include <cstddef>

class FloydWarshall {
public:
    // Bounded vertex limit to protect against O(V^3) time/memory complexity
    static constexpr std::size_t MAX_FLOYD_WARSHALL_VERTICES = 400;

    static PathResult findShortestPath(
        const Graph& graph,
        NodeId source,
        NodeId destination,
        bool recordExploration = true
    );
};
