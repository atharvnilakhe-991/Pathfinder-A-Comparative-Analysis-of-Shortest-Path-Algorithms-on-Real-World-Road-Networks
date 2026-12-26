import React from 'react';
import type { 
  RouteResult, 
  AlgorithmComparison 
} from '../../types/pathfinder';
import { ALGORITHM_INFO, ALGORITHM_KEYS, CATEGORY_BADGES } from '../../utils/algorithmInfo';
import { 
  formatNumber, 
  formatDistance, 
  formatTime 
} from '../../utils/formatters';
import { 
  CheckCircle2, 
  Clock, 
  GitCommit, 
  Route as RouteIcon, 
  Layers, 
  Play, 
  Eye, 
  EyeOff,
  AlertCircle,
  Network,
  MapPin
} from 'lucide-react';
import { Badge } from '../common/Badge';

interface ResultsPanelProps {
  result: RouteResult | AlgorithmComparison | null;
  onPlayVisualization?: () => void;
  isVisualizationPlaying?: boolean;
  showExploration?: boolean;
  onToggleExploration?: () => void;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({
  result,
  onPlayVisualization,
  isVisualizationPlaying = false,
  showExploration = true,
  onToggleExploration,
}) => {
  if (!result) return null;

  const isComparison = 'algorithms' in result || ('dijkstra' in result && 'astar' in result);

  if (isComparison) {
    const comp = result as AlgorithmComparison;
    const algoMap = comp.algorithms || {};
    // Extract available algorithms in standard order
    const availableKeys = ALGORITHM_KEYS.filter(
      (k) => algoMap[k] || (k === 'dijkstra' && comp.dijkstra) || (k === 'astar' && comp.astar)
    );

    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 text-sm tracking-tight">
                6-Algorithm Benchmark Results
              </h3>
              <Badge variant="primary" size="sm">
                Comparative Multi-Algorithm Matrix
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Empirical execution of pathfinding algorithms on identical road topology
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Completed
          </span>
        </div>

        {/* Dynamic Road Intersection Snapping Info */}
        {(comp.sourceNode !== undefined || comp.destinationNode !== undefined) && (
          <div className="p-3 bg-slate-50/80 border border-slate-200 rounded-lg text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-slate-700">
              <MapPin className="w-3.5 h-3.5 text-indigo-600" />
              <span>Dynamic Road Network Snapping</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-600">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
                <span>Source: <strong>Intersection #{comp.sourceNode}</strong></span>
                {comp.sourceSnappedDistanceKm !== undefined && (
                  <span className="text-slate-400">({comp.sourceSnappedDistanceKm.toFixed(3)} km away)</span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0"></span>
                <span>Destination: <strong>Intersection #{comp.destinationNode}</strong></span>
                {comp.destinationSnappedDistanceKm !== undefined && (
                  <span className="text-slate-400">({comp.destinationSnappedDistanceKm.toFixed(3)} km away)</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Multi-algorithm metric cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {availableKeys.map((key) => {
            const info = ALGORITHM_INFO[key];
            const m = algoMap[key] || (key === 'dijkstra' ? comp.dijkstra : comp.astar);
            if (!m) return null;
            const badge = CATEGORY_BADGES[info.category];
            const isBfs = key === 'bfs';

            return (
              <div
                key={key}
                className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2 hover:bg-slate-50 transition-colors"
              >
                <div className="font-semibold text-slate-800 border-b border-slate-200/80 pb-1.5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: info.color }}
                    />
                    <span>{info.label}</span>
                  </div>
                  <span
                    className={`text-[9px] font-semibold px-1.5 py-0.2 rounded-full ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                </div>

                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Distance:</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {formatDistance(m.distance)}
                      {isBfs && <span className="text-[10px] text-sky-600 font-normal"> (hops)</span>}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Exec Time:</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {formatTime(m.executionTime)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Nodes Explored:</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {formatNumber(m.nodesExplored)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Edges Relaxed:</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {formatNumber(m.edgesExplored)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Path Nodes:</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {m.pathNodeCount}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Academic Notes callout */}
        <div className="p-3 rounded-lg bg-sky-50/70 border border-sky-100 text-xs text-sky-900 flex items-start gap-2">
          <Network className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p>
              <strong>Academic Note:</strong> All weighted algorithms (Dijkstra, A*, Bellman-Ford,
              Bidirectional, Floyd-Warshall) achieve the identical optimal physical shortest distance.
            </p>
            <p className="text-[11px] text-sky-800">
              BFS optimizes the minimum number of intersections (hop count), hence its physical distance
              reflects the road length of that specific hop-optimal path.
            </p>
          </div>
        </div>

        {/* Exploration controls */}
        <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
          {onPlayVisualization && (
            <button
              type="button"
              onClick={onPlayVisualization}
              disabled={isVisualizationPlaying}
              className="flex-1 py-1.5 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
            >
              <Play className="w-3.5 h-3.5 text-indigo-600" />
              {isVisualizationPlaying ? 'Playing Exploration...' : 'Replay Search Animation'}
            </button>
          )}

          {onToggleExploration && (
            <button
              type="button"
              onClick={onToggleExploration}
              className="py-1.5 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              {showExploration ? <EyeOff className="w-3.5 h-3.5 text-slate-500" /> : <Eye className="w-3.5 h-3.5 text-slate-500" />}
              {showExploration ? 'Hide Nodes' : 'Show Nodes'}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Single Route Result
  const single = result as RouteResult;
  const algoKey = single.algorithm.toLowerCase();
  const info = ALGORITHM_INFO[algoKey] || {
    label: single.algorithm,
    category: (single.algorithmType as any) || 'SSSP',
    color: '#4f46e5',
    optimization: single.optimizationTarget || 'Weighted distance',
  };
  const badge = CATEGORY_BADGES[info.category] || CATEGORY_BADGES['SSSP'];
  const isBfs = algoKey === 'bfs';
  const isFloyd = algoKey === 'floyd_warshall';

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 text-sm tracking-tight">Route Results</h3>
            <Badge variant="primary" size="sm">
              {info.label}
            </Badge>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${badge.className}`}>
              {badge.label}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Target Objective: <span className="font-medium text-slate-700">{info.optimization}</span>
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Completed
        </span>
      </div>

      {/* Dynamic Road Intersection Snapping Info */}
      {(single.sourceNode !== undefined || single.destinationNode !== undefined) && (
        <div className="p-3 bg-slate-50/80 border border-slate-200 rounded-lg text-xs space-y-1.5">
          <div className="flex items-center gap-1.5 font-semibold text-slate-700">
            <MapPin className="w-3.5 h-3.5 text-indigo-600" />
            <span>Dynamic Road Network Snapping</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-600">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
              <span>Source: <strong>Intersection #{single.sourceNode}</strong></span>
              {single.sourceSnappedDistanceKm !== undefined && (
                <span className="text-slate-400">({single.sourceSnappedDistanceKm.toFixed(3)} km away)</span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0"></span>
              <span>Destination: <strong>Intersection #{single.destinationNode}</strong></span>
              {single.destinationSnappedDistanceKm !== undefined && (
                <span className="text-slate-400">({single.destinationSnappedDistanceKm.toFixed(3)} km away)</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Special BFS Warning Banner */}
      {isBfs && (
        <div className="p-3 bg-sky-50 border border-sky-200 rounded-lg text-xs text-sky-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold">BFS Optimization Notice:</strong> BFS minimizes the
            number of edges (hops), not weighted road distance. The distance shown below ({formatDistance(single.distance)})
            is the physical road distance of the resulting minimum-hop path.
          </div>
        </div>
      )}

      {/* Special Floyd-Warshall Warning Banner */}
      {isFloyd && (
        <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg text-xs text-purple-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold">Floyd-Warshall APSP Notice:</strong> Floyd-Warshall computes
            all-pairs shortest paths via dynamic programming (O(V³)). The single-pair path shown was reconstructed
            from the all-pairs next-hop matrix.
          </div>
        </div>
      )}

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="p-3 rounded-lg border border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-1.5 text-slate-500 text-[11px] mb-1">
            <RouteIcon className="w-3.5 h-3.5 text-indigo-500" />
            <span>Path Distance</span>
          </div>
          <div className="text-base sm:text-lg font-bold font-mono text-slate-900">
            {formatDistance(single.distance)}
          </div>
          <span className="text-[10px] text-slate-400">
            {isBfs ? 'Physical distance of hop path' : 'Shortest weighted distance'}
          </span>
        </div>

        <div className="p-3 rounded-lg border border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-1.5 text-slate-500 text-[11px] mb-1">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>Execution Time</span>
          </div>
          <div className="text-base sm:text-lg font-bold font-mono text-slate-900">
            {formatTime(single.executionTime)}
          </div>
          <span className="text-[10px] text-slate-400">Native C++ runtime</span>
        </div>

        <div className="p-3 rounded-lg border border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-1.5 text-slate-500 text-[11px] mb-1">
            <Layers className="w-3.5 h-3.5 text-sky-500" />
            <span>Nodes Explored</span>
          </div>
          <div className="text-base sm:text-lg font-bold font-mono text-slate-900">
            {formatNumber(single.nodesExplored)}
          </div>
          <span className="text-[10px] text-slate-400">Vertices expanded / visited</span>
        </div>

        <div className="p-3 rounded-lg border border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-1.5 text-slate-500 text-[11px] mb-1">
            <GitCommit className="w-3.5 h-3.5 text-violet-500" />
            <span>Edges Explored</span>
          </div>
          <div className="text-base sm:text-lg font-bold font-mono text-slate-900">
            {formatNumber(single.edgesExplored)}
          </div>
          <span className="text-[10px] text-slate-400">Edges relaxed / evaluated</span>
        </div>

        <div className="p-3 rounded-lg border border-slate-100 bg-slate-50/70 col-span-2 sm:col-span-2">
          <div className="flex items-center gap-1.5 text-slate-500 text-[11px] mb-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>Path Reconstructed</span>
          </div>
          <div className="text-base sm:text-lg font-bold font-mono text-slate-900">
            {formatNumber(single.pathNodeCount)} nodes ({single.pathNodeCount > 1 ? single.pathNodeCount - 1 : 0} road segments)
          </div>
          <span className="text-[10px] text-slate-400">Continuous GPS sequence</span>
        </div>
      </div>

      {/* Exploration controls */}
      <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
        {onPlayVisualization && (
          <button
            type="button"
            onClick={onPlayVisualization}
            disabled={isVisualizationPlaying}
            className="flex-1 py-1.5 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <Play className="w-3.5 h-3.5 text-indigo-600" />
            {isVisualizationPlaying ? 'Animating Search...' : 'Play Search Animation'}
          </button>
        )}

        {onToggleExploration && (
          <button
            type="button"
            onClick={onToggleExploration}
            className="py-1.5 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            {showExploration ? <EyeOff className="w-3.5 h-3.5 text-slate-500" /> : <Eye className="w-3.5 h-3.5 text-slate-500" />}
            {showExploration ? 'Hide Search Dots' : 'Show Search Dots'}
          </button>
        )}
      </div>
    </div>
  );
};
