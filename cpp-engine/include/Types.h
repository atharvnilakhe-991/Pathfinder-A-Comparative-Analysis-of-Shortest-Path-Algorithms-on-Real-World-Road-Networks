#pragma once

#include <cstddef>
#include <cstdint>
#include <vector>

using NodeId = std::int64_t;

struct Coordinate {
    double latitude;
    double longitude;
};

struct Edge {
    NodeId destination;
    double weight; // in kilometers (km)
};

struct Node {
    NodeId id;
    Coordinate coordinate;
};

struct PathResult {
    double distance = 0.0;        // Shortest path distance in kilometers (km)
    double executionTime = 0.0;    // Algorithm runtime in milliseconds (ms)

    std::size_t nodesExplored = 0; // Number of vertices expanded / popped from priority queue
    std::size_t edgesExplored = 0; // Number of edges relaxed / inspected
    std::size_t pathNodeCount = 0; // Number of nodes along the reconstructed path

    std::vector<NodeId> path;                  // Ordered sequence of node IDs from source to destination
    std::vector<Coordinate> pathCoordinates;  // Ordered sequence of GPS coordinates for map drawing
    std::vector<Coordinate> exploredNodes;    // Sample of visited coordinates for frontend animation
    std::vector<Coordinate> frontierNodes;    // Sample of open-set coordinates for frontend animation

    bool pathFound = false; // True if destination is reachable from source

    PathResult() = default;

    PathResult(
        double dist,
        double execTime,
        std::size_t nExplored,
        std::size_t eExplored,
        std::size_t pCount,
        std::vector<NodeId> p,
        bool found,
        std::vector<Coordinate> pCoords = {},
        std::vector<Coordinate> expNodes = {},
        std::vector<Coordinate> frontNodes = {}
    ) : distance(dist),
        executionTime(execTime),
        nodesExplored(nExplored),
        edgesExplored(eExplored),
        pathNodeCount(pCount),
        path(std::move(p)),
        pathCoordinates(std::move(pCoords)),
        exploredNodes(std::move(expNodes)),
        frontierNodes(std::move(frontNodes)),
        pathFound(found) {}
};