import React from 'react';
import { GitBranch, Layers, BookOpen } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Pathfinder</span>
            <span>—</span>
            <span>DSA Course Project: Comparative Analysis of 6 Shortest-Path Algorithms</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-[11px]">
            <span className="inline-flex items-center gap-1 text-slate-600">
              <Layers className="w-3.5 h-3.5 text-slate-400" />
              Road Data: <span className="font-medium text-slate-700">OpenStreetMap</span>
            </span>
            <span className="inline-flex items-center gap-1 text-slate-600">
              <GitBranch className="w-3.5 h-3.5 text-slate-400" />
              Engine: <span className="font-medium text-slate-700">Native C++17 DSA Engine</span>
            </span>
            <span className="inline-flex items-center gap-1 text-slate-600">
              <BookOpen className="w-3.5 h-3.5 text-slate-400" />
              <span>DSA Research Dashboard</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
