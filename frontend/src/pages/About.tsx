import React from 'react';
import { 
  BookOpen, 
  Layers, 
  Compass, 
  Terminal,
  Network
} from 'lucide-react';
import { ALGORITHM_INFO, ALGORITHM_KEYS, CATEGORY_BADGES } from '../utils/algorithmInfo';

export const About: React.FC = () => {
  const dsaConcepts = [
    {
      title: 'Graphs & Road Topologies',
      desc: 'Modeling road networks as directed graphs G = (V, E), where vertices V represent street intersections and directed edges E represent navigable road segments.',
    },
    {
      title: 'Weighted Graphs',
      desc: 'Edge weights w(u, v) represent physical road segment lengths calculated from geographic coordinates (Haversine formula). Weights are non-negative for road networks, satisfying algorithm prerequisites.',
    },
    {
      title: 'Forward & Reverse Adjacency Lists',
      desc: 'Space-efficient O(V + E) graph representation maintaining both outgoing and incoming edges per vertex to support single-pair bidirectional searches without undirected assumptions.',
    },
    {
      title: 'Min-Heap Priority Queue',
      desc: 'Binary min-heap providing O(log V) vertex extraction and distance relaxation updates, driving Dijkstra, A*, and Bidirectional search.',
    },
    {
      title: "Dijkstra's Algorithm",
      desc: 'Uniform-cost search exploring vertices in order of known distance g(n) from the source. Guarantees global optimality on non-negative weighted graphs.',
    },
    {
      title: 'A* Search & Admissible Heuristics',
      desc: 'Informed search evaluating vertices using f(n) = g(n) + h(n), where h(n) is an admissible Haversine great-circle distance lower bound.',
    },
    {
      title: 'Bellman-Ford Dynamic Programming',
      desc: 'Repeated edge relaxation over V - 1 iterations. Supports negative edge weights and reliably identifies reachable negative cycles.',
    },
    {
      title: 'BFS Hop-Count Optimization',
      desc: 'Level-order queue-based traversal finding the path with minimum number of road intersections (hops) rather than physical distance.',
    },
    {
      title: 'Bidirectional Dijkstra Search',
      desc: 'Two simultaneous wavefronts advancing from source and destination until meeting, significantly reducing the search space.',
    },
    {
      title: 'Floyd-Warshall All-Pairs Dynamic Programming',
      desc: 'Computes shortest paths between all pairs of vertices via an O(V³) recurrence with next-hop path reconstruction.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">
            DSA Course Project
          </span>
          <span className="text-xs text-slate-400">•</span>
          <span className="text-xs text-slate-500 font-medium">Academic Documentation</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          About Pathfinder
        </h1>
        <p className="text-base text-slate-600 mt-2">
          A Comparative Analysis of 6 Shortest-Path Algorithms on Real-World Road Networks
        </p>
      </div>

      {/* Objective Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm uppercase tracking-wider">
          <Compass className="w-4 h-4" />
          Project Objective
        </div>
        <blockquote className="text-base font-medium text-slate-800 border-l-4 border-indigo-600 pl-4 py-1 italic bg-slate-50/60 rounded-r-lg">
          "To experimentally compare 6 fundamental shortest-path algorithms across SSSP, APSP, and
          Single-Pair paradigms on real-world road networks using measurable performance metrics."
        </blockquote>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-2">
          Real-world road networks exhibit strong spatial structure and directional constraints.
          Pathfinder demonstrates how heuristic guidance (A*), dual-front expansion (Bidirectional),
          relaxation tolerances (Bellman-Ford), unweighted hop traversal (BFS), and dynamic programming
          matrices (Floyd-Warshall) compare against baseline uniform search (Dijkstra).
        </p>
      </div>

      {/* Six Algorithms Overview Grid */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            Six Algorithmic Paradigms
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ALGORITHM_KEYS.map((key) => {
            const info = ALGORITHM_INFO[key];
            const badge = CATEGORY_BADGES[info.category];

            return (
              <div
                key={key}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: info.color }}
                      />
                      {info.label}
                    </h3>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mb-2">
                    {info.description}
                  </p>
                </div>
                <div className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100 space-y-1">
                  <div><strong>Complexity:</strong> {info.timeComplexity}</div>
                  <div><strong>Target:</strong> {info.optimization}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Core DSA Concepts Grid */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            Core Data Structures & Algorithms Concepts
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dsaConcepts.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-1.5"
            >
              <div className="font-semibold text-slate-900 text-xs sm:text-sm flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                {item.title}
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Geographic Data Source */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
          <Layers className="w-4 h-4 text-indigo-600" />
          Road Network Data Source: OpenStreetMap (OSM)
        </div>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Road networks are extracted from OpenStreetMap geographic datasets. OSM ways tagged as
          motorway, trunk, primary, secondary, and residential roads are mapped to directed graph
          vertices and edges, with physical road distances calculated from WGS84 geographic
          coordinates.
        </p>
      </div>

      {/* Native C++ Engine Integration Architecture */}
      <div className="bg-slate-900 text-slate-100 rounded-xl p-6 sm:p-8 space-y-4 shadow-xs">
        <div className="flex items-center gap-2 text-indigo-300 font-semibold text-xs uppercase tracking-wider">
          <Terminal className="w-4 h-4" />
          Full-Stack C++17 DSA Engine Architecture
        </div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          Active Native C++ Pathfinding Engine
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          The application is powered by an independent, high-performance C++17 engine. The React
          frontend communicates via REST JSON with the FastAPI backend, which invokes the compiled
          C++ binary via standard process execution and receives high-precision metrics.
        </p>

        <div className="bg-slate-950/80 p-4 rounded-lg font-mono text-xs text-slate-300 overflow-x-auto space-y-1 border border-slate-800">
          <div className="text-slate-500">// End-to-End Execution Pipeline</div>
          <div>React Frontend  &lt;--- JSON / REST ---&gt;  FastAPI Backend</div>
          <div>                                             |</div>
          <div>                                     CppPathfindingService</div>
          <div>                                             | (subprocess CLI / stdin JSON)</div>
          <div>                                      [ pathfinder.exe ]</div>
          <div>                                             |</div>
          <div>                      Graph (Adjacency List + Reverse Adjacency)</div>
          <div>                      ├── Dijkstra (Min-Heap Priority Queue)</div>
          <div>                      ├── A* Search (Haversine Heuristic)</div>
          <div>                      ├── Bellman-Ford (Edge Relaxation + Cycle Check)</div>
          <div>                      ├── BFS (Level-Order Queue)</div>
          <div>                      ├── Bidirectional Search (Dual-Frontier Dijkstra)</div>
          <div>                      └── Floyd-Warshall (All-Pairs Dynamic Programming)</div>
        </div>
      </div>
    </div>
  );
};
