# TaskFlow: Angular + Node.js task manager

A full-stack task manager built with **Angular**, **Node.js / Express** and **MongoDB**, with JWT authentication.
Each user signs up, logs in and manages their own tasks: create, edit, delete, change status, filter and search, with a small dashboard of counts by status.

## Features

- Sign up and log in with JWT; passwords hashed with bcrypt
- Route guards and an HTTP interceptor that adds the token and logs out on 401
- Task CRUD with title, description, status (to do, in progress, done), priority and due date
- Filters by status and priority, and search by title
- Dashboard counters from a MongoDB aggregation
- Each user only sees and edits their own tasks
- Central error handling and input validation on the API
- Unit tests on both sides (Jest + Supertest for the API, Vitest for Angular)

## Tech stack

| Part | Tools |
| --- | --- |
| Front end | Angular (standalone components, signals, reactive forms, lazy-loaded routes), TypeScript |
| Back end | Node.js, Express, Mongoose, JSON Web Tokens, bcrypt |
| Database | MongoDB |
| Tests | Jest, Supertest, Vitest |

## Project structure

```
client/                 Angular app
  src/app/core/         auth service, interceptor, guards, task service, models
  src/app/pages/        login, register, tasks
server/                 Express API
  src/models/           User and Task schemas
  src/routes/           /api/auth and /api/tasks
  src/middleware/       JWT auth and error handling
  tests/                API tests
```

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account, returns a token |
| POST | `/api/auth/login` | Log in, returns a token |
| GET | `/api/auth/me` | Current user |
| GET | `/api/tasks` | List tasks (`status`, `priority`, `search` query filters) |
| GET | `/api/tasks/stats` | Counts by status |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Get one task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

Every `/api/tasks` route needs an `Authorization: Bearer <token>` header.

## Getting started

You need Node.js 20+ and a running MongoDB (local or MongoDB Atlas).

```bash
# 1. API
cd server
cp .env.example .env     # then set JWT_SECRET and MONGO_URI
npm install
npm run dev              # http://localhost:3000

# 2. Angular app (in a second terminal)
cd client
npm install
npm start                # http://localhost:4200
```

## Tests

```bash
cd server && npm test
cd client && npm test -- --watch=false
```

## Author

**Houssem Eddine Jabeur**, Full-Stack JavaScript Developer (Node.js, Angular, TypeScript, MongoDB)
[Portfolio](https://jabeurcoach.github.io/JabeurHoussem/) · [LinkedIn](https://www.linkedin.com/in/jabeur-houssem)
