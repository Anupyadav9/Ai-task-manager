const { z } = require('zod');
const Task = require('../models/Task');

const subtaskSchema = z.object({
  title: z.string().min(1, 'Subtask title cannot be empty').max(150),
  isCompleted: z.boolean().optional().default(false),
});

const taskBodySchema = z.object({
  title: z.string().min(1, 'Title is required').max(120),
  description: z.string().max(2000).optional().default(''),
  priority: z.enum(['low', 'medium', 'high']).optional().default('medium'),
  status: z.enum(['todo', 'in-progress', 'completed']).optional().default('todo'),
  category: z.string().max(40).optional().default('General'),
  deadline: z.string().datetime().nullable().optional().or(z.literal('')),
  subtasks: z.array(subtaskSchema).optional().default([]),
  aiGenerated: z.boolean().optional().default(false),
});

// GET /api/tasks?search=&status=&priority=&category=&sortBy=deadline&order=asc
const getTasks = async (req, res, next) => {
  try {
    const { search, status, priority, category, sortBy = 'createdAt', order = 'desc' } = req.query;

    const filter = { user: req.user._id };

    if (status && status !== 'all') filter.status = status;
    if (priority && priority !== 'all') filter.priority = priority;
    if (category && category !== 'all') filter.category = category;

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { category: regex }];
    }

    const allowedSortFields = ['createdAt', 'deadline', 'priority', 'status', 'title'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortOrder = order === 'asc' ? 1 : -1;

    const tasks = await Task.find(filter).sort({ [sortField]: sortOrder });
    res.json({ count: tasks.length, tasks });
  } catch (error) {
    next(error);
  }
};

// POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const data = taskBodySchema.parse(req.body);
    const task = await Task.create({
      ...data,
      deadline: data.deadline ? new Date(data.deadline) : null,
      user: req.user._id,
    });
    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
};

// PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const data = taskBodySchema.partial().parse(req.body);
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    Object.assign(task, {
      ...data,
      ...(data.deadline !== undefined && {
        deadline: data.deadline ? new Date(data.deadline) : null,
      }),
    });

    const updatedTask = await task.save();
    res.json({ task: updatedTask });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task deleted successfully', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/stats
const getTaskStats = async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).lean();
    const now = new Date();

    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
    const todo = tasks.filter((t) => t.status === 'todo').length;
    const overdue = tasks.filter(
      (t) => t.deadline && new Date(t.deadline) < now && t.status !== 'completed'
    ).length;

    const byPriority = {
      high: tasks.filter((t) => t.priority === 'high').length,
      medium: tasks.filter((t) => t.priority === 'medium').length,
      low: tasks.filter((t) => t.priority === 'low').length,
    };

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    res.json({
      total,
      completed,
      inProgress,
      todo,
      overdue,
      completionRate,
      byPriority,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask, getTaskStats };