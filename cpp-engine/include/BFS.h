#pragma once

#include "Graph.h"
#include "Types.h"

class BFS {
public:
    static PathResult findShortestPath(
        const Graph& graph,
        NodeId source,
        NodeId destination,
        bool recordExploration = true
    );
};
