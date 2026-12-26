#pragma once

#include "Types.h"

#include <cstddef>
#include <unordered_map>
#include <vector>

class Graph {
private:

    std::unordered_map<NodeId, Node> nodes;
    std::unordered_map<NodeId, std::vector<Edge>> adjacencyList;
    std::unordered_map<NodeId, std::vector<Edge>> reverseAdjacencyList;

public:

    void addNode(
        NodeId id,
        double latitude,
        double longitude
    );

    bool addEdge(
        NodeId source,
        NodeId destination,
        double weight,
        bool bidirectional = false,
        bool allowNegative = false
    );

    bool addUndirectedEdge(
        NodeId u,
        NodeId v,
        double weight
    );

    const std::vector<Edge>& getNeighbors(
        NodeId nodeId
    ) const;

    const std::vector<Edge>& getReverseNeighbors(
        NodeId nodeId
    ) const;

    const Node& getNode(
        NodeId nodeId
    ) const;

    bool hasNode(
        NodeId nodeId
    ) const;

    std::size_t nodeCount() const;

    std::size_t edgeCount() const;

     const std::unordered_map<NodeId, Node>& getAllNodes() const;

    NodeId findNearestNode(
        double latitude,
        double longitude,
        double* outDistanceKm = nullptr
    ) const;

    bool getBounds(
        double& minLat,
        double& maxLat,
        double& minLon,
        double& maxLon
    ) const;

    bool isWithinCoverage(
        double latitude,
        double longitude,
        double maxSnapDistanceKm = 25.0,
        double* outDistKm = nullptr
    ) const;

    void clear();
};