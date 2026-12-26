import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { AlgorithmComparison } from '../types/pathfinder';
import { MAP_PRESETS } from '../utils/mapPresets';
import { ComparisonTable } from '../components/comparison/ComparisonTable';
import { EfficiencySummary } from '../components/comparison/EfficiencySummary';
import { AlgorithmOverview } from '../components/comparison/AlgorithmOverview';
import { ExecutionTimeChart } from '../components/charts/ExecutionTimeChart';
import { NodesExploredChart } from '../components/charts/NodesExploredChart';
import { EdgesExploredChart } from '../components/charts/EdgesExploredChart';
import { PathDistanceChart } from '../components/charts/PathDistanceChart';
import { ScalabilityLineChart } from '../components/charts/ScalabilityLineChart';
import { Card } from '../components/common/Card';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { BarChart3, TrendingUp, RefreshCw } from 'lucide-react';

export const Comparison: React.FC = () => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(MAP_PRESETS[0].id);
  const activePreset = MAP_PRESETS.find((p) => p.id === selectedPresetId) || MAP_PRESETS[0];

  const [sourceLat, setSourceLat] = useState<string>(String(activePreset.source.coordinate.latitude));
  const [sourceLon, setSourceLon] = useState<string>(String(activePreset.source.coordinate.longitude));
  const [destLat, setDestLat] = useState<string>(String(activePreset.destination.coordinate.latitude));
  const [destLon, setDestLon] = useState<string>(String(activePreset.destination.coordinate.longitude));

  const [comparison, setComparison] = useState<AlgorithmComparison | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const runComparison = async (sLat: number, sLon: number, dLat: number, dLon: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.compareAlgorithms({
        source: { latitude: sLat, longitude: sLon },
        destination: { latitude: dLat, longitude: dLon },
      });
      setComparison(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch comparison metrics.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    const p = MAP_PRESETS.find((x) => x.id === presetId);
    if (p) {
      const sLat = p.source.coordinate.latitude;
      const sLon = p.source.coordinate.longitude;
      const dLat = p.destination.coordinate.latitude;
      const dLon = p.destination.coordinate.longitude;
      setSourceLat(String(sLat));
      setSourceLon(String(sLon));
      setDestLat(String(dLat));
      setDestLon(String(dLon));
      runComparison(sLat, sLon, dLat, dLon);
    }
  };

  const handleManualRun = (e: React.FormEvent) => {
    e.preventDefault();
    const sLat = parseFloat(sourceLat);
    const sLon = parseFloat(sourceLon);
    const dLat = parseFloat(destLat);
    const dLon = parseFloat(destLon);

    if (isNaN(sLat) || isNaN(sLon) || isNaN(dLat) || isNaN(dLon)) {
      setError('Please enter valid numeric latitude and longitude for both source and destination.');
      return;
    }

    runComparison(sLat, sLon, dLat, dLon);
  };

  useEffect(() => {
    runComparison(
      activePreset.source.coordinate.latitude,
      activePreset.source.coordinate.longitude,
      activePreset.destination.coordinate.latitude,
      activePreset.destination.coordinate.longitude
    );
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                Six-Algorithm Comparative Analysis Dashboard
              </h1>
              <span className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded font-mono font-medium">
                6 Algorithms Benchmarked
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Multi-paradigm empirical evaluation of Dijkstra, A*, Bellman-Ford, BFS, Bidirectional Search, and Floyd-Warshall on OpenStreetMap road networks.
            </p>
          </div>

          {/* Test Scenario Quick Picker */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 shrink-0">Demo Scenarios:</span>
            <select
              value={selectedPresetId}
              onChange={(e) => handleApplyPreset(e.target.value)}
              className="text-xs font-medium px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 shadow-2xs focus:ring-1 focus:ring-indigo-500"
            >
              {MAP_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.city})
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                const sLat = parseFloat(sourceLat);
                const sLon = parseFloat(sourceLon);
                const dLat = parseFloat(destLat);
                const dLon = parseFloat(destLon);
                if (!isNaN(sLat) && !isNaN(sLon) && !isNaN(dLat) && !isNaN(dLon)) {
                  runComparison(sLat, sLon, dLat, dLon);
                }
              }}
              disabled={loading}
              title="Re-run 6-algorithm comparison"
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 shadow-2xs transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Dynamic Coordinate Controls Form */}
      <form onSubmit={handleManualRun} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 w-full">
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">
                Source Latitude
              </label>
              <input
                type="number"
                step="any"
                value={sourceLat}
                onChange={(e) => setSourceLat(e.target.value)}
                placeholder="e.g. 18.5204"
                className="w-full text-xs font-mono px-2.5 py-1.5 rounded border border-slate-200 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">
                Source Longitude
              </label>
              <input
                type="number"
                step="any"
                value={sourceLon}
                onChange={(e) => setSourceLon(e.target.value)}
                placeholder="e.g. 73.8567"
                className="w-full text-xs font-mono px-2.5 py-1.5 rounded border border-slate-200 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">
                Destination Latitude
              </label>
              <input
                type="number"
                step="any"
                value={destLat}
                onChange={(e) => setDestLat(e.target.value)}
                placeholder="e.g. 18.6298"
                className="w-full text-xs font-mono px-2.5 py-1.5 rounded border border-slate-200 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">
                Destination Longitude
              </label>
              <input
                type="number"
                step="any"
                value={destLon}
                onChange={(e) => setDestLon(e.target.value)}
                placeholder="e.g. 73.7997"
                className="w-full text-xs font-mono px-2.5 py-1.5 rounded border border-slate-200 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full lg:w-auto px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs whitespace-nowrap shadow-xs transition-colors shrink-0"
          >
            {loading ? 'Evaluating...' : 'Benchmark All 6 Algorithms'}
          </button>
        </div>

        {/* Active Route Metadata banner */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span>
              <strong className="text-slate-700">Source: </strong> {sourceLat}, {sourceLon}
              {comparison?.sourceNode && (
                <span className="text-emerald-700 font-mono font-medium ml-1">
                  (Snapped: Node #{comparison.sourceNode})
                </span>
              )}
            </span>
            <span>•</span>
            <span>
              <strong className="text-slate-700">Destination: </strong> {destLat}, {destLon}
              {comparison?.destinationNode && (
                <span className="text-rose-700 font-mono font-medium ml-1">
                  (Snapped: Node #{comparison.destinationNode})
                </span>
              )}
            </span>
          </div>
          <span className="text-[10px] text-slate-400">
            Arbitrary coordinates within supported OSM road coverage are dynamically mapped
          </span>
        </div>
      </form>

      {error && (
        <ErrorAlert
          message={error}
          onRetry={() => {
            const sLat = parseFloat(sourceLat);
            const sLon = parseFloat(sourceLon);
            const dLat = parseFloat(destLat);
            const dLon = parseFloat(destLon);
            if (!isNaN(sLat) && !isNaN(sLon) && !isNaN(dLat) && !isNaN(dLon)) {
              runComparison(sLat, sLon, dLat, dLon);
            }
          }}
        />
      )}

      {loading && !comparison ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12">
          <LoadingSpinner message="Benchmarking all 6 algorithms on native C++ road network engine..." size="lg" />
        </div>
      ) : (
        comparison && (
          <div className="space-y-8">
            {/* Efficiency Highlight Cards */}
            <EfficiencySummary comparison={comparison} />

            {/* Algorithm Theoretical Overview (6 Cards) */}
            <AlgorithmOverview />

            {/* Multi-Algorithm Comparison Table */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-indigo-600" />
                  Comparative Metric Matrix (All 6 Algorithms)
                </h2>
                <span className="text-xs text-slate-400">
                  Route: {activePreset.source.name} → {activePreset.destination.name}
                </span>
              </div>
              <ComparisonTable comparison={comparison} />
            </div>

            {/* Performance Charts (Section 8) */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-600" />
                  Empirical Visualizations
                </h2>
                <span className="text-xs text-slate-400">Light Academic Theme</span>
              </div>

              {/* 2x2 Grid of Bar Charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. Execution Time Bar Chart */}
                <Card
                  title="Execution Time (ms)"
                  subtitle="Lower is better. Demonstrates runtime scaling across algorithmic paradigms."
                >
                  <ExecutionTimeChart comparison={comparison} />
                </Card>

                {/* 2. Nodes Explored Bar Chart */}
                <Card
                  title="Nodes Explored (Expanded / Visited Vertices)"
                  subtitle="Lower is better. Highlights search space pruning efficiency."
                >
                  <NodesExploredChart comparison={comparison} />
                </Card>

                {/* 3. Edges Explored Bar Chart */}
                <Card
                  title="Edges Relaxed (Neighbor Evaluations)"
                  subtitle="Lower is better. Measures graph edge evaluations and priority queue operations."
                >
                  <EdgesExploredChart comparison={comparison} />
                </Card>

                {/* 4. Path Distance Comparison Chart */}
                <Card
                  title="Shortest Path Distance (km)"
                  subtitle="Optimality proof: Weighted algorithms produce equal shortest distance; BFS reflects hop path."
                >
                  <PathDistanceChart comparison={comparison} />
                </Card>
              </div>

              {/* 5. Graph Size vs Execution Time Scalability Line Chart */}
              <Card
                title="Graph Size (V) vs Execution Time Scaling"
                subtitle="Theoretical asymptotic scaling: Uniform Dijkstra vs Heuristic A* vs Dual-Front Bidirectional vs Bellman-Ford."
              >
                <ScalabilityLineChart />
              </Card>
            </div>
          </div>
        )
      )}
    </div>
  );
};
