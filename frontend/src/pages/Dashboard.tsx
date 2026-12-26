import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Compass, 
  MapPin, 
  BarChart3, 
  ArrowRight, 
  Layers, 
  GitBranch, 
  Cpu, 
  Activity, 
  Workflow
} from 'lucide-react';
import { useNetworkInfo } from '../hooks/useNetworkInfo';
import { formatNumber } from '../utils/formatters';

export const Dashboard: React.FC = () => {
  const { networkInfo } = useNetworkInfo();

  const overviewCards = [
    {
      title: 'Road Network',
      value: networkInfo?.name ? 'OpenStreetMap' : 'OpenStreetMap',
      subtitle: `${formatNumber(networkInfo?.nodes ?? 69)} nodes, ${formatNumber(networkInfo?.edges ?? 156)} edges (Active OSM Dataset)`,
      icon: Layers,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
    },
    {
      title: 'Algorithms',
      value: '6 Core Algorithms',
      subtitle: 'SSSP, APSP & Single-Pair',
      icon: GitBranch,
      color: 'text-sky-600',
      bgColor: 'bg-sky-50',
    },
    {
      title: 'Metrics',
      value: '6+ Empirical Metrics',
      subtitle: 'Time, Visited Nodes, Edges, Length',
      icon: Activity,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
    },
    {
      title: 'Data Source',
      value: 'Real-World Roads',
      subtitle: 'Geographic coordinate graph',
      icon: MapPin,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
    },
  ];

  const workflowSteps = [
    {
      step: '01',
      title: 'Select Locations',
      desc: 'Pick start and destination points by searching coordinates or clicking on the interactive map.',
    },
    {
      step: '02',
      title: 'Build / Load Road Graph',
      desc: 'Map road segments and intersections into an adjacency list with geographic weights.',
    },
    {
      step: '03',
      title: 'Execute 6 Algorithms',
      desc: 'Traverse the road network using Dijkstra, A*, Bellman-Ford, BFS, Bidirectional Search, and Floyd-Warshall.',
    },
    {
      step: '04',
      title: 'Compare Performance',
      desc: 'Quantify search space reduction, relaxed edges, and execution time speedup side-by-side.',
    },
    {
      step: '05',
      title: 'Visualize Results',
      desc: 'Inspect exploration frontiers and reconstructed road paths on OpenStreetMap.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Hero Section */}
      <section className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 shadow-xs text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-xs font-semibold text-indigo-700 mb-6">
          <Cpu className="w-3.5 h-3.5" />
          DSA Course Project — Graph Theory & Shortest Paths
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
          Pathfinder
        </h1>
        
        <p className="text-lg sm:text-xl font-medium text-slate-600 mt-3 max-w-2xl mx-auto">
          A Comparative Analysis of Shortest-Path Algorithms on Real-World Road Networks
        </p>

        <p className="text-sm sm:text-base text-slate-500 mt-4 max-w-2xl mx-auto leading-relaxed">
          Pathfinder analyzes shortest-path algorithms on OpenStreetMap road networks using user-selected geographic source and destination points.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/route-finder"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-all shadow-xs hover:shadow-sm"
          >
            <Compass className="w-4 h-4" />
            Explore Pathfinder
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/comparison"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm border border-slate-200 transition-colors shadow-2xs"
          >
            <BarChart3 className="w-4 h-4" />
            View Algorithm Comparison
          </Link>
        </div>
      </section>

      {/* Overview Cards (Section 4.1) */}
      <section className="space-y-4">
        <div className="text-center sm:text-left">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Architecture Highlights
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {overviewCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold text-slate-500">{card.title}</span>
                  <div className={`w-8 h-8 rounded-lg ${card.bgColor} ${card.color} flex items-center justify-center`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <div className="text-xl font-bold text-slate-900 tracking-tight">{card.value}</div>
                  <div className="text-xs text-slate-500 mt-1">{card.subtitle}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it Works Visual Flow (Section 4.1) */}
      <section className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full mb-2">
            <Workflow className="w-3.5 h-3.5" />
            System Pipeline
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            How Pathfinder Works
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            From geographic coordinate selection to algorithmic search space comparison.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 pt-4 relative">
          {workflowSteps.map((step, idx) => (
            <div
              key={step.step}
              className="relative bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-indigo-600 bg-white border border-indigo-100 rounded-md px-2 py-0.5 shadow-2xs">
                    {step.step}
                  </span>
                  {idx < workflowSteps.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-slate-300 hidden md:block" />
                  )}
                </div>
                <h3 className="font-semibold text-slate-800 text-sm">{step.title}</h3>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Future C++ Engine Integration Notice */}
      <section className="bg-gradient-to-r from-indigo-50/70 via-sky-50/40 to-slate-50 border border-indigo-100 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xs">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
            <span className="text-xs font-bold text-indigo-900 uppercase tracking-wider">
              Modular DSA Engine Architecture
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            Powered by High-Performance Native C++ Engine
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            The frontend and backend communicate with the compiled C++17 engine executing all 6 algorithms
            (Dijkstra, A*, Bellman-Ford, BFS, Bidirectional Search, and Floyd-Warshall) with microsecond
            precision timing, adjacency lists, and priority queue min-heaps.
          </p>
        </div>
        <Link
          to="/about"
          className="shrink-0 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-indigo-700 font-semibold text-xs border border-indigo-200 transition-colors shadow-2xs"
        >
          View C++ Integration Specs →
        </Link>
      </section>
    </div>
  );
};
