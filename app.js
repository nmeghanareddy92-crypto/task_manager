const express = require('express');
const cors = require('cors');
const taskRoutes = require('./routes/taskRoutes');
const logger = require('./middleware/logger');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(logger);
app.use(express.json({ limit: '10kb' }));

app.get('/', (req, res) => {
  res.json({ success: true, message: 'Task Management API is running', tasks: '/api/tasks' });
});

app.use('/api/tasks', taskRoutes);

// These two must stay last
app.use(notFound);
app.use(errorHandler);

module.exports = app;
