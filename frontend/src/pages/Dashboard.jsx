import { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  Search,
  Sparkles,
  LogOut,
  Pencil,
  Trash2,
  Calendar,
  CheckSquare,
  Square,
  FolderKanban,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatsCharts from '../components/StatsCharts';
import TaskModal from '../components/TaskModal';

const priorityConfig = {
  high: {
    badge: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
    border: 'border-l-rose-500',
  },
  medium: {
    badge: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
    border: 'border-l-amber-500',
  },
  low: {
    badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
    border: 'border-l-emerald-500',
  },
};

const statusBadge = {
  todo: 'bg-slate-100 text-slate-700',
  'in-progress': 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20',
  completed: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
};

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    priority: 'all',
    sortBy: 'createdAt',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [tasksRes, statsRes, aiRes] = await Promise.all([
        api.get('/tasks', { params: filters }),
        api.get('/tasks/stats'),
        api.get('/ai/suggestions'),
      ]);
      setTasks(tasksRes.data.tasks || []);
      setStats(statsRes.data);
      setSuggestions(aiRes.data.suggestions || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      fetchDashboardData();
    } catch {
      setError('Failed to delete task');
    }
  };

  const toggleSubtask = async (task, subIndex) => {
    const updatedSubtasks = task.subtasks.map((st, idx) =>
      idx === subIndex ? { ...st, isCompleted: !st.isCompleted } : st
    );
    try {
      await api.put(`/tasks/${task._id}`, { subtasks: updatedSubtasks });
      fetchDashboardData();
    } catch {
      setError('Failed to update subtask');
    }
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-50 to-indigo-50/30">
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 text-white flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900">
                TaskFlow AI
              </h1>
              <p className="text-xs text-slate-500">Smart Workspace</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setEditingTask(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm hover:shadow hover:opacity-95 transition-all"
            >
              <Plus className="w-4 h-4" /> New Task
            </button>

            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">
                {initials}
              </div>
              <span className="text-xs font-medium text-slate-700 max-w-[110px] truncate">
                {user?.name}
              </span>
            </div>

            <button
              onClick={logout}
              title="Logout"
              className="inline-flex items-center gap-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 px-2.5 py-2 rounded-xl text-sm transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 text-rose-700 text-sm border border-rose-200">
            {error}
          </div>
        )}

        <StatsCharts stats={stats} />

        {suggestions.length > 0 && (
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-5 text-white shadow-md">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <span className="p-1.5 rounded-lg bg-white/15 backdrop-blur-sm">
                  <Sparkles className="w-4 h-4" />
                </span>
                AI Productivity Coach
              </div>
              <span className="text-[11px] font-medium uppercase tracking-wider bg-white/15 px-2.5 py-0.5 rounded-full">
                Live Insights
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {suggestions.map((tip, idx) => (
                <div
                  key={idx}
                  className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-3 text-xs leading-relaxed text-indigo-50"
                >
                  {tip}
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-sm flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[210px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Search tasks by title, description, or category..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full pl-10 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>

          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Status</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <select
            value={filters.priority}
            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
            className="text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Priority</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <select
            value={filters.sortBy}
            onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
            className="text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="createdAt">Newest First</option>
            <option value="deadline">By Deadline</option>
            <option value="priority">By Priority</option>
          </select>
        </section>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-44 rounded-2xl bg-white border border-slate-200/80 p-5 animate-pulse space-y-3"
              >
                <div className="h-4 bg-slate-200 rounded w-2/3" />
                <div className="h-3 bg-slate-100 rounded w-full" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
              <FolderKanban className="w-6 h-6" />
            </div>
            <p className="text-slate-800 font-semibold">No tasks match your view</p>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              Create a new task and use AI Breakdown to generate a step-by-step execution plan automatically.
            </p>
            <button
              onClick={() => {
                setEditingTask(null);
                setModalOpen(true);
              }}
              className="mt-4 inline-flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-4 h-4" /> Create First Task
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tasks.map((task) => {
              const pStyle = priorityConfig[task.priority] || priorityConfig.medium;
              const totalSub = task.subtasks?.length || 0;
              const doneSub = task.subtasks?.filter((s) => s.isCompleted).length || 0;
              const progressPct = totalSub > 0 ? Math.round((doneSub / totalSub) * 100) : 0;

              return (
                <div
                  key={task._id}
                  className={`group bg-white rounded-2xl border border-slate-200/80 border-l-4 ${pStyle.border} p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-slate-900 leading-snug">
                            {task.title}
                          </h3>
                          {task.aiGenerated && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-600/20">
                              <Sparkles className="w-2.5 h-2.5" /> AI
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => {
                            setEditingTask(task);
                            setModalOpen(true);
                          }}
                          title="Edit task"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(task._id)}
                          title="Delete task"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {task.description && (
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 mt-3.5">
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-medium capitalize ${pStyle.badge}`}
                      >
                        {task.priority}
                      </span>
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-medium capitalize ${statusBadge[task.status]}`}
                      >
                        {task.status.replace('-', ' ')}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
                        {task.category}
                      </span>
                      {task.deadline && (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500 ml-auto">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {new Date(task.deadline).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    {totalSub > 0 && (
                      <div className="mt-4 pt-3.5 border-t border-slate-100">
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-medium text-slate-500">Subtask Progress</span>
                          <span className="font-semibold text-slate-700">
                            {doneSub}/{totalSub} ({progressPct}%)
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2.5">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              progressPct === 100 ? 'bg-emerald-500' : 'bg-indigo-600'
                            }`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                        <div className="space-y-1.5">
                          {task.subtasks.map((st, idx) => (
                            <button
                              key={st._id || idx}
                              onClick={() => toggleSubtask(task, idx)}
                              className="w-full flex items-center gap-2 text-left text-xs text-slate-700 hover:text-indigo-600 py-0.5 transition-colors"
                            >
                              {st.isCompleted ? (
                                <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-400 shrink-0" />
                              )}
                              <span
                                className={
                                  st.isCompleted ? 'line-through text-slate-400' : ''
                                }
                              >
                                {st.title}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={fetchDashboardData}
        editingTask={editingTask}
      />
    </div>
  );
}