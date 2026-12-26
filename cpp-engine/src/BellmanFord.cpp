#include "BellmanFord.h"

#include <algorithm>
#include <chrono>
#include <cmath>
#include <limits>
#include <unordered_map>
#include <unordered_set>
#include <vector>

PathResult BellmanFord::findShortestPath(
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

    std::unordered_map<NodeId, double> distance;
    std::unordered_map<NodeId, NodeId> previous;
    std::unordered_set<NodeId> relaxedNodes;

    distance[source] = 0.0;
    relaxedNodes.insert(source);

    std::size_t V = graph.nodeCount();
    std::size_t edgesExplored = 0;

    // Up to V - 1 iterations
    for (std::size_t iter = 0; iter + 1 < V; ++iter) {
        bool anyUpdate = false;
        // Snapshot of current nodes reachable to iterate over
        std::vector<NodeId> currentNodes;
        currentNodes.reserve(distance.size());
        for (const auto& kv : distance) {
            if (kv.second < INF) {
                currentNodes.push_back(kv.first);
            }
        }

        for (NodeId u : currentNodes) {
            double distU = distance[u];
            for (const Edge& edge : graph.getNeighbors(u)) {
                edgesExplored++;
                NodeId v = edge.destination;
                double newDist = distU + edge.weight;

                auto it = distance.find(v);
                double oldDist = (it != distance.end()) ? it->second : INF;

                if (newDist < oldDist - 1e-9) {
                    distance[v] = newDist;
                    previous[v] = u;
                    relaxedNodes.insert(v);
                    anyUpdate = true;
                }
            }
        }

        if (!anyUpdate) {
            break; // Early termination: optimal distances found
        }
    }

    // Negative cycle detection pass
    bool negativeCycle = false;
    for (const auto& kv : distance) {
        NodeId u = kv.first;
        double distU = kv.second;
        if (distU >= INF) continue;

        for (const Edge& edge : graph.getNeighbors(u)) {
            NodeId v = edge.destination;
            auto it = distance.find(v);
            double distV = (it != distance.end()) ? it->second : INF;
            if (distU + edge.weight < distV - 1e-9) {
                negativeCycle = true;
                break;
            }
        }
        if (negativeCycle) break;
    }

    auto endTime = Clock::now();
    double executionTime = std::chrono::duration<double, std::milli>(endTime - startTime).count();

    if (negativeCycle) {
        // Safe failure: reachable negative cycle detected
        return PathResult{
            INF,
            executionTime,
            relaxedNodes.size(),
            edgesExplored,
            0,
            {},
            false
        };
    }

    auto itDest = distance.find(destination);
    if (itDest == distance.end() || std::isinf(itDest->second)) {
        return PathResult{
            INF,
            executionTime,
            relaxedNodes.size(),
            edgesExplored,
            0,
            {},
            false
        };
    }

    // Reconstruct path
    std::vector<NodeId> path;
    NodeId curr = destination;
    while (curr != source) {
        path.push_back(curr);
        auto prevIt = previous.find(curr);
        if (prevIt == previous.end()) {
            // Broken path
            return PathResult{
                INF,
                executionTime,
                relaxedNodes.size(),
                edgesExplored,
                0,
                {},
                false
            };
        }
        curr = prevIt->second;
    }
    path.push_back(source);
    std::reverse(path.begin(), path.end());

    std::vector<Coordinate> pathCoordinates;
    pathCoordinates.reserve(path.size());
    for (NodeId id : path) {
        pathCoordinates.push_back(graph.getNode(id).coordinate);
    }

    std::vector<Coordinate> exploredNodes;
    if (recordExploration) {
        exploredNodes.reserve(std::min<std::size_t>(relaxedNodes.size(), 200));
        std::size_t step = std::max<std::size_t>(1, relaxedNodes.size() / 200);
        std::size_t idx = 0;
        for (NodeId id : relaxedNodes) {
            if (idx % step == 0 && graph.hasNode(id)) {
                exploredNodes.push_back(graph.getNode(id).coordinate);
            }
            idx++;
        }
    }

    return PathResult{
        distance[destination],
        executionTime,
        relaxedNodes.size(),
        edgesExplored,
        path.size(),
        path,
        true,
        pathCoordinates,
        exploredNodes,
        {}
    };
}
