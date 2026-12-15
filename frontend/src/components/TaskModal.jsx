import { useState, useEffect } from 'react';
import { X, Sparkles, Plus, Trash2, Loader2, CheckSquare } from 'lucide-react';
import api from '../api/axios';

const initialForm = {
  title: '',
  description: '',
  priority: 'medium',
  status: 'todo',
  category: 'General',
  deadline: '',
  subtasks: [],
  aiGenerated: false,
};

const priorityOptions = [
  { value: 'low', label: 'Low', active: 'bg-emerald-50 text-emerald-700 border-emerald-300 ring-2 ring-emerald-500/20' },
  { value: 'medium', label: 'Medium', active: 'bg-amber-50 text-amber-700 border-amber-300 ring-2 ring-amber-500/20' },
  { value: 'high', label: 'High', active: 'bg-rose-50 text-rose-700 border-rose-300 ring-2 ring-rose-500/20' },
];

export default function TaskModal({ isOpen, onClose, onSaved, editingTask }) {
  const [form, setForm] = useState(initialForm);
  const [newSubtask, setNewSubtask] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSource, setAiSource] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingTask) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm({
        title: editingTask.title || '',
        description: editingTask.description || '',
        priority: editingTask.priority || 'medium',
        status: editingTask.status || 'todo',
        category: editingTask.category || 'General',
        deadline: editingTask.deadline ? editingTask.deadline.slice(0, 10) : '',
        subtasks: editingTask.subtasks || [],
        aiGenerated: editingTask.aiGenerated || false,
      });
    } else {
      setForm(initialForm);
    }
    setAiSource('');
    setError('');
  }, [editingTask, isOpen]);

  if (!isOpen) return null;

  const handleAIBreakdown = async () => {
    if (!form.title.trim()) {
      setError('Enter a task title first so AI can generate steps.');
      return;
    }
    setError('');
    setAiLoading(true);
    try {
      const { data } = await api.post('/ai/breakdown', {
        title: form.title,
        description: form.description,
        category: form.category,
      });
      setForm((prev) => ({
        ...prev,
        description: data.description || prev.description,
        subtasks: (data.subtasks || []).map((t) => ({ title: t, isCompleted: false })),
        aiGenerated: true,
      }));
      setAiSource(data.source || 'ai');
    } catch (err) {
      setError(err.response?.data?.message || 'AI breakdown failed. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  const addSubtask = () => {
    if (!newSubtask.trim()) return;
    setForm((prev) => ({
      ...prev,
      subtasks: [...prev.subtasks, { title: newSubtask.trim(), isCompleted: false }],
    }));
    setNewSubtask('');
  };

  const removeSubtask = (idx) => {
    setForm((prev) => ({
      ...prev,
      subtasks: prev.subtasks.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
      };
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, payload);
      } else {
        await api.post('/tasks', payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save task');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200/80 p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
              <CheckSquare className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {editingTask ? 'Edit Task' : 'Create New Task'}
              </h2>
              <p className="text-xs text-slate-500">
                Use AI Breakdown to auto-generate actionable steps
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-sm border border-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Task Title *
              </label>
              <button
                type="button"
                onClick={handleAIBreakdown}
                disabled={aiLoading}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 hover:opacity-95 px-3 py-1.5 rounded-full shadow-sm transition-all disabled:opacity-50"
              >
                {aiLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                {aiLoading ? 'Generating Plan...' : 'AI Breakdown'}
              </button>
            </div>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Build REST API for user authentication"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            {aiSource && (
              <p className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg mt-2">
                <Sparkles className="w-3 h-3" />
                Generated via {aiSource === 'gemini' ? 'Gemini AI' : 'Smart AI Assistant'}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Task details or click AI Breakdown to auto-fill..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Priority
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {priorityOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm({ ...form, priority: opt.value })}
                    className={`py-2 text-xs font-semibold rounded-xl border transition-all ${
                      form.priority === opt.value
                        ? opt.active
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Category
              </label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Work, Study, Personal..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Deadline
              </label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Actionable Subtasks ({form.subtasks.length})
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSubtask())}
                placeholder="Add an actionable step..."
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={addSubtask}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {form.subtasks.length > 0 && (
              <ul className="mt-2.5 space-y-1.5">
                {form.subtasks.map((st, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200/70 px-3 py-2 rounded-xl text-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-slate-700 truncate">{st.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSubtask(idx)}
                      className="text-slate-400 hover:text-rose-600 p-1 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl shadow-sm hover:opacity-95 transition-all disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingTask ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}