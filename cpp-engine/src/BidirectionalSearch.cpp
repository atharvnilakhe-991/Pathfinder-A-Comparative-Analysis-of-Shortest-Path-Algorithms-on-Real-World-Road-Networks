#include "BidirectionalSearch.h"

#include <algorithm>
#include <chrono>
#include <cmath>
#include <functional>
#include <limits>
#include <queue>
#include <unordered_map>
#include <vector>

PathResult BidirectionalSearch::findShortestPath(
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

    using PQElement = std::pair<double, NodeId>;

    std::priority_queue<PQElement, std::vector<PQElement>, std::greater<PQElement>> pqF;
    std::priority_queue<PQElement, std::vector<PQElement>, std::greater<PQElement>> pqB;

    std::unordered_map<NodeId, double> distF;
    std::unordered_map<NodeId, double> distB;

    std::unordered_map<NodeId, NodeId> parentF;
    std::unordered_map<NodeId, NodeId> parentB;

    std::unordered_map<NodeId, bool> visitedF;
    std::unordered_map<NodeId, bool> visitedB;

    std::vector<Coordinate> exploredNodes;
    std::vector<Coordinate> frontierNodes;

    distF[source] = 0.0;
    pqF.push({0.0, source});

    distB[destination] = 0.0;
    pqB.push({0.0, destination});

    std::size_t nodesExplored = 0;
    std::size_t edgesExplored = 0;

    double bestDistance = INF;
    NodeId bestMeetingNode = -1;

    while (!pqF.empty() && !pqB.empty()) {
        // Termination condition: minimum keys in queues exceed current best distance
        if (pqF.top().first + pqB.top().first >= bestDistance) {
            break;
        }

        // Choose queue with smaller top key to balance expansion
        if (pqF.top().first <= pqB.top().first) {
            auto topPair = pqF.top();
            double d = topPair.first;
            NodeId u = topPair.second;
            pqF.pop();

            if (distF.find(u) != distF.end() && d > distF[u]) {
                continue;
            }
            if (visitedF[u]) {
                continue;
            }

            visitedF[u] = true;
            nodesExplored++;
            if (recordExploration && exploredNodes.size() < 150 && graph.hasNode(u)) {
                exploredNodes.push_back(graph.getNode(u).coordinate);
            }

            // Check if meeting point is found
            auto itB = distB.find(u);
            if (itB != distB.end()) {
                double total = d + itB->second;
                if (total < bestDistance) {
                    bestDistance = total;
                    bestMeetingNode = u;
                }
            }

            for (const Edge& edge : graph.getNeighbors(u)) {
                edgesExplored++;
                NodeId v = edge.destination;
                double newDist = d + edge.weight;

                auto itV = distF.find(v);
                double oldDist = (itV != distF.end()) ? itV->second : INF;

                if (newDist < oldDist) {
                    distF[v] = newDist;
                    parentF[v] = u;
                    pqF.push({newDist, v});

                    auto itB2 = distB.find(v);
                    if (itB2 != distB.end()) {
                        double total = newDist + itB2->second;
                        if (total < bestDistance) {
                            bestDistance = total;
                            bestMeetingNode = v;
                        }
                    }
                }
            }
        } else {
            auto topPair = pqB.top();
            double d = topPair.first;
            NodeId v = topPair.second;
            pqB.pop();

            if (distB.find(v) != distB.end() && d > distB[v]) {
                continue;
            }
            if (visitedB[v]) {
                continue;
            }

            visitedB[v] = true;
            nodesExplored++;
            if (recordExploration && exploredNodes.size() < 300 && graph.hasNode(v)) {
                exploredNodes.push_back(graph.getNode(v).coordinate);
            }

            // Check if meeting point is found
            auto itF = distF.find(v);
            if (itF != distF.end()) {
                double total = d + itF->second;
                if (total < bestDistance) {
                    bestDistance = total;
                    bestMeetingNode = v;
                }
            }

            // Reverse search uses reverse neighbors (incoming edges to v)
            for (const Edge& edge : graph.getReverseNeighbors(v)) {
                edgesExplored++;
                NodeId u = edge.destination; // in reverse graph, edge.destination is the predecessor
                double newDist = d + edge.weight;

                auto itU = distB.find(u);
                double oldDist = (itU != distB.end()) ? itU->second : INF;

                if (newDist < oldDist) {
                    distB[u] = newDist;
                    parentB[u] = v; // In backward search, predecessor from v is u
                    pqB.push({newDist, u});

                    auto itF2 = distF.find(u);
                    if (itF2 != distF.end()) {
                        double total = newDist + itF2->second;
                        if (total < bestDistance) {
                            bestDistance = total;
                            bestMeetingNode = u;
                        }
                    }
                }
            }
        }
    }

    auto endTime = Clock::now();
    double executionTime = std::chrono::duration<double, std::milli>(endTime - startTime).count();

    if (bestMeetingNode == -1 || std::isinf(bestDistance)) {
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

    // Path reconstruction:
    // 1. Backward from meeting node to source via parentF
    std::vector<NodeId> forwardPath;
    NodeId curr = bestMeetingNode;
    while (curr != source) {
        forwardPath.push_back(curr);
        auto it = parentF.find(curr);
        if (it == parentF.end()) break;
        curr = it->second;
    }
    forwardPath.push_back(source);
    std::reverse(forwardPath.begin(), forwardPath.end());

    // 2. Forward from meeting node to destination via parentB
    std::vector<NodeId> backwardPath;
    curr = bestMeetingNode;
    while (curr != destination) {
        auto it = parentB.find(curr);
        if (it == parentB.end()) break;
        curr = it->second;
        backwardPath.push_back(curr);
    }

    // Combine paths
    std::vector<NodeId> fullPath = std::move(forwardPath);
    fullPath.insert(fullPath.end(), backwardPath.begin(), backwardPath.end());

    std::vector<Coordinate> pathCoordinates;
    pathCoordinates.reserve(fullPath.size());
    for (NodeId id : fullPath) {
        pathCoordinates.push_back(graph.getNode(id).coordinate);
    }

    // Collect a sample of frontier nodes
    if (recordExploration) {
        auto copyF = pqF;
        std::size_t fCount = 0;
        while (!copyF.empty() && fCount < 20) {
            NodeId fn = copyF.top().second;
            copyF.pop();
            if (graph.hasNode(fn)) {
                frontierNodes.push_back(graph.getNode(fn).coordinate);
                fCount++;
            }
        }
        auto copyB = pqB;
        std::size_t bCount = 0;
        while (!copyB.empty() && bCount < 20) {
            NodeId fn = copyB.top().second;
            copyB.pop();
            if (graph.hasNode(fn)) {
                frontierNodes.push_back(graph.getNode(fn).coordinate);
                bCount++;
            }
        }
    }

    return PathResult{
        bestDistance,
        executionTime,
        nodesExplored,
        edgesExplored,
        fullPath.size(),
        fullPath,
        true,
        pathCoordinates,
        exploredNodes,
        frontierNodes
    };
}
