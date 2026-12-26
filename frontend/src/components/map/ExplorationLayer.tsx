import React, { useEffect, useState } from 'react';
import { CircleMarker } from 'react-leaflet';
import type { Coordinate } from '../../types/pathfinder';

interface ExplorationLayerProps {
  exploredNodes?: Coordinate[];
  frontierNodes?: Coordinate[];
  isPlaying?: boolean;
  onAnimationComplete?: () => void;
  showAllImmediately?: boolean;
}

export const ExplorationLayer: React.FC<ExplorationLayerProps> = ({
  exploredNodes = [],
  frontierNodes = [],
  isPlaying = false,
  onAnimationComplete,
  showAllImmediately = false,
}) => {
  const [visibleCount, setVisibleCount] = useState<number>(showAllImmediately ? exploredNodes.length : 0);

  useEffect(() => {
    if (showAllImmediately) {
      setVisibleCount(exploredNodes.length);
      return;
    }

    if (!isPlaying) return;

    if (exploredNodes.length === 0) return;

    const interval = setInterval(() => {
      setVisibleCount((prev) => {
        const next = prev + Math.max(1, Math.floor(exploredNodes.length / 25));
        if (next >= exploredNodes.length) {
          clearInterval(interval);
          if (onAnimationComplete) onAnimationComplete();
          return exploredNodes.length;
        }
        return next;
      });
    }, 40);

    return () => clearInterval(interval);
  }, [isPlaying, showAllImmediately, exploredNodes.length, onAnimationComplete]);

  // Reset or adjust when exploredNodes array changes
  useEffect(() => {
    if (showAllImmediately) {
      setVisibleCount(exploredNodes.length);
    } else {
      setVisibleCount(isPlaying ? 0 : exploredNodes.length);
    }
  }, [exploredNodes, showAllImmediately]);

  const currentlyRenderedExplored = exploredNodes.slice(0, visibleCount);

  return (
    <>
      {/* Explored / Visited nodes */}
      {currentlyRenderedExplored.map((node, idx) => (
        <CircleMarker
          key={`explored-${idx}`}
          center={[node.latitude, node.longitude]}
          radius={3.5}
          pathOptions={{
            color: '#6366f1',
            fillColor: '#818cf8',
            fillOpacity: 0.45,
            weight: 1,
            opacity: 0.7,
          }}
        />
      ))}

      {/* Frontier / Priority Queue Open Set */}
      {frontierNodes.map((node, idx) => (
        <CircleMarker
          key={`frontier-${idx}`}
          center={[node.latitude, node.longitude]}
          radius={4.5}
          pathOptions={{
            color: '#f59e0b',
            fillColor: '#fbbf24',
            fillOpacity: 0.75,
            weight: 1.5,
            opacity: 0.9,
          }}
        />
      ))}
    </>
  );
};
