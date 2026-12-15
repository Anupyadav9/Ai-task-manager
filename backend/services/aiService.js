const generateMockBreakdown = (title, category = 'General') => {
  const cleanTitle = title.trim();
  return {
    source: 'mock',
    description: `Structured execution plan for "${cleanTitle}" (${category}). Focus on completing each milestone sequentially and reviewing progress before the deadline.`,
    subtasks: [
      `Define clear scope and success criteria for "${cleanTitle}"`,
      'Gather required resources, references, and dependencies',
      'Complete the core implementation or primary deliverable',
      'Review output, fix edge cases, and verify quality',
      'Finalize documentation and mark task ready for review',
    ],
  };
};

const generateMockSuggestions = (tasks = []) => {
  const highPriority = tasks.filter((t) => t.priority === 'high' && t.status !== 'completed');
  const overdue = tasks.filter(
    (t) => t.deadline && new Date(t.deadline) < new Date() && t.status !== 'completed'
  );

  const suggestions = [];
  if (overdue.length > 0) {
    suggestions.push(`Prioritize ${overdue.length} overdue task(s), starting with "${overdue[0].title}".`);
  }
  if (highPriority.length > 0) {
    suggestions.push(`Block 90 minutes of deep work for high-priority task: "${highPriority[0].title}".`);
  }
  suggestions.push('Break large tasks into 3-5 subtasks to maintain steady daily momentum.');
  suggestions.push('Review tomorrow’s deadlines at the end of your session.');

  return { source: 'mock', suggestions: suggestions.slice(0, 3) };
};

const callGeminiJSON = async (prompt) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_optional') {
    return null;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API responded with status ${response.status}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return text ? JSON.parse(text) : null;
};

const breakdownTaskWithAI = async ({ title, description = '', category = 'General' }) => {
  try {
    const prompt = `You are a productivity assistant. Given the task below, return strict JSON with keys "description" (2 concise sentences) and "subtasks" (array of 4 to 6 short, actionable step strings).
Task Title: ${title}
Category: ${category}
Existing Description: ${description || 'None'}`;

    const aiResult = await callGeminiJSON(prompt);
    if (aiResult?.description && Array.isArray(aiResult?.subtasks)) {
      return { source: 'gemini', description: aiResult.description, subtasks: aiResult.subtasks };
    }
  } catch (err) {
    console.warn('AI breakdown fallback triggered:', err.message);
  }
  return generateMockBreakdown(title, category);
};

const getProductivitySuggestions = async (tasks = []) => {
  try {
    const summary = tasks
      .slice(0, 10)
      .map((t) => `- ${t.title} [${t.priority}, ${t.status}, due: ${t.deadline || 'none'}]`)
      .join('\n');

    const prompt = `You are a productivity coach. Based on these user tasks, return strict JSON with key "suggestions" containing an array of 3 concise, actionable tips tailored to their workload:\n${summary || 'No tasks yet.'}`;

    const aiResult = await callGeminiJSON(prompt);
    if (Array.isArray(aiResult?.suggestions) && aiResult.suggestions.length > 0) {
      return { source: 'gemini', suggestions: aiResult.suggestions.slice(0, 3) };
    }
  } catch (err) {
    console.warn('AI suggestions fallback triggered:', err.message);
  }
  return generateMockSuggestions(tasks);
};

module.exports = { breakdownTaskWithAI, getProductivitySuggestions };