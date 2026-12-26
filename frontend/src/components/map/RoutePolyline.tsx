import React from 'react';
import { Polyline } from 'react-leaflet';
import type { Coordinate } from '../../types/pathfinder';

interface RoutePolylineProps {
  path: Coordinate[];
  color?: string;
  weight?: number;
  opacity?: number;
}

export const RoutePolyline: React.FC<RoutePolylineProps> = ({
  path,
  color = '#4f46e5', // Indigo-600
  weight = 5,
  opacity = 0.9,
}) => {
  if (!path || path.length < 2) return null;

  const positions: [number, number][] = path.map((c) => [c.latitude, c.longitude]);

  return (
    <>
      {/* Subtle outer casing for high visibility on any map background */}
      <Polyline
        positions={positions}
        pathOptions={{
          color: '#ffffff',
          weight: weight + 3,
          opacity: 0.8,
          lineCap: 'round',
          lineJoin: 'round',
        }}
      />
      {/* Main route polyline */}
      <Polyline
        positions={positions}
        pathOptions={{
          color: color,
          weight: weight,
          opacity: opacity,
          lineCap: 'round',
          lineJoin: 'round',
        }}
      />
    </>
  );
};
