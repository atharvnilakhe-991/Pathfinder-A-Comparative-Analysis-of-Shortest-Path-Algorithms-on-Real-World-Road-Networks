import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { AlgorithmComparison, AlgorithmMetrics } from '../../types/pathfinder';
import { ALGORITHM_INFO, ALGORITHM_KEYS } from '../../utils/algorithmInfo';
import { formatDistance } from '../../utils/formatters';

interface PathDistanceChartProps {
  comparison?: AlgorithmComparison;
  dijkstra?: AlgorithmMetrics;
  astar?: AlgorithmMetrics;
}

export const PathDistanceChart: React.FC<PathDistanceChartProps> = ({
  comparison,
  dijkstra,
  astar,
}) => {
  const data = ALGORITHM_KEYS.map((key) => {
    const info = ALGORITHM_INFO[key];
    const m =
      comparison?.algorithms?.[key] ||
      (key === 'dijkstra' ? dijkstra : key === 'astar' ? astar : undefined);

    return {
      name: info.label.replace("'s Algorithm", '').replace(' (Breadth-First Search)', ''),
      fullName: info.label,
      distance: m ? m.distance : 0,
      color: info.color,
      isBfs: key === 'bfs',
    };
  });

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 25 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis
            dataKey="name"
            tick={{ fill: '#475569', fontSize: 11 }}
            axisLine={{ stroke: '#e2e8f0' }}
            tickLine={false}
            interval={0}
            angle={-15}
            textAnchor="end"
          />
          <YAxis
            unit=" km"
            domain={['dataMin - 1', 'dataMax + 1']}
            tick={{ fill: '#64748b', fontSize: 11 }}
            axisLine={{ stroke: '#e2e8f0' }}
            tickLine={false}
          />
          <Tooltip
            formatter={(value: any, _name: any, item: any) => [
              `${formatDistance(Number(value))}${item.payload.isBfs ? ' (hop-path length)' : ''}`,
              item.payload.fullName || 'Path Distance',
            ]}
            contentStyle={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '12px',
              boxShadow: '0 2px 4px 0 rgba(0, 0, 0, 0.05)',
            }}
          />
          <Bar dataKey="distance" radius={[5, 5, 0, 0]} maxBarSize={45}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
