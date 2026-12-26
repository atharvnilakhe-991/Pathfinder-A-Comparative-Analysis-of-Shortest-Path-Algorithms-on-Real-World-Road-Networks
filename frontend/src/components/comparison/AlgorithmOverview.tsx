import React from 'react';
import { ALGORITHM_INFO, ALGORITHM_KEYS, CATEGORY_BADGES } from '../../utils/algorithmInfo';
import { Network, Database, Timer, Sparkles, AlertCircle } from 'lucide-react';

export const AlgorithmOverview: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
          <Network className="w-4 h-4 text-indigo-600" />
          Algorithm Theoretical Overview (6 Core Paradigms)
        </h2>
        <span className="text-xs text-slate-400">DSA Course Curriculum</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {ALGORITHM_KEYS.map((key) => {
          const info = ALGORITHM_INFO[key];
          const badge = CATEGORY_BADGES[info.category];

          return (
            <div
              key={key}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-bold text-slate-900 text-sm tracking-tight flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: info.color }}
                    />
                    {info.label}
                  </h3>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  {info.description}
                </p>

                <div className="space-y-1.5 text-[11px] border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <Database className="w-3 h-3 text-slate-400" />
                      Data Structure:
                    </span>
                    <span className="font-medium text-slate-700">{info.dataStructure}</span>
                  </div>

                  <div className="flex items-center justify-between text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <Timer className="w-3 h-3 text-slate-400" />
                      Time Complexity:
                    </span>
                    <span className="font-mono font-medium text-slate-800">{info.timeComplexity}</span>
                  </div>

                  <div className="flex items-center justify-between text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-slate-400" />
                      Optimization:
                    </span>
                    <span className="font-medium text-slate-700">{info.optimization}</span>
                  </div>
                </div>
              </div>

              {info.warning && (
                <div className="p-2 rounded bg-amber-50 border border-amber-200/80 text-[10px] text-amber-800 flex items-start gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <span>{info.warning}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
