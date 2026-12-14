const { Task, STATUSES, PRIORITIES } = require('../models/Task');

// Express 5 forwards errors thrown in async functions to the error handler,
// so these controllers do not need try/catch blocks.

const SORT_FIELDS = ['createdAt', 'updatedAt', 'dueDate', 'title'];

const badRequest = (message) => Object.assign(new Error(message), { status: 400 });

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Case-insensitive match, so ?priority=high works as well as ?priority=High
function matchOption(value, options, name) {
  const match = options.find((o) => o.toLowerCase() === String(value).toLowerCase());
  if (!match) throw badRequest(`${name} must be one of: ${options.join(', ')}`);
  return match;
}

function toPositiveInt(value, fallback, name) {
  if (value === undefined) return fallback;
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) throw badRequest(`${name} must be a positive integer`);
  return number;
}

// Reused for create and replace so only the allowed fields reach the database
const pickFields = (body) => {
  const data = {};
  for (const key of ['title', 'description', 'status', 'priority', 'dueDate']) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  return data;
};

const notFound = (res) => res.status(404).json({ success: false, message: 'Task not found' });

async function createTask(req, res) {
  const task = await Task.create(pickFields(req.body));
  res.status(201).json({ success: true, data: task });
}

// GET /api/tasks?status=&priority=&search=&overdue=&sort=&page=&limit=
async function getTasks(req, res) {
  const { status, priority, search, overdue, sort = '-createdAt' } = req.query;
  const conditions = [];

  if (status !== undefined) conditions.push({ status: matchOption(status, STATUSES, 'status') });
  if (priority !== undefined) conditions.push({ priority: matchOption(priority, PRIORITIES, 'priority') });

  if (search !== undefined) {
    const pattern = { $regex: escapeRegex(String(search).trim()), $options: 'i' };
    conditions.push({ $or: [{ title: pattern }, { description: pattern }] });
  }

  if (overdue === 'true') {
    // A task is overdue once its due day is over (dates are compared in UTC)
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    conditions.push({ dueDate: { $ne: null, $lt: today } }, { status: { $ne: 'Completed' } });
  }

  const sortField = String(sort).replace(/^-/, '');
  if (!SORT_FIELDS.includes(sortField)) {
    throw badRequest(`sort must be one of: ${SORT_FIELDS.join(', ')} (prefix with - for descending)`);
  }

  const page = toPositiveInt(req.query.page, 1, 'page');
  const limit = Math.min(toPositiveInt(req.query.limit, 10, 'limit'), 100);
  const filter = conditions.length ? { $and: conditions } : {};

  const [tasks, total] = await Promise.all([
    Task.find(filter).sort(String(sort)).skip((page - 1) * limit).limit(limit),
    Task.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: tasks.length,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    data: tasks,
  });
}

async function getTaskById(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return notFound(res);
  res.json({ success: true, data: task });
}

async function saveUpdate(req, res, update) {
  const task = await Task.findByIdAndUpdate(req.params.id, update, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!task) return notFound(res);
  res.json({ success: true, data: task });
}

// PUT replaces the task: fields you leave out go back to their defaults
async function replaceTask(req, res) {
  const defaults = { description: '', status: 'Pending', priority: 'Medium', dueDate: null };
  await saveUpdate(req, res, { ...defaults, ...pickFields(req.body) });
}

// PATCH changes only the fields you send
async function updateTask(req, res) {
  await saveUpdate(req, res, pickFields(req.body));
}

async function updateStatus(req, res) {
  await saveUpdate(req, res, { status: req.body.status });
}

async function deleteTask(req, res) {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return notFound(res);
  res.json({ success: true, message: 'Task deleted successfully' });
}

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  replaceTask,
  updateTask,
  updateStatus,
  deleteTask,
};
