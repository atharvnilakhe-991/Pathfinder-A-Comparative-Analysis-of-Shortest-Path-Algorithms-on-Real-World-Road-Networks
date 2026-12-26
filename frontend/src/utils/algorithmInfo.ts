export interface AlgorithmDetails {
  key: string;
  label: string;
  category: 'SSSP' | 'Single-Pair' | 'APSP';
  categoryTitle: string;
  description: string;
  optimization: string;
  dataStructure: string;
  timeComplexity: string;
  spaceComplexity: string;
  color: string;
  badgeBg: string;
  badgeText: string;
  specialProperty: string;
  warning?: string;
}

export const ALGORITHM_INFO: Record<string, AlgorithmDetails> = {
  dijkstra: {
    key: 'dijkstra',
    label: "Dijkstra's Algorithm",
    category: 'SSSP',
    categoryTitle: 'Single-Source Shortest Path',
    description: 'Uniform-cost search traversing vertices in order of current shortest distance from source.',
    optimization: 'Weighted distance (km)',
    dataStructure: 'Min-Heap Priority Queue',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    color: '#64748b', // Slate
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-700',
    specialProperty: 'Guarantees global optimality on graphs with non-negative edge weights.',
  },
  astar: {
    key: 'astar',
    label: 'A* Search',
    category: 'SSSP',
    categoryTitle: 'Single-Source Shortest Path',
    description: 'Heuristic-guided search combining true accumulated distance g(n) with Haversine distance h(n).',
    optimization: 'Weighted distance (km)',
    dataStructure: 'Indexed Min-Heap + Heuristic',
    timeComplexity: 'O(E) best, O((V + E) log V) worst',
    spaceComplexity: 'O(V)',
    color: '#4f46e5', // Indigo
    badgeBg: 'bg-indigo-100',
    badgeText: 'text-indigo-800',
    specialProperty: 'Optimal & complete when heuristic h(n) is admissible (never overestimates).',
  },
  bellman_ford: {
    key: 'bellman_ford',
    label: 'Bellman-Ford',
    category: 'SSSP',
    categoryTitle: 'Single-Source Shortest Path',
    description: 'Dynamic programming shortest-path algorithm executing repeated edge relaxations.',
    optimization: 'Weighted distance (km)',
    dataStructure: 'Edge Array / Adjacency List',
    timeComplexity: 'O(V · E)',
    spaceComplexity: 'O(V)',
    color: '#ea580c', // Orange
    badgeBg: 'bg-orange-100',
    badgeText: 'text-orange-800',
    specialProperty: 'Supports negative edge weights and accurately identifies reachable negative cycles.',
  },
  bfs: {
    key: 'bfs',
    label: 'BFS (Breadth-First Search)',
    category: 'SSSP',
    categoryTitle: 'Single-Source Shortest Path',
    description: 'Level-order graph exploration traversing vertices by hop distance (unweighted edge count).',
    optimization: 'Minimum hops (edge count)',
    dataStructure: 'FIFO Queue',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    color: '#0284c7', // Sky
    badgeBg: 'bg-sky-100',
    badgeText: 'text-sky-800',
    specialProperty: 'Minimizes number of road intersections / hops; physical distance shown is along the hop path.',
    warning: 'BFS minimizes hop count, not weighted distance. On road networks, fewer hops may have longer physical distance.',
  },
  bidirectional: {
    key: 'bidirectional',
    label: 'Bidirectional Search',
    category: 'Single-Pair',
    categoryTitle: 'Single-Pair Shortest Path',
    description: 'Simultaneous two-ended search expanding forward from source and backward from destination.',
    optimization: 'Weighted distance (km)',
    dataStructure: 'Dual Min-Heaps + Reverse Adjacency',
    timeComplexity: 'O(b^(d/2)) — ~2x search area reduction',
    spaceComplexity: 'O(V)',
    color: '#059669', // Emerald
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-800',
    specialProperty: 'Drastically reduces expanded search space by meeting in the middle.',
  },
  floyd_warshall: {
    key: 'floyd_warshall',
    label: 'Floyd-Warshall',
    category: 'APSP',
    categoryTitle: 'All-Pairs Shortest Path',
    description: 'Dynamic programming matrix algorithm computing shortest paths between every pair of vertices.',
    optimization: 'All-pairs weighted distance (km)',
    dataStructure: '2D Distance & Next-Hop Matrices',
    timeComplexity: 'O(V³)',
    spaceComplexity: 'O(V²)',
    color: '#9333ea', // Purple
    badgeBg: 'bg-purple-100',
    badgeText: 'text-purple-800',
    specialProperty: 'Solves all-pairs shortest paths simultaneously; requested pair route reconstructed from next-hop matrix.',
    warning: 'Floyd-Warshall is O(V³) in time and O(V²) in memory. It is bounded to subgraphs/testbeds (<= 400 vertices).',
  },
};

export const ALGORITHM_KEYS = [
  'dijkstra',
  'astar',
  'bellman_ford',
  'bfs',
  'bidirectional',
  'floyd_warshall',
] as const;

export const CATEGORY_BADGES: Record<string, { label: string; className: string }> = {
  SSSP: {
    label: 'SSSP',
    className: 'bg-blue-50 text-blue-700 border border-blue-200',
  },
  'Single-Pair': {
    label: 'Single-Pair',
    className: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  },
  APSP: {
    label: 'APSP',
    className: 'bg-purple-50 text-purple-700 border border-purple-200',
  },
};
