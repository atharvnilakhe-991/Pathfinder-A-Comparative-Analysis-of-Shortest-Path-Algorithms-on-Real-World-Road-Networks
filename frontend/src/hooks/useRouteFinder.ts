import { useState, useCallback } from 'react';
import type { 
  Coordinate, 
  AlgorithmType, 
  RouteMode, 
  RouteResult, 
  AlgorithmComparison, 
  PresetLocation 
} from '../types/pathfinder';
import { api } from '../services/api';
import { MAP_PRESETS } from '../utils/mapPresets';

export function useRouteFinder() {
  const defaultPreset = MAP_PRESETS[0];

  const [source, setSource] = useState<Coordinate | null>(defaultPreset.source.coordinate);
  const [destination, setDestination] = useState<Coordinate | null>(defaultPreset.destination.coordinate);
  const [algorithm, setAlgorithm] = useState<AlgorithmType>('dijkstra');
  const [mode, setMode] = useState<RouteMode>('shortest_distance');
  
  const [result, setResult] = useState<RouteResult | AlgorithmComparison | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [selectionTarget, setSelectionTarget] = useState<'source' | 'destination'>('source');
  const [isVisualizationPlaying, setIsVisualizationPlaying] = useState<boolean>(false);
  const [showExploration, setShowExploration] = useState<boolean>(true);

  const applyPreset = useCallback((preset: PresetLocation) => {
    setSource(preset.source.coordinate);
    setDestination(preset.destination.coordinate);
    setResult(null);
    setError(null);
  }, []);

  const swapLocations = useCallback(() => {
    setSource(destination);
    setDestination(source);
    setResult(null);
  }, [source, destination]);

  const clearLocations = useCallback(() => {
    setSource(null);
    setDestination(null);
    setResult(null);
    setError(null);
  }, []);

  const handleSelectCoordinate = useCallback((coord: Coordinate, target: 'source' | 'destination') => {
    if (target === 'source') {
      setSource(coord);
      setSelectionTarget('destination'); // Advance to destination naturally
    } else {
      setDestination(coord);
      setSelectionTarget('source');
    }
    setError(null);
  }, []);

  const findRoute = useCallback(async () => {
    if (!source || !destination) {
      setError('Please designate both a Start Location (Source) and Destination (Target).');
      return;
    }

    setLoading(true);
    setError(null);
    setIsVisualizationPlaying(false);

    try {
      if (algorithm === 'compare') {
        const compRes = await api.compareAlgorithms({
          source,
          destination,
          mode,
        });
        setResult(compRes);
      } else {
        const routeRes = await api.computeRoute({
          source,
          destination,
          algorithm,
          mode,
        });
        setResult(routeRes);
      }
    } catch (err: any) {
      setError(
        err.message || 'Unable to calculate the route. Please check your locations and try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [source, destination, algorithm, mode]);

  const playVisualization = useCallback(() => {
    setIsVisualizationPlaying(false);
    setTimeout(() => {
      setIsVisualizationPlaying(true);
    }, 50);
  }, []);

  const toggleExploration = useCallback(() => {
    setShowExploration((prev) => !prev);
  }, []);

  return {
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
  };
}
