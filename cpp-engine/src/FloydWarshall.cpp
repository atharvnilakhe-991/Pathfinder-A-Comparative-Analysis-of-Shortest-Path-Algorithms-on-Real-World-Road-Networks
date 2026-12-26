#include "FloydWarshall.h"

#include <chrono>
#include <cmath>
#include <limits>
#include <unordered_map>
#include <vector>

PathResult FloydWarshall::findShortestPath(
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

    std::size_t V = graph.nodeCount();

    // Guard against running O(V^3) matrix on unbounded road networks
    if (V > MAX_FLOYD_WARSHALL_VERTICES) {
        auto endTime = Clock::now();
        double execTime = std::chrono::duration<double, std::milli>(endTime - startTime).count();
        return PathResult{
            INF,
            execTime,
            0,
            0,
            0,
            {},
            false
        };
    }

    // Map NodeId <-> contiguous 0..V-1 index
    std::unordered_map<NodeId, int> nodeToIndex;
    std::vector<NodeId> indexToNode;
    indexToNode.reserve(V);

    int idx = 0;
    for (const auto& pair : graph.getAllNodes()) {
        nodeToIndex[pair.first] = idx++;
        indexToNode.push_back(pair.first);
    }

    int sIdx = nodeToIndex[source];
    int dIdx = nodeToIndex[destination];

    // Distance and Next-Hop Matrices
    std::vector<std::vector<double>> dist(V, std::vector<double>(V, INF));
    std::vector<std::vector<int>> nextHop(V, std::vector<int>(V, -1));

    for (std::size_t i = 0; i < V; ++i) {
        dist[i][i] = 0.0;
        nextHop[i][i] = static_cast<int>(i);
    }

    for (std::size_t i = 0; i < V; ++i) {
        NodeId u = indexToNode[i];
        for (const Edge& edge : graph.getNeighbors(u)) {
            auto it = nodeToIndex.find(edge.destination);
            if (it != nodeToIndex.end()) {
                int j = it->second;
                if (edge.weight < dist[i][j]) {
                    dist[i][j] = edge.weight;
                    nextHop[i][j] = j;
                }
            }
        }
    }

    std::size_t edgesExplored = 0;

    // Floyd-Warshall DP Recurrence: dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])
    for (std::size_t k = 0; k < V; ++k) {
        for (std::size_t i = 0; i < V; ++i) {
            if (dist[i][k] >= INF) continue;
            for (std::size_t j = 0; j < V; ++j) {
                edgesExplored++;
                if (dist[k][j] < INF) {
                    double throughK = dist[i][k] + dist[k][j];
                    if (throughK < dist[i][j] - 1e-9) {
                        dist[i][j] = throughK;
                        nextHop[i][j] = nextHop[i][k];
                    }
                }
            }
        }
    }

    // Negative cycle detection
    bool negativeCycle = false;
    for (std::size_t i = 0; i < V; ++i) {
        if (dist[i][i] < -1e-9) {
            negativeCycle = true;
            break;
        }
    }

    auto endTime = Clock::now();
    double executionTime = std::chrono::duration<double, std::milli>(endTime - startTime).count();

    if (negativeCycle || dist[sIdx][dIdx] >= INF || nextHop[sIdx][dIdx] == -1) {
        return PathResult{
            INF,
            executionTime,
            V,
            edgesExplored,
            0,
            {},
            false
        };
    }

    // Path Reconstruction from nextHop matrix
    std::vector<NodeId> path;
    int curr = sIdx;
    path.push_back(indexToNode[curr]);

    while (curr != dIdx) {
        curr = nextHop[curr][dIdx];
        if (curr == -1 || path.size() > V + 1) {
            // Safety break for cycle or malformed path
            return PathResult{
                INF,
                executionTime,
                V,
                edgesExplored,
                0,
                {},
                false
            };
        }
        path.push_back(indexToNode[curr]);
    }

    std::vector<Coordinate> pathCoordinates;
    pathCoordinates.reserve(path.size());
    for (NodeId id : path) {
        pathCoordinates.push_back(graph.getNode(id).coordinate);
    }

    std::vector<Coordinate> exploredNodes;
    if (recordExploration) {
        exploredNodes.reserve(std::min<std::size_t>(V, 150));
        std::size_t step = std::max<std::size_t>(1, V / 150);
        for (std::size_t i = 0; i < V; i += step) {
            exploredNodes.push_back(graph.getNode(indexToNode[i]).coordinate);
        }
    }

    return PathResult{
        dist[sIdx][dIdx],
        executionTime,
        V,
        edgesExplored,
        path.size(),
        path,
        true,
        pathCoordinates,
        exploredNodes,
        {}
    };
}
