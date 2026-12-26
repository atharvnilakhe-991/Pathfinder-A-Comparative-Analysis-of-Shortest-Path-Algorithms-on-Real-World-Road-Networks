import React from 'react';
import type { 
  Coordinate, 
  AlgorithmType, 
  RouteMode 
} from '../../types/pathfinder';
import { 
  ArrowUpDown, 
  Crosshair, 
  Zap 
} from 'lucide-react';

interface RouteControlsProps {
  source: Coordinate | null;
  destination: Coordinate | null;
  algorithm: AlgorithmType;
  mode: RouteMode;
  loading: boolean;
  selectionTarget: 'source' | 'destination';
  onUpdateSource: (coord: Coordinate | null) => void;
  onUpdateDestination: (coord: Coordinate | null) => void;
  onChangeAlgorithm: (algo: AlgorithmType) => void;
  onChangeMode: (mode: RouteMode) => void;
  onSetSelectionTarget: (target: 'source' | 'destination') => void;
  onSubmit: () => void;
  onSwap: () => void;
  onClear: () => void;
}

export const RouteControls: React.FC<RouteControlsProps> = ({
  source,
  destination,
  algorithm,
  mode,
  loading,
  selectionTarget,
  onUpdateSource,
  onUpdateDestination,
  onChangeAlgorithm,
  onChangeMode,
  onSetSelectionTarget,
  onSubmit,
  onSwap,
  onClear,
}) => {
  const canSubmit = source !== null && destination !== null && !loading;

  // Local string inputs for smooth, unconstrained typing of arbitrary coordinates
  const [srcLat, setSrcLat] = React.useState<string>(source ? String(source.latitude) : '');
  const [srcLon, setSrcLon] = React.useState<string>(source ? String(source.longitude) : '');
  const [dstLat, setDstLat] = React.useState<string>(destination ? String(destination.latitude) : '');
  const [dstLon, setDstLon] = React.useState<string>(destination ? String(destination.longitude) : '');

  // Synchronize when external source changes (e.g. from map click or preset)
  React.useEffect(() => {
    setSrcLat(source ? String(source.latitude) : '');
    setSrcLon(source ? String(source.longitude) : '');
  }, [source]);

  React.useEffect(() => {
    setDstLat(destination ? String(destination.latitude) : '');
    setDstLon(destination ? String(destination.longitude) : '');
  }, [destination]);

  const handleSrcLatChange = (val: string) => {
    setSrcLat(val);
    const parsedLat = parseFloat(val);
    const parsedLon = parseFloat(srcLon);
    if (!isNaN(parsedLat) && !isNaN(parsedLon)) {
      onUpdateSource({ latitude: parsedLat, longitude: parsedLon });
    } else if (val === '' && srcLon === '') {
      onUpdateSource(null);
    }
  };

  const handleSrcLonChange = (val: string) => {
    setSrcLon(val);
    const parsedLat = parseFloat(srcLat);
    const parsedLon = parseFloat(val);
    if (!isNaN(parsedLat) && !isNaN(parsedLon)) {
      onUpdateSource({ latitude: parsedLat, longitude: parsedLon });
    } else if (val === '' && srcLat === '') {
      onUpdateSource(null);
    }
  };

  const handleDstLatChange = (val: string) => {
    setDstLat(val);
    const parsedLat = parseFloat(val);
    const parsedLon = parseFloat(dstLon);
    if (!isNaN(parsedLat) && !isNaN(parsedLon)) {
      onUpdateDestination({ latitude: parsedLat, longitude: parsedLon });
    } else if (val === '' && dstLon === '') {
      onUpdateDestination(null);
    }
  };

  const handleDstLonChange = (val: string) => {
    setDstLon(val);
    const parsedLat = parseFloat(dstLat);
    const parsedLon = parseFloat(val);
    if (!isNaN(parsedLat) && !isNaN(parsedLon)) {
      onUpdateDestination({ latitude: parsedLat, longitude: parsedLon });
    } else if (val === '' && dstLat === '') {
      onUpdateDestination(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Coverage area information note */}
      <div className="p-2.5 rounded-lg bg-indigo-50/70 border border-indigo-100 text-[11px] text-indigo-900 leading-relaxed">
        <span className="font-semibold text-indigo-950">Active OSM Coverage: </span>
        Pune Metropolitan Area (Lat ~18.52° to 18.63°, Lon ~73.71° to 73.86°). Enter any coordinates within coverage or tap the map to snap to road intersections.
      </div>

      {/* Location Coordinates Section */}
      <div className="space-y-3">
        {/* Source Input Card */}
        <div 
          className={`p-3 rounded-lg border transition-all ${
            selectionTarget === 'source' 
              ? 'border-emerald-500 bg-emerald-50/20 ring-1 ring-emerald-500/20' 
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              Start Location (Source)
            </span>
            <div className="flex items-center gap-1.5">
              {source && (
                <button
                  type="button"
                  onClick={() => {
                    setSrcLat('');
                    setSrcLon('');
                    onUpdateSource(null);
                  }}
                  className="text-[10px] text-slate-400 hover:text-rose-600 px-1.5 py-0.5"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => onSetSelectionTarget('source')}
                className={`text-[11px] font-medium px-2 py-0.5 rounded transition-colors flex items-center gap-1 ${
                  selectionTarget === 'source'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <Crosshair className="w-3 h-3" />
                {selectionTarget === 'source' ? 'Picking on Map...' : 'Click to Set'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-slate-500 font-medium">Latitude (-90 to 90)</label>
              <input
                type="number"
                step="any"
                placeholder="Enter latitude"
                value={srcLat}
                onChange={(e) => handleSrcLatChange(e.target.value)}
                className="w-full text-xs font-mono px-2.5 py-1.5 rounded border border-slate-200 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-500 font-medium">Longitude (-180 to 180)</label>
              <input
                type="number"
                step="any"
                placeholder="Enter longitude"
                value={srcLon}
                onChange={(e) => handleSrcLonChange(e.target.value)}
                className="w-full text-xs font-mono px-2.5 py-1.5 rounded border border-slate-200 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
              />
            </div>
          </div>
        </div>

        {/* Swap Button */}
        <div className="flex justify-center -my-1">
          <button
            type="button"
            onClick={onSwap}
            title="Swap Start and Destination"
            className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors border border-slate-200 shadow-2xs"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Destination Input Card */}
        <div 
          className={`p-3 rounded-lg border transition-all ${
            selectionTarget === 'destination' 
              ? 'border-rose-500 bg-rose-50/20 ring-1 ring-rose-500/20' 
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              Destination (Target)
            </span>
            <div className="flex items-center gap-1.5">
              {destination && (
                <button
                  type="button"
                  onClick={() => {
                    setDstLat('');
                    setDstLon('');
                    onUpdateDestination(null);
                  }}
                  className="text-[10px] text-slate-400 hover:text-rose-600 px-1.5 py-0.5"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => onSetSelectionTarget('destination')}
                className={`text-[11px] font-medium px-2 py-0.5 rounded transition-colors flex items-center gap-1 ${
                  selectionTarget === 'destination'
                    ? 'bg-rose-100 text-rose-800'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <Crosshair className="w-3 h-3" />
                {selectionTarget === 'destination' ? 'Picking on Map...' : 'Click to Set'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-slate-500 font-medium">Latitude (-90 to 90)</label>
              <input
                type="number"
                step="any"
                placeholder="Enter latitude"
                value={dstLat}
                onChange={(e) => handleDstLatChange(e.target.value)}
                className="w-full text-xs font-mono px-2.5 py-1.5 rounded border border-slate-200 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-500 font-medium">Longitude (-180 to 180)</label>
              <input
                type="number"
                step="any"
                placeholder="Enter longitude"
                value={dstLon}
                onChange={(e) => handleDstLonChange(e.target.value)}
                className="w-full text-xs font-mono px-2.5 py-1.5 rounded border border-slate-200 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Algorithm Selection */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider block">
          Algorithm Selection (6 Algorithms Available)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {(
            [
              { id: 'dijkstra', label: 'Dijkstra', desc: 'Weighted shortest path', badge: 'SSSP' },
              { id: 'astar', label: 'A* Search', desc: 'Heuristic-guided shortest path', badge: 'SSSP' },
              { id: 'bellman_ford', label: 'Bellman-Ford', desc: 'Supports negative edges', badge: 'SSSP' },
              { id: 'bfs', label: 'BFS', desc: 'Minimum-hop path', badge: 'SSSP' },
              { id: 'bidirectional', label: 'Bidirectional Search', desc: 'Searches from both ends', badge: 'Single-Pair' },
              { id: 'floyd_warshall', label: 'Floyd-Warshall', desc: 'All-pairs shortest paths', badge: 'APSP' },
              { id: 'compare', label: 'Compare All', desc: 'Benchmark all 6 algorithms', badge: 'Matrix' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeAlgorithm(item.id)}
              className={`p-2.5 rounded-lg border text-left transition-all ${
                algorithm === item.id
                  ? 'border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              } ${item.id === 'compare' ? 'col-span-2 sm:col-span-3 bg-slate-50/70 border-dashed' : ''}`}
            >
              <div className="flex items-center justify-between gap-1">
                <div className="text-xs font-semibold text-slate-800">{item.label}</div>
                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">
                  {item.badge}
                </span>
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5 truncate">{item.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Route Mode */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center justify-between">
          <span>Route Mode</span>
          <span className="text-[10px] text-slate-400 font-normal">Extensible for C++</span>
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onChangeMode('shortest_distance')}
            className={`flex-1 py-1.5 px-3 rounded-lg border text-xs font-medium transition-colors ${
              mode === 'shortest_distance'
                ? 'bg-slate-800 text-white border-slate-800'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Shortest Distance
          </button>
          <button
            type="button"
            disabled
            className="flex-1 py-1.5 px-3 rounded-lg border text-xs font-medium bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed"
            title="Fastest Route will be enabled when traffic graph weights are loaded in the C++ engine."
          >
            Fastest Route (Phase 2)
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          disabled={!canSubmit}
          onClick={onSubmit}
          className={`flex-1 py-2.5 px-4 rounded-xl font-medium text-xs sm:text-sm shadow-xs flex items-center justify-center gap-2 transition-all ${
            canSubmit
              ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
          }`}
        >
          <Zap className="w-4 h-4" />
          {loading ? 'Executing Route Calculation...' : algorithm === 'compare' ? 'Benchmark All 6 Algorithms' : 'Find Shortest Path'}
        </button>

        <button
          type="button"
          onClick={onClear}
          className="py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-medium transition-colors"
        >
          Reset
        </button>
      </div>
    </div>
  );
};
