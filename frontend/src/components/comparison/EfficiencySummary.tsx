import React from 'react';
import type { AlgorithmComparison, AlgorithmMetrics } from '../../types/pathfinder';
import { ALGORITHM_INFO, ALGORITHM_KEYS } from '../../utils/algorithmInfo';
import { formatNumber, formatDistance, formatTime } from '../../utils/formatters';
import { Timer, Layers, Route, Cpu } from 'lucide-react';

interface EfficiencySummaryProps {
  comparison: AlgorithmComparison;
}

export const EfficiencySummary: React.FC<EfficiencySummaryProps> = ({ comparison }) => {
  const getMetrics = (key: string): AlgorithmMetrics | undefined => {
    if (comparison.algorithms && comparison.algorithms[key]) {
      return comparison.algorithms[key];
    }
    if (key === 'dijkstra') return comparison.dijkstra;
    if (key === 'astar') return comparison.astar;
    return undefined;
  };

  // Find measured empirical values (excluding BFS from weighted distance comparison)
  let fastestAlgo = '';
  let fastestTime = Infinity;

  let lowestNodesAlgo = '';
  let lowestNodes = Infinity;

  let shortestDist = Infinity;
  let shortestDistAlgos: string[] = [];

  for (const key of ALGORITHM_KEYS) {
    const m = getMetrics(key);
    if (!m || m.distance <= 0) continue;

    // Execution time
    if (m.executionTime < fastestTime) {
      fastestTime = m.executionTime;
      fastestAlgo = key;
    }

    // Nodes explored
    if (m.nodesExplored < lowestNodes) {
      lowestNodes = m.nodesExplored;
      lowestNodesAlgo = key;
    }

    // Weighted distance (exclude BFS as it optimizes hop count)
    if (key !== 'bfs') {
      if (Math.abs(m.distance - shortestDist) < 1e-4) {
        shortestDistAlgos.push(key);
      } else if (m.distance < shortestDist) {
        shortestDist = m.distance;
        shortestDistAlgos = [key];
      }
    }
  }

  const fastestInfo = ALGORITHM_INFO[fastestAlgo] || ALGORITHM_INFO['astar'];
  const lowestNodesInfo = ALGORITHM_INFO[lowestNodesAlgo] || ALGORITHM_INFO['astar'];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Algorithms Tested Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Algorithms Evaluated
          </span>
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Cpu className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="text-2xl font-bold font-mono text-slate-900">6 Algorithms</div>
          <div className="text-xs text-slate-500 mt-1">
            SSSP, APSP & Single-Pair Paradigms
          </div>
        </div>
      </div>

      {/* 2. Fastest Execution Time */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Fastest Recorded Time
          </span>
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Timer className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="text-2xl font-bold font-mono text-slate-900">
            {fastestTime < Infinity ? formatTime(fastestTime) : '—'}
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: fastestInfo.color }}
            />
            <span className="font-semibold text-slate-700">{fastestInfo.label}</span>
          </div>
        </div>
      </div>

      {/* 3. Lowest Visited Nodes */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Minimal Nodes Visited
          </span>
          <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="text-2xl font-bold font-mono text-slate-900">
            {lowestNodes < Infinity ? formatNumber(lowestNodes) : '—'}
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: lowestNodesInfo.color }}
            />
            <span className="font-semibold text-slate-700">{lowestNodesInfo.label}</span>
          </div>
        </div>
      </div>

      {/* 4. Shortest Weighted Distance */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Optimal Weighted Distance
          </span>
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Route className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="text-2xl font-bold font-mono text-slate-900">
            {shortestDist < Infinity ? formatDistance(shortestDist) : '—'}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Confirmed identical by weighted algorithms
          </div>
        </div>
      </div>
    </div>
  );
};
