# Task Management System - REST API

Backend for creating, organising and tracking tasks, built with Node.js, Express.js, MongoDB and Mongoose.

## Features
- Create, view, update and delete tasks
- Search by keyword in title or description
- Filter by status, priority and overdue
- Sorting and pagination
- Input validation, request logging and central error handling
- Data stored in MongoDB, so it survives server restarts

## Project structure
```
server.js              entry point
src/app.js             Express app and middleware
src/config/db.js       MongoDB connection
src/models/Task.js     Mongoose schema
src/controllers/       request handling logic
src/routes/            API routes
src/middleware/        validation, logging, errors
postman/               Postman collection
```

## Run locally
Needs Node.js 20 or newer, and MongoDB (local install or a free MongoDB Atlas cluster).

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev               # or: npm start
```
The server starts at http://localhost:5000.

| Variable | Meaning |
|---|---|
| PORT | Port for the server (default 5000) |
| MONGODB_URI | MongoDB connection string |

## Task fields
| Field | Type | Rules |
|---|---|---|
| title | String | required, 3-100 characters |
| description | String | optional, up to 500 characters |
| status | String | Pending (default), In Progress, Completed |
| priority | String | Low, Medium (default), High |
| dueDate | Date | optional, YYYY-MM-DD |

`createdAt` and `updatedAt` are added automatically.

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/tasks | Create a task |
| GET | /api/tasks | List, search and filter tasks |
| GET | /api/tasks/:id | View one task |
| PUT | /api/tasks/:id | Replace a task |
| PATCH | /api/tasks/:id | Update some fields |
| PATCH | /api/tasks/:id/status | Update progress |
| DELETE | /api/tasks/:id | Delete a task |

Query parameters for `GET /api/tasks` (can be combined):
`status`, `priority`, `search`, `overdue=true`, `sort` (createdAt, updatedAt, dueDate, title; `-` for descending), `page`, `limit` (max 100).

Example: `/api/tasks?status=Pending&priority=High&sort=dueDate`

### Sample request
```json
POST /api/tasks
{ "title": "Finish DBMS assignment", "priority": "High", "dueDate": "2026-12-20" }
```

### Status codes
200 success, 201 created, 400 invalid input, 404 not found, 500 server error.

## Testing with Postman
1. Start the server.
2. In Postman: Import, then choose `postman/TaskManagement.postman_collection.json`.
3. Open the collection, click Run, and run all requests in order.

To test persistence: create a task, stop the server (Ctrl+C), start it again and call `GET /api/tasks`.

## Push to GitHub
Create an empty repository on GitHub, then:
```bash
git init
git add .
git commit -m "Task Management REST API"
git branch -M main
git remote add origin https://github.com/<your-username>/task-manager-api.git
git push -u origin main
```

## Deploy (MongoDB Atlas + Render)
1. On MongoDB Atlas, create a free cluster and a database user.
2. Under Network Access, allow 0.0.0.0/0 (needed because Render's IP can change; use a strong password).
3. Copy the connection string and add the database name: `.../taskmanager?...`
4. On Render, create a Web Service from your GitHub repository.
5. Build command `npm install`, start command `npm start`.
6. Add the environment variable `MONGODB_URI`. Render sets `PORT` itself.
7. In Postman, change the `baseUrl` collection variable to your Render URL.

## Limitations
There is no user login, so anyone with the URL can read and change tasks.
