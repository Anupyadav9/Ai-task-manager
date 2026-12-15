const { z } = require('zod');
const Task = require('../models/Task');
const { breakdownTaskWithAI, getProductivitySuggestions } = require('../services/aiService');

const breakdownSchema = z.object({
  title: z.string().min(2, 'Task title is required for AI breakdown'),
  description: z.string().optional(),
  category: z.string().optional(),
});

const breakdownTask = async (req, res, next) => {
  try {
    const payload = breakdownSchema.parse(req.body);
    const result = await breakdownTaskWithAI(payload);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const getDashboardSuggestions = async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.user._id, status: { $ne: 'completed' } })
      .sort({ deadline: 1 })
      .limit(15)
      .lean();
    const result = await getProductivitySuggestions(tasks);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = { breakdownTask, getDashboardSuggestions };