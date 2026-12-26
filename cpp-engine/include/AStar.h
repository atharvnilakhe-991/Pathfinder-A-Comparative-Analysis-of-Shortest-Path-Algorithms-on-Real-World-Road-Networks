#pragma once

#include "Graph.h"
#include "Types.h"

class AStar {

public:

    static PathResult findShortestPath(
        const Graph& graph,
        int source,
        int destination
    );

    // Geographical heuristic
    static double heuristic(
        const Graph& graph,
        int current,
        int destination
    );
};