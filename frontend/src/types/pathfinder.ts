export interface Coordinate {
  latitude: floatNumber;
  longitude: floatNumber;
}

// Helper alias for clarity
export type floatNumber = number;

export type AlgorithmType =
  | 'dijkstra'
  | 'astar'
  | 'bellman_ford'
  | 'bfs'
  | 'bidirectional'
  | 'floyd_warshall'
  | 'compare';

export type RouteMode = 'shortest_distance' | 'fastest_route';

export interface RouteRequest {
  source: Coordinate;
  destination: Coordinate;
  algorithm: AlgorithmType;
  mode?: RouteMode;
}

export interface CompareRequest {
  source: Coordinate;
  destination: Coordinate;
  mode?: RouteMode;
}

export interface RouteResult {
  status: 'success' | 'error';
  algorithm: string;
  algorithmType?: string;
  optimizationTarget?: string;
  source?: Coordinate;
  destination?: Coordinate;
  sourceNode?: number;
  destinationNode?: number;
  sourceSnappedDistanceKm?: number;
  destinationSnappedDistanceKm?: number;
  distance: number; // in km
  executionTime: number; // in ms
  nodesExplored: number;
  edgesExplored: number;
  pathNodeCount: number;
  path: Coordinate[];
  exploredNodes?: Coordinate[];
  frontierNodes?: Coordinate[];
  detail?: string;
}

export interface AlgorithmMetrics {
  distance: number;
  executionTime: number;
  nodesExplored: number;
  edgesExplored: number;
  pathNodeCount: number;
  algorithmType?: string;
  optimizationTarget?: string;
  path?: Coordinate[];
  exploredNodes?: Coordinate[];
  frontierNodes?: Coordinate[];
}

export interface AlgorithmComparison {
  status: 'success' | 'error';
  source?: Coordinate;
  destination?: Coordinate;
  sourceNode?: number;
  destinationNode?: number;
  sourceSnappedDistanceKm?: number;
  destinationSnappedDistanceKm?: number;
  algorithms: Record<string, AlgorithmMetrics>;
  // Retained for backward compatibility
  dijkstra?: AlgorithmMetrics;
  astar?: AlgorithmMetrics;
  efficiencyGainPercent?: number;
}

export interface NetworkInfo {
  name: string;
  region: string;
  nodes: number;
  edges: number;
  totalNodes?: number;
  totalEdges?: number;
  source: string;
  dataSource?: string;
  isDirected?: boolean;
  supportedAlgorithms?: string[];
  floydWarshallMaxVertices?: number;
  bounds?: {
    min_lat: number;
    max_lat: number;
    min_lon: number;
    max_lon: number;
  };
  minLatitude?: number;
  maxLatitude?: number;
  minLongitude?: number;
  maxLongitude?: number;
  isMock?: boolean;
}

export interface PresetLocation {
  id: string;
  name: string;
  city: string;
  source: {
    name: string;
    coordinate: Coordinate;
  };
  destination: {
    name: string;
    coordinate: Coordinate;
  };
  description: string;
}

export interface ScalabilityDataPoint {
  graphSize: string;
  nodes: number;
  dijkstraTime: number;
  astarTime: number;
  bellmanFordTime?: number;
  bfsTime?: number;
  bidirectionalTime?: number;
  floydWarshallTime?: number;
}
