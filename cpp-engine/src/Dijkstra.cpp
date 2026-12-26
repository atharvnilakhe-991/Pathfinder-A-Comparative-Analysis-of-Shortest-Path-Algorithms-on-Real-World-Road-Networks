#include "Dijkstra.h"

#include <algorithm>
#include <chrono>
#include <functional>
#include <limits>
#include <queue>
#include <unordered_map>
#include <vector>

PathResult Dijkstra::findShortestPath(
    const Graph& graph,
    int source,
    int destination
) {

    using Clock =
        std::chrono::high_resolution_clock;

    auto startTime =
        Clock::now();


    const double INF =
        std::numeric_limits<double>::infinity();


    // Check source and destination
    if (
        !graph.hasNode(source) ||
        !graph.hasNode(destination)
    ) {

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


    // Distance from source
    // to every discovered node
    std::unordered_map<int, double> distance;


    // Previous node used for
    // reconstructing shortest path
    std::unordered_map<int, int> previous;


    // Nodes that have already been processed
    std::unordered_map<int, bool> visited;


    /*
        Priority Queue

        pair.first  = distance
        pair.second = node ID

        greater<> converts the default
        max-heap into a min-heap.
    */

    std::priority_queue<
        std::pair<double, int>,
        std::vector<std::pair<double, int>>,
        std::greater<std::pair<double, int>>
    > priorityQueue;


    // Source distance = 0
    distance[source] = 0.0;

    priorityQueue.push(
        {
            0.0,
            source
        }
    );


    std::size_t nodesExplored = 0;
    std::size_t edgesExplored = 0;


    // =========================================
    // MAIN DIJKSTRA LOOP
    // =========================================

    while (!priorityQueue.empty()) {

        // Get node with smallest distance
        auto topPair = priorityQueue.top();
        double currentDistance = topPair.first;
        int currentNode = topPair.second;
        priorityQueue.pop();


        // Ignore outdated queue entries
        if (
            distance.find(currentNode) !=
            distance.end()
            &&
            currentDistance >
            distance[currentNode]
        ) {

            continue;
        }


        // Skip already processed nodes
        if (visited[currentNode]) {

            continue;
        }


        visited[currentNode] = true;

        nodesExplored++;


        // Destination reached
        if (currentNode == destination) {

            break;
        }


        // Explore neighboring nodes
        for (
            const Edge& edge :
            graph.getNeighbors(currentNode)
        ) {

            edgesExplored++;


            int neighbor =
                edge.destination;


            double newDistance =
                currentDistance +
                edge.weight;


            double oldDistance = INF;


            if (
                distance.find(neighbor) !=
                distance.end()
            ) {

                oldDistance =
                    distance[neighbor];
            }


            // Relaxation
            if (
                newDistance <
                oldDistance
            ) {

                distance[neighbor] =
                    newDistance;


                previous[neighbor] =
                    currentNode;


                priorityQueue.push(
                    {
                        newDistance,
                        neighbor
                    }
                );
            }
        }
    }


    // =========================================
    // NO PATH FOUND
    // =========================================

    if (
        distance.find(destination) ==
        distance.end()
    ) {

        auto endTime =
            Clock::now();


        double executionTime =
            std::chrono::duration<
                double,
                std::milli
            >(
                endTime - startTime
            ).count();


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


    // =========================================
    // PATH RECONSTRUCTION
    // =========================================

    std::vector<NodeId> path;

    int current =
        destination;


    while (current != source) {

        path.push_back(current);

        current =
            previous[current];
    }


    path.push_back(source);


    // Reverse:
    // destination -> source
    //
    // becomes:
    // source -> destination
    std::reverse(
        path.begin(),
        path.end()
    );


    auto endTime =
        Clock::now();

    double executionTime =
        std::chrono::duration<
            double,
            std::milli
        >(
            endTime - startTime
        ).count();

    std::vector<Coordinate> pathCoordinates;
    pathCoordinates.reserve(path.size());
    for (NodeId id : path) {
        if (graph.hasNode(id)) {
            pathCoordinates.push_back(graph.getNode(id).coordinate);
        }
    }

    std::vector<Coordinate> exploredNodes;
    for (const auto& pair : visited) {
        if (pair.second && graph.hasNode(pair.first)) {
            exploredNodes.push_back(graph.getNode(pair.first).coordinate);
            if (exploredNodes.size() >= 150) break;
        }
    }

    return PathResult{
        distance[destination],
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