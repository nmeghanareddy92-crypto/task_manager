const mongoose = require('mongoose');
const { STATUSES, PRIORITIES } = require('../models/Task');

const FIELDS = ['title', 'description', 'status', 'priority', 'dueDate'];

const fail = (res, errors) =>
  res.status(400).json({ success: false, message: 'Validation failed', errors });

function validateId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, ['Invalid task id']);
  next();
}

// Accepts YYYY-MM-DD or a full ISO date-time, and rejects dates like 2026-02-30
function isValidDate(value) {
  if (typeof value !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}(T.*)?$/.test(value)) return false;
  if (Number.isNaN(Date.parse(value))) return false;
  const day = value.slice(0, 10);
  const parsed = new Date(day);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(day);
}

// partial = true for PATCH, where every field is optional
const validateTask = (partial = false) => (req, res, next) => {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return fail(res, ['Request body must be a JSON object']);
  }

  const errors = [];
  const keys = Object.keys(body);
  const unknown = keys.filter((key) => !FIELDS.includes(key));

  if (unknown.length) errors.push(`Unknown field(s): ${unknown.join(', ')}`);
  if (partial && keys.length === 0) errors.push('Provide at least one field to update');
  if (!partial && body.title === undefined) errors.push('Title is required');

  if (body.title !== undefined && (typeof body.title !== 'string' || body.title.trim().length < 3)) {
    errors.push('Title must be a string of at least 3 characters');
  }
  if (body.description !== undefined && typeof body.description !== 'string') {
    errors.push('Description must be a string');
  }
  if (body.status !== undefined && !STATUSES.includes(body.status)) {
    errors.push(`Status must be one of: ${STATUSES.join(', ')}`);
  }
  if (body.priority !== undefined && !PRIORITIES.includes(body.priority)) {
    errors.push(`Priority must be one of: ${PRIORITIES.join(', ')}`);
  }
  if (body.dueDate !== undefined && body.dueDate !== null && !isValidDate(body.dueDate)) {
    errors.push('dueDate must be a valid date (YYYY-MM-DD) or null');
  }

  if (errors.length) return fail(res, errors);
  next();
};

function validateStatus(req, res, next) {
  if (!STATUSES.includes(req.body?.status)) {
    return fail(res, [`Status must be one of: ${STATUSES.join(', ')}`]);
  }
  next();
}

module.exports = { validateId, validateTask, validateStatus };
