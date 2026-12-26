# Pathfinder Frontend

React 19 + TypeScript + Vite + Tailwind CSS dashboard for **Pathfinder: A Comparative Analysis of Shortest-Path Algorithms on Real-World Road Networks**.

## Overview

The frontend visualizes and compares 6 pathfinding algorithms:
1. Dijkstra's Algorithm
2. A* Search
3. Bellman-Ford
4. BFS (Breadth-First Search)
5. Bidirectional Search
6. Floyd-Warshall

## Pages

* **Dashboard (`/`)**: Architecture highlights, system pipeline, and overview metrics.
* **Route Finder (`/route-finder`)**: Interactive Leaflet map supporting point selection, drag-and-drop pins, pre-configured road scenarios, and single or multi-algorithm route computation.
* **Comparison Dashboard (`/comparison`)**: Six-algorithm empirical matrix, neutral performance summary, theoretical algorithm cards, and Recharts performance visualizations (Execution Time, Nodes Visited, Edges Relaxed, Path Distance, and Scalability).
* **About (`/about`)**: Comprehensive academic documentation covering graph theory, complexity bounds, and C++ engine architecture.

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```
