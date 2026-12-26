import React from 'react';
import type { AlgorithmComparison, AlgorithmMetrics } from '../../types/pathfinder';
import { ALGORITHM_INFO, ALGORITHM_KEYS, CATEGORY_BADGES } from '../../utils/algorithmInfo';
import { formatNumber, formatDistance, formatTime } from '../../utils/formatters';
import { CheckCircle2, XCircle, Info } from 'lucide-react';

interface ComparisonTableProps {
  comparison: AlgorithmComparison;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({ comparison }) => {
  const getAlgoMetrics = (key: string): AlgorithmMetrics | undefined => {
    if (comparison.algorithms && comparison.algorithms[key]) {
      return comparison.algorithms[key];
    }
    if (key === 'dijkstra') return comparison.dijkstra;
    if (key === 'astar') return comparison.astar;
    return undefined;
  };

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
          <thead className="bg-slate-50 text-slate-700 font-semibold">
            <tr>
              <th scope="col" className="py-3.5 pl-4 pr-3 sm:pl-6">
                Algorithm
              </th>
              <th scope="col" className="px-3 py-3.5">
                Category
              </th>
              <th scope="col" className="px-3 py-3.5">
                Target Objective
              </th>
              <th scope="col" className="px-3 py-3.5 text-right">
                Distance (km)
              </th>
              <th scope="col" className="px-3 py-3.5 text-right">
                Exec Time (ms)
              </th>
              <th scope="col" className="px-3 py-3.5 text-right">
                Nodes Visited
              </th>
              <th scope="col" className="px-3 py-3.5 text-right">
                Edges Relaxed
              </th>
              <th scope="col" className="px-3 py-3.5 text-right">
                Path Nodes
              </th>
              <th scope="col" className="py-3.5 pl-3 pr-4 sm:pr-6 text-center">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {ALGORITHM_KEYS.map((key) => {
              const info = ALGORITHM_INFO[key];
              const metrics = getAlgoMetrics(key);
              const badge = CATEGORY_BADGES[info.category];
              const isFound = metrics ? metrics.distance > 0 || metrics.pathNodeCount > 0 : false;
              const isBfs = key === 'bfs';

              return (
                <tr key={key} className="hover:bg-slate-50/80 transition-colors">
                  {/* Algorithm Name with color dot */}
                  <td className="py-3 pl-4 pr-3 sm:pl-6 font-semibold text-slate-800">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: info.color }}
                      />
                      <span>{info.label}</span>
                    </div>
                  </td>

                  {/* Category Badge */}
                  <td className="px-3 py-3">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </td>

                  {/* Optimization Target */}
                  <td className="px-3 py-3 text-xs text-slate-600">
                    <span className="font-mono text-[11px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">
                      {info.optimization}
                    </span>
                  </td>

                  {/* Distance */}
                  <td className="px-3 py-3 text-right font-mono font-medium text-slate-800">
                    {metrics ? (
                      <div className="flex flex-col items-end">
                        <span>{formatDistance(metrics.distance)}</span>
                        {isBfs && (
                          <span className="text-[10px] text-sky-600 font-normal">
                            (hop-path distance)
                          </span>
                        )}
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>

                  {/* Execution Time */}
                  <td className="px-3 py-3 text-right font-mono font-medium text-slate-700">
                    {metrics ? formatTime(metrics.executionTime) : '—'}
                  </td>

                  {/* Nodes Explored */}
                  <td className="px-3 py-3 text-right font-mono text-slate-700">
                    {metrics ? formatNumber(metrics.nodesExplored) : '—'}
                  </td>

                  {/* Edges Relaxed */}
                  <td className="px-3 py-3 text-right font-mono text-slate-700">
                    {metrics ? formatNumber(metrics.edgesExplored) : '—'}
                  </td>

                  {/* Path Nodes */}
                  <td className="px-3 py-3 text-right font-mono text-slate-700">
                    {metrics ? metrics.pathNodeCount : '—'}
                  </td>

                  {/* Status */}
                  <td className="py-3 pl-3 pr-4 sm:pr-6 text-center">
                    {isFound ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Optimal
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                        <XCircle className="w-3 h-3" />
                        No Path
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Academic Footnotes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-500 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
          <span>
            <strong className="text-slate-700">BFS Objective Notice:</strong> BFS minimizes hop
            count (number of edges), not weighted physical distance. Distance represents the sum of
            edge weights along the BFS hop path.
          </span>
        </div>
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
          <span>
            <strong className="text-slate-700">Floyd-Warshall APSP Notice:</strong> Floyd-Warshall
            computes all-pairs shortest paths via dynamic programming (O(V³)). The single-pair
            distance is extracted from the all-pairs matrix.
          </span>
        </div>
      </div>
    </div>
  );
};
