import React from 'react';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import type { Coordinate } from '../../types/pathfinder';
import { formatCoordinate } from '../../utils/formatters';

interface MapMarkerProps {
  position: Coordinate;
  type: 'source' | 'destination';
  label?: string;
  draggable?: boolean;
  onDragEnd?: (coord: Coordinate) => void;
}

export const MapMarker: React.FC<MapMarkerProps> = ({
  position,
  type,
  label,
  draggable = false,
  onDragEnd,
}) => {
  const isSource = type === 'source';
  
  // Custom SVG icon rendering clean pins without requiring external png assets
  const iconHtml = isSource
    ? `
      <div style="
        display: flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        background: #10b981;
        border: 2.5px solid #ffffff;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);
      ">
        <span style="
          transform: rotate(45deg);
          color: white;
          font-weight: 700;
          font-size: 13px;
          font-family: sans-serif;
        ">S</span>
      </div>
    `
    : `
      <div style="
        display: flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        background: #ef4444;
        border: 2.5px solid #ffffff;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);
      ">
        <span style="
          transform: rotate(45deg);
          color: white;
          font-weight: 700;
          font-size: 13px;
          font-family: sans-serif;
        ">D</span>
      </div>
    `;

  const customIcon = L.divIcon({
    html: iconHtml,
    className: 'custom-pin',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });

  return (
    <Marker
      position={[position.latitude, position.longitude]}
      icon={customIcon}
      draggable={draggable}
      eventHandlers={{
        dragend: (e) => {
          if (onDragEnd) {
            const marker = e.target;
            const newPos = marker.getLatLng();
            onDragEnd({
              latitude: Number(newPos.lat.toFixed(6)),
              longitude: Number(newPos.lng.toFixed(6)),
            });
          }
        },
      }}
    >
      <Popup>
        <div className="text-xs font-sans p-1">
          <div className="font-semibold text-slate-800 text-sm mb-1">
            {isSource ? '🟢 Start Location (Source)' : '🔴 Target Destination'}
          </div>
          {label && <p className="text-slate-600 mb-1 font-medium">{label}</p>}
          <p className="font-mono text-[11px] text-slate-500">{formatCoordinate(position)}</p>
          {draggable && <p className="text-[10px] text-slate-400 mt-1 italic">Drag marker to adjust position</p>}
        </div>
      </Popup>
    </Marker>
  );
};
