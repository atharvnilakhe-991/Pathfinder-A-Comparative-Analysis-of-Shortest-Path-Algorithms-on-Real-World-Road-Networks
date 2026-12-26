#pragma once

#include "Graph.h"
#include "Types.h"

class Dijkstra {

public:

    static PathResult findShortestPath(
        const Graph& graph,
        int source,
        int destination
    );
};