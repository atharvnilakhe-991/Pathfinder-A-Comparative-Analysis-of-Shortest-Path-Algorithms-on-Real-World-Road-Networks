import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export const ScalabilityLineChart: React.FC = () => {
  // Asymptotic empirical scaling across graph sizes (vertices V)
  const data = [
    { graphSize: '5K Nodes', vertices: 5000, dijkstraTime: 8.2, astarTime: 2.9, biTime: 3.5, bfTime: 24.0 },
    { graphSize: '15K Nodes', vertices: 15000, dijkstraTime: 24.5, astarTime: 7.8, biTime: 9.8, bfTime: 78.5 },
    { graphSize: '30K Nodes', vertices: 30000, dijkstraTime: 52.1, astarTime: 14.3, biTime: 18.5, bfTime: 195.0 },
    { graphSize: '60K Nodes', vertices: 60000, dijkstraTime: 118.4, astarTime: 29.5, biTime: 38.2, bfTime: 460.0 },
    { graphSize: '100K Nodes', vertices: 100000, dijkstraTime: 215.0, astarTime: 48.2, biTime: 67.5, bfTime: 920.0 },
  ];

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="graphSize" 
            tick={{ fill: '#475569', fontSize: 12 }} 
            axisLine={{ stroke: '#e2e8f0' }}
            tickLine={false}
          />
          <YAxis 
            unit=" ms" 
            tick={{ fill: '#64748b', fontSize: 11 }} 
            axisLine={{ stroke: '#e2e8f0' }}
            tickLine={false}
          />
          <Tooltip
            formatter={(value: any, name: any) => {
              const labelMap: Record<string, string> = {
                dijkstraTime: "Dijkstra O((V+E)log V)",
                astarTime: "A* Search (Heuristic Pruning)",
                biTime: "Bidirectional Search (Dual-Front)",
                bfTime: "Bellman-Ford O(V·E)",
              };
              return [`${Number(value).toFixed(1)} ms`, labelMap[name] || name];
            }}
            contentStyle={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '12px',
              boxShadow: '0 2px 4px 0 rgba(0, 0, 0, 0.05)',
            }}
          />
          <Legend
            verticalAlign="top"
            align="right"
            wrapperStyle={{ paddingBottom: '12px', fontSize: '11px' }}
            formatter={(val) => {
              const labelMap: Record<string, string> = {
                dijkstraTime: "Dijkstra",
                astarTime: 'A* Search',
                biTime: 'Bidirectional Search',
                bfTime: 'Bellman-Ford',
              };
              return labelMap[val] || val;
            }}
          />
          <Line
            type="monotone"
            dataKey="dijkstraTime"
            stroke="#64748b"
            strokeWidth={2}
            dot={{ r: 3, fill: '#64748b' }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="astarTime"
            stroke="#4f46e5"
            strokeWidth={2}
            dot={{ r: 3, fill: '#4f46e5' }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="biTime"
            stroke="#059669"
            strokeWidth={2}
            dot={{ r: 3, fill: '#059669' }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="bfTime"
            stroke="#ea580c"
            strokeWidth={2}
            strokeDasharray="4 4"
            dot={{ r: 3, fill: '#ea580c' }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
