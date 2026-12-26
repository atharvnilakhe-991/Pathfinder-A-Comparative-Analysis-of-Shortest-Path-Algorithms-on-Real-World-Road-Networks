#include "AStar.h"

#include <algorithm>
#include <chrono>
#include <cmath>
#include <functional>
#include <limits>
#include <queue>
#include <unordered_map>
#include <vector>

namespace {

    constexpr double PI =
        3.14159265358979323846;

    constexpr double EARTH_RADIUS_KM =
        6371.0;


    double toRadians(
        double degrees
    ) {

        return degrees * PI / 180.0;
    }


    /*
        Haversine formula

        Calculates the approximate
        straight-line distance between
        two geographical coordinates.
    */

    double haversineDistance(
        const Coordinate& a,
        const Coordinate& b
    ) {

        double latitude1 =
            toRadians(a.latitude);

        double latitude2 =
            toRadians(b.latitude);


        double deltaLatitude =
            toRadians(
                b.latitude -
                a.latitude
            );


        double deltaLongitude =
            toRadians(
                b.longitude -
                a.longitude
            );


        double h =
            std::sin(deltaLatitude / 2.0) *
            std::sin(deltaLatitude / 2.0)
            +
            std::cos(latitude1) *
            std::cos(latitude2) *
            std::sin(deltaLongitude / 2.0) *
            std::sin(deltaLongitude / 2.0);


        double c =
            2.0 *
            std::atan2(
                std::sqrt(h),
                std::sqrt(1.0 - h)
            );


        return EARTH_RADIUS_KM * c;
    }
}


// =========================================
// HEURISTIC
// =========================================

double AStar::heuristic(
    const Graph& graph,
    int current,
    int destination
) {

    const Node& currentNode =
        graph.getNode(current);


    const Node& destinationNode =
        graph.getNode(destination);


    return haversineDistance(
        currentNode.coordinate,
        destinationNode.coordinate
    );
}


// =========================================
// A* SEARCH
// =========================================

PathResult AStar::findShortestPath(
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


    // Check nodes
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


    /*
        gScore[n]

        Actual cost from source
        to node n.
    */

    std::unordered_map<int, double> gScore;


    /*
        previous[n]

        Used for path reconstruction.
    */

    std::unordered_map<int, int> previous;


    /*
        visited

        Tracks processed nodes.
    */

    std::unordered_map<int, bool> visited;


    /*
        Priority Queue

        Stores:

        f(n) = g(n) + h(n)

        first  = f-score
        second = node ID
    */

    std::priority_queue<
        std::pair<double, int>,
        std::vector<std::pair<double, int>>,
        std::greater<std::pair<double, int>>
    > openSet;


    // =========================================
    // INITIALIZE SOURCE
    // =========================================

    gScore[source] = 0.0;


    double initialHeuristic =
        heuristic(
            graph,
            source,
            destination
        );


    openSet.push(
        {
            initialHeuristic,
            source
        }
    );


    std::size_t nodesExplored = 0;
    std::size_t edgesExplored = 0;


    // =========================================
    // MAIN A* LOOP
    // =========================================

    while (!openSet.empty()) {

        auto topPair = openSet.top();
        double currentFScore = topPair.first;
        int currentNode = topPair.second;
        openSet.pop();


        double currentGScore =
            INF;


        if (
            gScore.find(currentNode) !=
            gScore.end()
        ) {

            currentGScore =
                gScore[currentNode];
        }


        /*
            Ignore stale priority queue entries.
        */

        double expectedFScore =
            currentGScore +
            heuristic(
                graph,
                currentNode,
                destination
            );


        if (
            currentFScore >
            expectedFScore
        ) {

            continue;
        }


        // Already processed
        if (visited[currentNode]) {

            continue;
        }


        visited[currentNode] = true;

        nodesExplored++;


        // Destination reached
        if (currentNode == destination) {

            break;
        }


        // =====================================
        // EXPLORE NEIGHBORS
        // =====================================

        for (
            const Edge& edge :
            graph.getNeighbors(currentNode)
        ) {

            edgesExplored++;


            int neighbor =
                edge.destination;


            /*
                tentativeGScore

                Cost from source to neighbor
                through currentNode.
            */

            double tentativeGScore =
                currentGScore +
                edge.weight;


            double oldGScore =
                INF;


            if (
                gScore.find(neighbor) !=
                gScore.end()
            ) {

                oldGScore =
                    gScore[neighbor];
            }


            // Better route discovered
            if (
                tentativeGScore <
                oldGScore
            ) {

                previous[neighbor] =
                    currentNode;


                gScore[neighbor] =
                    tentativeGScore;


                double hScore =
                    heuristic(
                        graph,
                        neighbor,
                        destination
                    );


                double fScore =
                    tentativeGScore +
                    hScore;


                openSet.push(
                    {
                        fScore,
                        neighbor
                    }
                );
            }
        }
    }


    // =========================================
    // NO PATH
    // =========================================

    if (
        gScore.find(destination) ==
        gScore.end()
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
        gScore[destination],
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