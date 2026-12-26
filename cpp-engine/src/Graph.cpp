#include "Graph.h"
#include <cmath>
#include <limits>
#include <stdexcept>

namespace {
    const std::vector<Edge> EMPTY_EDGES;
    constexpr double PI = 3.14159265358979323846;
    constexpr double EARTH_RADIUS_KM = 6371.0;

    double toRad(double deg) {
        return deg * PI / 180.0;
    }

    double geoDistanceKm(double lat1, double lon1, double lat2, double lon2) {
        double phi1 = toRad(lat1);
        double phi2 = toRad(lat2);
        double dphi = toRad(lat2 - lat1);
        double dlambda = toRad(lon2 - lon1);

        double a = std::sin(dphi / 2.0) * std::sin(dphi / 2.0) +
                   std::cos(phi1) * std::cos(phi2) *
                   std::sin(dlambda / 2.0) * std::sin(dlambda / 2.0);
        double c = 2.0 * std::atan2(std::sqrt(a), std::sqrt(1.0 - a));
        return EARTH_RADIUS_KM * c;
    }
}

void Graph::addNode(
    NodeId id,
    double latitude,
    double longitude
) {
    nodes[id] = Node{
        id,
        Coordinate{
            latitude,
            longitude
        }
    };

    // Ensure adjacency list entry exists for O(1) queries
    if (adjacencyList.find(id) == adjacencyList.end()) {
        adjacencyList[id] = {};
    }
    if (reverseAdjacencyList.find(id) == reverseAdjacencyList.end()) {
        reverseAdjacencyList[id] = {};
    }
}

bool Graph::addEdge(
    NodeId source,
    NodeId destination,
    double weight,
    bool bidirectional,
    bool allowNegative
) {
    // Dijkstra and A* require non-negative edge weights; Bellman-Ford/Floyd-Warshall tests allow negative
    if (!allowNegative && weight < 0.0) {
        return false;
    }

    // Forward adjacency: source -> destination
    adjacencyList[source].push_back(
        Edge{
            destination,
            weight
        }
    );

    // Reverse adjacency: destination has incoming edge from source
    reverseAdjacencyList[destination].push_back(
        Edge{
            source,
            weight
        }
    );

    if (bidirectional) {
        adjacencyList[destination].push_back(
            Edge{
                source,
                weight
            }
        );
        reverseAdjacencyList[source].push_back(
            Edge{
                destination,
                weight
            }
        );
    }

    return true;
}

bool Graph::addUndirectedEdge(
    NodeId u,
    NodeId v,
    double weight
) {
    return addEdge(u, v, weight, true);
}

const std::vector<Edge>& Graph::getNeighbors(
    NodeId nodeId
) const {
    auto it = adjacencyList.find(nodeId);
    if (it != adjacencyList.end()) {
        return it->second;
    }
    return EMPTY_EDGES;
}

const std::vector<Edge>& Graph::getReverseNeighbors(
    NodeId nodeId
) const {
    auto it = reverseAdjacencyList.find(nodeId);
    if (it != reverseAdjacencyList.end()) {
        return it->second;
    }
    return EMPTY_EDGES;
}

const Node& Graph::getNode(
    NodeId nodeId
) const {
    auto it = nodes.find(nodeId);
    if (it == nodes.end()) {
        throw std::out_of_range("Node ID not found in graph: " + std::to_string(nodeId));
    }
    return it->second;
}

bool Graph::hasNode(
    NodeId nodeId
) const {
    return nodes.find(nodeId) != nodes.end();
}

std::size_t Graph::nodeCount() const {
    return nodes.size();
}

std::size_t Graph::edgeCount() const {
    std::size_t count = 0;
    for (const auto& pair : adjacencyList) {
        count += pair.second.size();
    }
    return count;
}

const std::unordered_map<NodeId, Node>& Graph::getAllNodes() const {
    return nodes;
}

NodeId Graph::findNearestNode(
    double latitude,
    double longitude,
    double* outDistanceKm
) const {
    if (nodes.empty()) {
        if (outDistanceKm) *outDistanceKm = std::numeric_limits<double>::infinity();
        return -1;
    }

    NodeId bestNode = -1;
    double minDistance = std::numeric_limits<double>::infinity();

    for (const auto& pair : nodes) {
        NodeId id = pair.first;
        const Node& node = pair.second;
        double dist = geoDistanceKm(
            latitude,
            longitude,
            node.coordinate.latitude,
            node.coordinate.longitude
        );
        if (dist < minDistance) {
            minDistance = dist;
            bestNode = id;
        }
    }

    if (outDistanceKm) {
        *outDistanceKm = minDistance;
    }

    return bestNode;
}

bool Graph::getBounds(
    double& minLat,
    double& maxLat,
    double& minLon,
    double& maxLon
) const {
    if (nodes.empty()) {
        minLat = maxLat = minLon = maxLon = 0.0;
        return false;
    }

    minLat = 90.0;
    maxLat = -90.0;
    minLon = 180.0;
    maxLon = -180.0;

    for (const auto& pair : nodes) {
        const Node& node = pair.second;
        if (node.coordinate.latitude < minLat) minLat = node.coordinate.latitude;
        if (node.coordinate.latitude > maxLat) maxLat = node.coordinate.latitude;
        if (node.coordinate.longitude < minLon) minLon = node.coordinate.longitude;
        if (node.coordinate.longitude > maxLon) maxLon = node.coordinate.longitude;
    }

    return true;
}

bool Graph::isWithinCoverage(
    double latitude,
    double longitude,
    double maxSnapDistanceKm,
    double* outDistKm
) const {
    if (latitude < -90.0 || latitude > 90.0 || longitude < -180.0 || longitude > 180.0) {
        if (outDistKm) *outDistKm = std::numeric_limits<double>::infinity();
        return false;
    }

    double dist = 0.0;
    NodeId nearest = findNearestNode(latitude, longitude, &dist);
    if (outDistKm) *outDistKm = dist;

    if (nearest == -1) return false;
    return dist <= maxSnapDistanceKm;
}

void Graph::clear() {
    nodes.clear();
    adjacencyList.clear();
    reverseAdjacencyList.clear();
}