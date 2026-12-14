const mongoose = require('mongoose');

const STATUSES = ['Pending', 'In Progress', 'Completed'];
const PRIORITIES = ['Low', 'Medium', 'High'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: 'Status must be one of: ' + STATUSES.join(', ') },
      default: 'Pending',
    },
    priority: {
      type: String,
      enum: { values: PRIORITIES, message: 'Priority must be one of: ' + PRIORITIES.join(', ') },
      default: 'Medium',
    },
    dueDate: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false }
);

const Task = mongoose.model('Task', taskSchema);

module.exports = { Task, STATUSES, PRIORITIES };
