#pragma once

#include "Types.h"
#include "Graph.h"

#include <cmath>
#include <iomanip>
#include <map>
#include <sstream>
#include <string>
#include <vector>

class JsonHelper {
public:
    static std::string getAlgorithmCategory(const std::string& key) {
        if (key == "floyd_warshall") return "APSP";
        if (key == "bidirectional") return "Single-Pair";
        return "SSSP";
    }

    static std::string getOptimizationTarget(const std::string& key) {
        if (key == "bfs") return "minimum_hops";
        if (key == "floyd_warshall") return "all_pairs_weighted_distance";
        return "weighted_distance";
    }

    static std::string serializeRouteResult(
        const std::string& algorithm,
        const PathResult& result,
        const Coordinate* sourceCoord = nullptr,
        const Coordinate* destCoord = nullptr,
        NodeId sourceNode = -1,
        NodeId destNode = -1,
        double sourceSnappedDistKm = -1.0,
        double destSnappedDistKm = -1.0
    ) {
        std::ostringstream ss;
        ss << std::fixed << std::setprecision(6);

        std::string category = getAlgorithmCategory(algorithm);
        std::string target = getOptimizationTarget(algorithm);

        if (!result.pathFound) {
            ss << "{\n"
               << "  \"status\": \"error\",\n"
               << "  \"algorithm\": \"" << algorithm << "\",\n"
               << "  \"algorithmType\": \"" << category << "\",\n"
               << "  \"optimizationTarget\": \"" << target << "\",\n";
            if (sourceCoord) {
                ss << "  \"source\": {\"latitude\": " << sourceCoord->latitude << ", \"longitude\": " << sourceCoord->longitude << "},\n";
            }
            if (destCoord) {
                ss << "  \"destination\": {\"latitude\": " << destCoord->latitude << ", \"longitude\": " << destCoord->longitude << "},\n";
            }
            if (sourceNode != -1) ss << "  \"sourceNode\": " << sourceNode << ",\n";
            if (destNode != -1) ss << "  \"destinationNode\": " << destNode << ",\n";
            ss << "  \"distance\": 0.0,\n"
               << "  \"executionTime\": " << std::setprecision(4) << result.executionTime << ",\n"
               << "  \"nodesExplored\": " << result.nodesExplored << ",\n"
               << "  \"edgesExplored\": " << result.edgesExplored << ",\n"
               << "  \"pathNodeCount\": 0,\n"
               << "  \"path\": [],\n"
               << "  \"detail\": \"No path exists between source and destination on the road network.\"\n"
               << "}\n";
            return ss.str();
        }

        ss << "{\n"
           << "  \"status\": \"success\",\n"
           << "  \"algorithm\": \"" << algorithm << "\",\n"
           << "  \"algorithmType\": \"" << category << "\",\n"
           << "  \"optimizationTarget\": \"" << target << "\",\n";

        if (sourceCoord) {
            ss << "  \"source\": {\"latitude\": " << sourceCoord->latitude << ", \"longitude\": " << sourceCoord->longitude << "},\n";
        }
        if (destCoord) {
            ss << "  \"destination\": {\"latitude\": " << destCoord->latitude << ", \"longitude\": " << destCoord->longitude << "},\n";
        }
        if (sourceNode != -1) ss << "  \"sourceNode\": " << sourceNode << ",\n";
        if (destNode != -1) ss << "  \"destinationNode\": " << destNode << ",\n";
        if (sourceSnappedDistKm >= 0.0) ss << "  \"sourceSnappedDistanceKm\": " << std::setprecision(3) << sourceSnappedDistKm << ",\n";
        if (destSnappedDistKm >= 0.0) ss << "  \"destinationSnappedDistanceKm\": " << std::setprecision(3) << destSnappedDistKm << ",\n";

        ss << "  \"distance\": " << std::setprecision(4) << result.distance << ",\n"
           << "  \"executionTime\": " << std::setprecision(4) << result.executionTime << ",\n"
           << "  \"nodesExplored\": " << result.nodesExplored << ",\n"
           << "  \"edgesExplored\": " << result.edgesExplored << ",\n"
           << "  \"pathNodeCount\": " << result.pathNodeCount << ",\n";

        // Coordinates path
        ss << "  \"path\": [\n";
        for (std::size_t i = 0; i < result.pathCoordinates.size(); ++i) {
            ss << "    {\"latitude\": " << result.pathCoordinates[i].latitude
               << ", \"longitude\": " << result.pathCoordinates[i].longitude << "}";
            if (i + 1 < result.pathCoordinates.size()) ss << ",";
            ss << "\n";
        }
        ss << "  ],\n";

        // Explored nodes sample
        ss << "  \"exploredNodes\": [\n";
        for (std::size_t i = 0; i < result.exploredNodes.size(); ++i) {
            ss << "    {\"latitude\": " << result.exploredNodes[i].latitude
               << ", \"longitude\": " << result.exploredNodes[i].longitude << "}";
            if (i + 1 < result.exploredNodes.size()) ss << ",";
            ss << "\n";
        }
        ss << "  ],\n";

        // Frontier nodes sample
        ss << "  \"frontierNodes\": [\n";
        for (std::size_t i = 0; i < result.frontierNodes.size(); ++i) {
            ss << "    {\"latitude\": " << result.frontierNodes[i].latitude
               << ", \"longitude\": " << result.frontierNodes[i].longitude << "}";
            if (i + 1 < result.frontierNodes.size()) ss << ",";
            ss << "\n";
        }
        ss << "  ]\n";
        ss << "}\n";

        return ss.str();
    }

    static std::string serializeMetrics(
        const PathResult& result,
        const std::string& key = ""
    ) {
        std::ostringstream ss;
        ss << std::fixed << std::setprecision(6);
        std::string category = key.empty() ? "SSSP" : getAlgorithmCategory(key);
        std::string target = key.empty() ? "weighted_distance" : getOptimizationTarget(key);

        ss << "{\n"
           << "      \"distance\": " << std::setprecision(4) << (result.pathFound ? result.distance : 0.0) << ",\n"
           << "      \"executionTime\": " << std::setprecision(4) << result.executionTime << ",\n"
           << "      \"nodesExplored\": " << result.nodesExplored << ",\n"
           << "      \"edgesExplored\": " << result.edgesExplored << ",\n"
           << "      \"pathNodeCount\": " << result.pathNodeCount << ",\n"
           << "      \"algorithmType\": \"" << category << "\",\n"
           << "      \"optimizationTarget\": \"" << target << "\",\n";

        ss << "      \"path\": [\n";
        for (std::size_t i = 0; i < result.pathCoordinates.size(); ++i) {
            ss << "        {\"latitude\": " << result.pathCoordinates[i].latitude
               << ", \"longitude\": " << result.pathCoordinates[i].longitude << "}";
            if (i + 1 < result.pathCoordinates.size()) ss << ",";
            ss << "\n";
        }
        ss << "      ],\n";

        ss << "      \"exploredNodes\": [\n";
        for (std::size_t i = 0; i < result.exploredNodes.size(); ++i) {
            ss << "        {\"latitude\": " << result.exploredNodes[i].latitude
               << ", \"longitude\": " << result.exploredNodes[i].longitude << "}";
            if (i + 1 < result.exploredNodes.size()) ss << ",";
            ss << "\n";
        }
        ss << "      ],\n";

        ss << "      \"frontierNodes\": [\n";
        for (std::size_t i = 0; i < result.frontierNodes.size(); ++i) {
            ss << "        {\"latitude\": " << result.frontierNodes[i].latitude
               << ", \"longitude\": " << result.frontierNodes[i].longitude << "}";
            if (i + 1 < result.frontierNodes.size()) ss << ",";
            ss << "\n";
        }
        ss << "      ]\n";
        ss << "    }";
        return ss.str();
    }

    // Generic 6-algorithm comparison serialization with dynamic coordinates and mapped nodes
    static std::string serializeSixAlgorithmComparison(
        const std::map<std::string, PathResult>& algoResults,
        const Coordinate* sourceCoord = nullptr,
        const Coordinate* destCoord = nullptr,
        NodeId sourceNode = -1,
        NodeId destNode = -1,
        double sourceSnappedDistKm = -1.0,
        double destSnappedDistKm = -1.0
    ) {
        std::ostringstream ss;
        ss << "{\n";
        ss << "  \"status\": \"success\",\n";

        if (sourceCoord) {
            ss << "  \"source\": {\"latitude\": " << std::fixed << std::setprecision(6) << sourceCoord->latitude << ", \"longitude\": " << sourceCoord->longitude << "},\n";
        }
        if (destCoord) {
            ss << "  \"destination\": {\"latitude\": " << std::fixed << std::setprecision(6) << destCoord->latitude << ", \"longitude\": " << destCoord->longitude << "},\n";
        }
        if (sourceNode != -1) ss << "  \"sourceNode\": " << sourceNode << ",\n";
        if (destNode != -1) ss << "  \"destinationNode\": " << destNode << ",\n";
        if (sourceSnappedDistKm >= 0.0) ss << "  \"sourceSnappedDistanceKm\": " << std::fixed << std::setprecision(3) << sourceSnappedDistKm << ",\n";
        if (destSnappedDistKm >= 0.0) ss << "  \"destinationSnappedDistanceKm\": " << std::fixed << std::setprecision(3) << destSnappedDistKm << ",\n";

        ss << "  \"algorithms\": {\n";

        auto it = algoResults.begin();
        while (it != algoResults.end()) {
            ss << "    \"" << it->first << "\": " << serializeMetrics(it->second, it->first);
            ++it;
            if (it != algoResults.end()) {
                ss << ",";
            }
            ss << "\n";
        }
        ss << "  }";

        // Root-level backward compatibility fields for dijkstra and astar
        auto dIt = algoResults.find("dijkstra");
        auto aIt = algoResults.find("astar");
        if (dIt != algoResults.end()) {
            ss << ",\n  \"dijkstra\": " << serializeMetrics(dIt->second, "dijkstra");
        }
        if (aIt != algoResults.end()) {
            ss << ",\n  \"astar\": " << serializeMetrics(aIt->second, "astar");
        }

        double efficiencyGain = 0.0;
        if (dIt != algoResults.end() && aIt != algoResults.end() && dIt->second.nodesExplored > 0) {
            efficiencyGain = ((double)(dIt->second.nodesExplored - aIt->second.nodesExplored) / (double)dIt->second.nodesExplored) * 100.0;
            if (efficiencyGain < 0.0) efficiencyGain = 0.0;
        }
        ss << ",\n  \"efficiencyGainPercent\": " << std::fixed << std::setprecision(1) << efficiencyGain << "\n";
        ss << "}\n";

        return ss.str();
    }

    // Backward-compatible overload
    static std::string serializeAlgorithmComparison(
        const PathResult& dijkstra,
        const PathResult& astar
    ) {
        std::map<std::string, PathResult> m;
        m["dijkstra"] = dijkstra;
        m["astar"] = astar;
        return serializeSixAlgorithmComparison(m);
    }

    static std::string serializeNetworkInfo(
        const Graph& graph,
        const std::string& name,
        const std::string& region
    ) {
        double minLat = 90.0, maxLat = -90.0, minLon = 180.0, maxLon = -180.0;
        for (const auto& pair : graph.getAllNodes()) {
            const Node& node = pair.second;
            if (node.coordinate.latitude < minLat) minLat = node.coordinate.latitude;
            if (node.coordinate.latitude > maxLat) maxLat = node.coordinate.latitude;
            if (node.coordinate.longitude < minLon) minLon = node.coordinate.longitude;
            if (node.coordinate.longitude > maxLon) maxLon = node.coordinate.longitude;
        }

        std::ostringstream ss;
        ss << std::fixed << std::setprecision(4);
        ss << "{\n"
           << "  \"name\": \"" << name << "\",\n"
           << "  \"region\": \"" << region << "\",\n"
           << "  \"nodes\": " << graph.nodeCount() << ",\n"
           << "  \"edges\": " << graph.edgeCount() << ",\n"
           << "  \"totalNodes\": " << graph.nodeCount() << ",\n"
           << "  \"totalEdges\": " << graph.edgeCount() << ",\n"
           << "  \"source\": \"OpenStreetMap Road Network (C++ DSA Engine)\",\n"
           << "  \"dataSource\": \"OpenStreetMap\",\n"
           << "  \"isDirected\": true,\n"
           << "  \"supportedAlgorithms\": [\"dijkstra\", \"astar\", \"bellman_ford\", \"bfs\", \"bidirectional\", \"floyd_warshall\"],\n"
           << "  \"floydWarshallMaxVertices\": 400,\n"
           << "  \"minLatitude\": " << minLat << ",\n"
           << "  \"maxLatitude\": " << maxLat << ",\n"
           << "  \"minLongitude\": " << minLon << ",\n"
           << "  \"maxLongitude\": " << maxLon << ",\n"
           << "  \"bounds\": {\n"
           << "    \"min_lat\": " << minLat << ",\n"
           << "    \"max_lat\": " << maxLat << ",\n"
           << "    \"min_lon\": " << minLon << ",\n"
           << "    \"max_lon\": " << maxLon << "\n"
           << "  },\n"
           << "  \"isMock\": false\n"
           << "}\n";
        return ss.str();
    }

    // Lightweight parsing of double values from simple JSON
    static bool extractDouble(const std::string& json, const std::string& key, double& outVal) {
        std::string pattern = "\"" + key + "\"";
        std::size_t pos = json.find(pattern);
        if (pos == std::string::npos) return false;
        pos = json.find(':', pos);
        if (pos == std::string::npos) return false;
        pos++;
        while (pos < json.size() && (json[pos] == ' ' || json[pos] == '\t' || json[pos] == '\r' || json[pos] == '\n')) {
            pos++;
        }
        std::size_t endPos = pos;
        while (endPos < json.size() && (std::isdigit(json[endPos]) || json[endPos] == '.' || json[endPos] == '-' || json[endPos] == '+')) {
            endPos++;
        }
        if (endPos > pos) {
            try {
                outVal = std::stod(json.substr(pos, endPos - pos));
                return true;
            } catch (...) {
                return false;
            }
        }
        return false;
    }

    // Lightweight parsing of nested coordinates from simple JSON
    // e.g. "source": {"latitude": 18.5, "longitude": 73.8}
    static bool extractCoordinate(const std::string& json, const std::string& objectKey, Coordinate& outCoord) {
        std::size_t pos = json.find("\"" + objectKey + "\"");
        if (pos == std::string::npos) return false;
        std::size_t braceOpen = json.find('{', pos);
        if (braceOpen == std::string::npos) return false;
        std::size_t braceClose = json.find('}', braceOpen);
        if (braceClose == std::string::npos) return false;

        std::string sub = json.substr(braceOpen, braceClose - braceOpen + 1);
        double lat = 0.0, lon = 0.0;
        if (extractDouble(sub, "latitude", lat) && extractDouble(sub, "longitude", lon)) {
            outCoord.latitude = lat;
            outCoord.longitude = lon;
            return true;
        }
        return false;
    }

    // Lightweight parsing of string values from simple JSON
    static bool extractString(const std::string& json, const std::string& key, std::string& outVal) {
        std::string pattern = "\"" + key + "\"";
        std::size_t pos = json.find(pattern);
        if (pos == std::string::npos) return false;
        pos = json.find(':', pos);
        if (pos == std::string::npos) return false;
        pos = json.find('"', pos);
        if (pos == std::string::npos) return false;
        pos++;
        std::size_t endPos = json.find('"', pos);
        if (endPos == std::string::npos) return false;
        outVal = json.substr(pos, endPos - pos);
        return true;
    }
};
