#include "BFS.h"

#include <algorithm>
#include <chrono>
#include <limits>
#include <queue>
#include <unordered_map>
#include <unordered_set>
#include <vector>

PathResult BFS::findShortestPath(
    const Graph& graph,
    NodeId source,
    NodeId destination,
    bool recordExploration
) {
    using Clock = std::chrono::high_resolution_clock;
    auto startTime = Clock::now();

    const double INF = std::numeric_limits<double>::infinity();

    if (!graph.hasNode(source) || !graph.hasNode(destination)) {
        return PathResult{
            INF,
            0.0,
            0,
            0,
            0,
            {},
            false
        };
    }

    if (source == destination) {
        auto endTime = Clock::now();
        double execTime = std::chrono::duration<double, std::milli>(endTime - startTime).count();
        const auto& node = graph.getNode(source);
        return PathResult{
            0.0,
            execTime,
            1,
            0,
            1,
            {source},
            true,
            {node.coordinate},
            {node.coordinate},
            {}
        };
    }

    std::queue<NodeId> q;
    std::unordered_set<NodeId> visited;
    std::unordered_map<NodeId, NodeId> parent;
    std::vector<NodeId> explorationOrder;

    q.push(source);
    visited.insert(source);
    if (recordExploration) {
        explorationOrder.push_back(source);
    }

    std::size_t nodesExplored = 0;
    std::size_t edgesExplored = 0;
    bool found = false;

    while (!q.empty()) {
        NodeId curr = q.front();
        q.pop();
        nodesExplored++;

        if (curr == destination) {
            found = true;
            break;
        }

        for (const Edge& edge : graph.getNeighbors(curr)) {
            edgesExplored++;
            NodeId neighbor = edge.destination;

            if (visited.find(neighbor) == visited.end()) {
                visited.insert(neighbor);
                parent[neighbor] = curr;
                q.push(neighbor);
                if (recordExploration) {
                    explorationOrder.push_back(neighbor);
                }
            }
        }
    }

    auto endTime = Clock::now();
    double executionTime = std::chrono::duration<double, std::milli>(endTime - startTime).count();

    if (!found) {
        return PathResult{
            INF,
            executionTime,
            nodesExplored,
            edgesExplored,
            0,
            {},
            false
        };
    }

    // Reconstruct BFS path
    std::vector<NodeId> path;
    NodeId curr = destination;
    while (curr != source) {
        path.push_back(curr);
        auto it = parent.find(curr);
        if (it == parent.end()) {
            return PathResult{
                INF,
                executionTime,
                nodesExplored,
                edgesExplored,
                0,
                {},
                false
            };
        }
        curr = it->second;
    }
    path.push_back(source);
    std::reverse(path.begin(), path.end());

    // Calculate actual physical distance by summing edge weights along reconstructed hop path
    double physicalDistance = 0.0;
    for (std::size_t i = 0; i + 1 < path.size(); ++i) {
        NodeId u = path[i];
        NodeId v = path[i + 1];
        double bestEdgeWeight = INF;
        for (const Edge& e : graph.getNeighbors(u)) {
            if (e.destination == v && e.weight < bestEdgeWeight) {
                bestEdgeWeight = e.weight;
            }
        }
        if (bestEdgeWeight < INF) {
            physicalDistance += bestEdgeWeight;
        }
    }

    std::vector<Coordinate> pathCoordinates;
    pathCoordinates.reserve(path.size());
    for (NodeId id : path) {
        pathCoordinates.push_back(graph.getNode(id).coordinate);
    }

    std::vector<Coordinate> exploredNodes;
    if (recordExploration) {
        exploredNodes.reserve(std::min<std::size_t>(explorationOrder.size(), 200));
        std::size_t step = std::max<std::size_t>(1, explorationOrder.size() / 200);
        for (std::size_t i = 0; i < explorationOrder.size(); i += step) {
            NodeId id = explorationOrder[i];
            if (graph.hasNode(id)) {
                exploredNodes.push_back(graph.getNode(id).coordinate);
            }
        }
    }

    return PathResult{
        physicalDistance,
        executionTime,
        nodesExplored,
        edgesExplored,
        path.size(),
        path,
        true,
        pathCoordinates,
        exploredNodes,
        {}
    };
}
