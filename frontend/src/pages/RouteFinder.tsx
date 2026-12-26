import React from 'react';
import { useRouteFinder } from '../hooks/useRouteFinder';
import { RouteControls } from '../components/route/RouteControls';
import { PresetSelector } from '../components/route/PresetSelector';
import { ResultsPanel } from '../components/route/ResultsPanel';
import { MapView } from '../components/map/MapView';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Info } from 'lucide-react';
import type { RouteResult, AlgorithmComparison } from '../types/pathfinder';

export const RouteFinder: React.FC = () => {
  const {
    source,
    destination,
    algorithm,
    mode,
    result,
    loading,
    error,
    selectionTarget,
    isVisualizationPlaying,
    showExploration,
    setSource,
    setDestination,
    setAlgorithm,
    setMode,
    setSelectionTarget,
    applyPreset,
    swapLocations,
    clearLocations,
    handleSelectCoordinate,
    findRoute,
    playVisualization,
    toggleExploration,
    setIsVisualizationPlaying,
  } = useRouteFinder();

  // Extract path and exploration nodes depending on single or compare result
  let activePath = undefined;
  let exploredNodes = undefined;
  let frontierNodes = undefined;

  if (result) {
    if ('path' in result && Array.isArray((result as RouteResult).path)) {
      activePath = (result as RouteResult).path;
      exploredNodes = (result as RouteResult).exploredNodes;
      frontierNodes = (result as RouteResult).frontierNodes;
    } else if ('algorithms' in result && result.algorithms) {
      const comp = result as AlgorithmComparison;
      // Show path from primary algorithm in benchmark
      const primaryKey = comp.algorithms['astar']
        ? 'astar'
        : (comp.algorithms['dijkstra']
        ? 'dijkstra'
        : Object.keys(comp.algorithms)[0]);
      if (primaryKey && comp.algorithms[primaryKey]) {
        activePath = comp.algorithms[primaryKey].path;
        exploredNodes = comp.algorithms[primaryKey].exploredNodes;
        frontierNodes = comp.algorithms[primaryKey].frontierNodes;
      }
    } else if ('dijkstra' in result) {
      const comp = result as AlgorithmComparison;
      activePath = comp.astar?.path || comp.dijkstra?.path;
      exploredNodes = comp.astar?.exploredNodes;
      frontierNodes = comp.astar?.frontierNodes;
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Route Finder</h1>
              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                Real-World Road Network
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Compare and visualize six shortest-path algorithms on a real-world road network.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 bg-white border border-slate-200 px-2.5 py-1 rounded-md shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Click map to set points
            </span>
          </div>
        </div>
      </div>

      {/* Error notification if any */}
      {error && <ErrorAlert message={error} onRetry={findRoute} />}

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Route Controls & Presets (5 cols on lg) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Controls Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <RouteControls
              source={source}
              destination={destination}
              algorithm={algorithm}
              mode={mode}
              loading={loading}
              selectionTarget={selectionTarget}
              onUpdateSource={setSource}
              onUpdateDestination={setDestination}
              onChangeAlgorithm={setAlgorithm}
              onChangeMode={setMode}
              onSetSelectionTarget={setSelectionTarget}
              onSubmit={findRoute}
              onSwap={swapLocations}
              onClear={clearLocations}
            />
          </div>

          {/* Preset Scenarios Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <PresetSelector
              onSelectPreset={applyPreset}
              currentSource={source}
              currentDestination={destination}
            />
          </div>

          {/* Quick Tip Card */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 text-xs text-slate-500 space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-slate-700">
              <Info className="w-3.5 h-3.5 text-indigo-600" />
              <span>Interactive Map Tip</span>
            </div>
            <p className="leading-relaxed">
              You can drag either pin directly on the map to fine-tune your route endpoints. Click
              "Find Shortest Path" to rerun algorithm execution.
            </p>
          </div>
        </div>

        {/* Right Column: Map & Results Panel (7 cols on lg) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Interactive Leaflet Map */}
          <div className="relative">
            <MapView
              source={source}
              destination={destination}
              path={activePath}
              exploredNodes={exploredNodes}
              frontierNodes={frontierNodes}
              onSelectCoordinate={handleSelectCoordinate}
              selectionTarget={selectionTarget}
              isVisualizationPlaying={isVisualizationPlaying}
              onVisualizationComplete={() => setIsVisualizationPlaying(false)}
              showExploration={showExploration}
              className="h-[480px] w-full"
            />

            {/* Overlay loader when computing */}
            {loading && (
              <div className="absolute inset-0 bg-white/70 backdrop-blur-2xs z-30 rounded-xl flex items-center justify-center">
                <LoadingSpinner message="Executing shortest path search on road network..." size="lg" />
              </div>
            )}
          </div>

          {/* Results Panel */}
          {result && (
            <ResultsPanel
              result={result}
              onPlayVisualization={playVisualization}
              isVisualizationPlaying={isVisualizationPlaying}
              showExploration={showExploration}
              onToggleExploration={toggleExploration}
            />
          )}
        </div>
      </div>
    </div>
  );
};
