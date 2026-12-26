import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Compass, 
  MapPin, 
  BarChart3, 
  Info, 
  Cpu
} from 'lucide-react';
import { api } from '../../services/api';

export const Navbar: React.FC = () => {
  const [backendStatus, setBackendStatus] = useState<{ online: boolean; isCpp?: boolean } | null>(null);

  useEffect(() => {
    let mounted = true;
    const check = () => {
      api.checkHealth()
        .then((res) => {
          if (mounted) setBackendStatus({ online: true, isCpp: res.isCpp });
        })
        .catch(() => {
          if (mounted) setBackendStatus({ online: false });
        });
    };
    check();
    const interval = setInterval(check, 5000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const navLinks = [
    { to: '/', label: 'Dashboard', icon: Compass },
    { to: '/route-finder', label: 'Route Finder', icon: MapPin },
    { to: '/comparison', label: 'Algorithm Comparison', icon: BarChart3 },
    { to: '/about', label: 'About & DSA Theory', icon: Info },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Project Title */}
          <div className="flex items-center gap-3">
            <NavLink to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-xs group-hover:bg-indigo-700 transition-colors">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 tracking-tight text-base">Pathfinder</span>
                  <span className="text-[10px] uppercase tracking-wider font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80 px-1.5 py-0.5 rounded-sm">
                    DSA Lab
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                  Shortest-Path Road Network Analysis (6 Algorithms)
                </p>
              </div>
            </NavLink>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="flex items-center gap-1 sm:gap-2">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* System Status Pill */}
          <div className="hidden md:flex items-center gap-2 border-l border-slate-200 pl-4">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-600">
              <Cpu className="w-3.5 h-3.5 text-slate-400" />
              <span>Backend:</span>
              {backendStatus?.online === true && (
                <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  {backendStatus.isCpp ? 'Active (C++ Engine)' : 'Active (Mock)'}
                </span>
              )}
              {backendStatus?.online === false && (
                <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                  Offline
                </span>
              )}
              {backendStatus === null && (
                <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                  Connecting...
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
