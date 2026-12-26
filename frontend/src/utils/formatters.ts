import type { Coordinate } from '../types/pathfinder';

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(2)} km`;
}

export function formatTime(ms: number): string {
  if (ms < 0.1) {
    return `< 0.1 ms`;
  }
  return `${ms.toFixed(2)} ms`;
}

export function formatCoordinate(coord: Coordinate): string {
  const latDir = coord.latitude >= 0 ? 'N' : 'S';
  const lonDir = coord.longitude >= 0 ? 'E' : 'W';
  return `${Math.abs(coord.latitude).toFixed(4)}° ${latDir}, ${Math.abs(coord.longitude).toFixed(4)}° ${lonDir}`;
}
