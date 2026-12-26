import React from 'react';
import { MAP_PRESETS } from '../../utils/mapPresets';
import type { PresetLocation, Coordinate } from '../../types/pathfinder';
import { Navigation } from 'lucide-react';

interface PresetSelectorProps {
  onSelectPreset: (preset: PresetLocation) => void;
  currentSource: Coordinate | null;
  currentDestination: Coordinate | null;
}

export const PresetSelector: React.FC<PresetSelectorProps> = ({
  onSelectPreset,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
          <Navigation className="w-3.5 h-3.5 text-indigo-600" />
          Test Road Scenarios
        </label>
        <span className="text-[11px] text-slate-400">1-click presets</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {MAP_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelectPreset(preset)}
            className="flex flex-col text-left p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-indigo-50/50 hover:border-indigo-300 transition-all text-xs group"
          >
            <span className="font-semibold text-slate-800 group-hover:text-indigo-700 truncate">
              {preset.name}
            </span>
            <span className="text-[10px] text-slate-500 truncate mt-0.5">
              {preset.city}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
