#pragma once

#include "Graph.h"
#include "Types.h"

class BidirectionalSearch {
public:
    static PathResult findShortestPath(
        const Graph& graph,
        NodeId source,
        NodeId destination,
        bool recordExploration = true
    );
};
