import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { CheckCircle2, Clock, AlertTriangle, ListTodo } from 'lucide-react';

const STATUS_ITEMS = [
  { key: 'todo', name: 'To Do', color: '#94a3b8' },
  { key: 'inProgress', name: 'In Progress', color: '#6366f1' },
  { key: 'completed', name: 'Completed', color: '#10b981' },
];

export default function StatsCharts({ stats }) {
  if (!stats) return null;

  const statusData = STATUS_ITEMS.map((item) => ({
    name: item.name,
    value: stats[item.key] || 0,
    color: item.color,
  }));

  const priorityData = [
    { name: 'High', count: stats.byPriority?.high || 0 },
    { name: 'Medium', count: stats.byPriority?.medium || 0 },
    { name: 'Low', count: stats.byPriority?.low || 0 },
  ];

  const cards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      icon: ListTodo,
      gradient: 'from-slate-700 to-slate-900',
      ring: 'ring-slate-200/80',
    },
    {
      label: 'Completion Rate',
      value: `${stats.completionRate}%`,
      icon: CheckCircle2,
      gradient: 'from-emerald-500 to-teal-600',
      ring: 'ring-emerald-200/80',
    },
    {
      label: 'In Progress',
      value: stats.inProgress,
      icon: Clock,
      gradient: 'from-indigo-500 to-violet-600',
      ring: 'ring-indigo-200/80',
    },
    {
      label: 'Overdue',
      value: stats.overdue,
      icon: AlertTriangle,
      gradient: 'from-rose-500 to-red-600',
      ring: 'ring-rose-200/80',
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-3.5"
            >
              <div
                className={`p-3 rounded-xl bg-gradient-to-br ${c.gradient} text-white shadow-sm ring-4 ${c.ring}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{c.label}</p>
                <p className="text-2xl font-bold tracking-tight text-slate-900 mt-0.5">
                  {c.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {stats.total > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-800">Tasks by Status</h3>
              <span className="text-xs text-slate-400">{stats.total} total</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={68}
                      paddingAngle={3}
                    >
                      {statusData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2.5">
                {statusData.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-xl"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-medium text-slate-700">{item.name}</span>
                    </div>
                    <span className="font-bold text-slate-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-800">Tasks by Priority</h3>
              <span className="text-xs text-slate-400">Distribution</span>
            </div>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priorityData} barSize={38}>
                  <defs>
                    <linearGradient id="priorityBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#64748b' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#64748b' }}
                  />
                  <Tooltip
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" fill="url(#priorityBarGrad)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}