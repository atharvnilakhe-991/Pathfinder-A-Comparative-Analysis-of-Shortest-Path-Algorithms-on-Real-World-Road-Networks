import React, { useEffect } from 'react';
import { MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import type { Coordinate } from '../../types/pathfinder';
import { MapMarker } from './MapMarker';
import { RoutePolyline } from './RoutePolyline';
import { ExplorationLayer } from './ExplorationLayer';

interface MapViewProps {
  source: Coordinate | null;
  destination: Coordinate | null;
  path?: Coordinate[];
  exploredNodes?: Coordinate[];
  frontierNodes?: Coordinate[];
  onSelectCoordinate?: (coord: Coordinate, target: 'source' | 'destination') => void;
  selectionTarget?: 'source' | 'destination';
  isVisualizationPlaying?: boolean;
  onVisualizationComplete?: () => void;
  showExploration?: boolean;
  className?: string;
}

// Sub-component to fit map bounds to current route or markers
const BoundsFitter: React.FC<{
  source: Coordinate | null;
  destination: Coordinate | null;
  path?: Coordinate[];
}> = ({ source, destination, path }) => {
  const map = useMap();

  useEffect(() => {
    if (path && path.length > 1) {
      const bounds = L.latLngBounds(path.map((c) => [c.latitude, c.longitude]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15, animate: true });
    } else if (source && destination) {
      const bounds = L.latLngBounds([
        [source.latitude, source.longitude],
        [destination.latitude, destination.longitude],
      ]);
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 14, animate: true });
    } else if (source) {
      map.setView([source.latitude, source.longitude], 13, { animate: true });
    } else if (destination) {
      map.setView([destination.latitude, destination.longitude], 13, { animate: true });
    }
  }, [source, destination, path, map]);

  return null;
};

// Map click listener to allow setting source/destination by tapping on map
const MapClickHandler: React.FC<{
  onSelectCoordinate?: (coord: Coordinate, target: 'source' | 'destination') => void;
  selectionTarget: 'source' | 'destination';
}> = ({ onSelectCoordinate, selectionTarget }) => {
  useMapEvents({
    click(e) {
      if (onSelectCoordinate) {
        onSelectCoordinate(
          {
            latitude: Number(e.latlng.lat.toFixed(6)),
            longitude: Number(e.latlng.lng.toFixed(6)),
          },
          selectionTarget
        );
      }
    },
  });

  return null;
};

export const MapView: React.FC<MapViewProps> = ({
  source,
  destination,
  path = [],
  exploredNodes = [],
  frontierNodes = [],
  onSelectCoordinate,
  selectionTarget = 'source',
  isVisualizationPlaying = false,
  onVisualizationComplete,
  showExploration = true,
  className = 'h-[500px] w-full',
}) => {
  // Default center (Pune/Mumbai geographic center or fallback)
  const defaultCenter: [number, number] = source 
    ? [source.latitude, source.longitude] 
    : [18.5204, 73.8567];

  return (
    <div className={`relative rounded-xl overflow-hidden border border-slate-200 shadow-xs bg-slate-100 ${className}`}>
      <MapContainer
        center={defaultCenter}
        zoom={12}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        <BoundsFitter source={source} destination={destination} path={path} />

        <MapClickHandler
          onSelectCoordinate={onSelectCoordinate}
          selectionTarget={selectionTarget}
        />

        {/* Exploration / Search Visualization */}
        {showExploration && (
          <ExplorationLayer
            exploredNodes={exploredNodes}
            frontierNodes={frontierNodes}
            isPlaying={isVisualizationPlaying}
            onAnimationComplete={onVisualizationComplete}
          />
        )}

        {/* Calculated Shortest Path */}
        {path.length > 0 && <RoutePolyline path={path} />}

        {/* Source Marker */}
        {source && (
          <MapMarker
            position={source}
            type="source"
            label="Start Point (Source)"
            draggable={true}
            onDragEnd={(c) => onSelectCoordinate && onSelectCoordinate(c, 'source')}
          />
        )}

        {/* Destination Marker */}
        {destination && (
          <MapMarker
            position={destination}
            type="destination"
            label="Destination (Target)"
            draggable={true}
            onDragEnd={(c) => onSelectCoordinate && onSelectCoordinate(c, 'destination')}
          />
        )}
      </MapContainer>

      {/* Floating map legend */}
      <div className="absolute bottom-4 right-4 z-20 bg-white/95 backdrop-blur-xs p-3 rounded-lg border border-slate-200/90 shadow-sm text-[11px] text-slate-600 flex flex-col gap-1.5 pointer-events-none sm:pointer-events-auto">
        <div className="font-semibold text-slate-800 text-[11px] border-b border-slate-100 pb-1 mb-0.5">
          Map Legend
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-100"></span>
          <span>Source Node</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-rose-100"></span>
          <span>Destination Node</span>
        </div>
        {path.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="w-4 h-1 rounded-sm bg-indigo-600"></span>
            <span>Shortest Path</span>
          </div>
        )}
        {showExploration && (exploredNodes.length > 0 || frontierNodes.length > 0) && (
          <>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-300"></span>
              <span>Explored Vertices</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              <span>Frontier (Open Set)</span>
            </div>
          </>
        )}
      </div>

      {/* Helpful banner for map click instruction */}
      <div className="absolute top-3 left-14 z-20 bg-white/90 backdrop-blur-xs px-3 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 shadow-2xs pointer-events-none">
        Click map to place{' '}
        <span className={selectionTarget === 'source' ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}>
          {selectionTarget === 'source' ? 'Source Pin (🟢)' : 'Destination Pin (🔴)'}
        </span>
      </div>
    </div>
  );
};
