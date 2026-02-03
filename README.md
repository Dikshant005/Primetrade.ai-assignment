# Full-Stack Task Management System (Primetrade Assignment)

A MERN-based Task Management system featuring JWT authentication, Role-Based Access Control (RBAC), secure API hardening, and interactive Swagger documentation.

This project is designed to demonstrate production-style backend practices (validation, security middleware, authorization checks, logging, and API documentation) with a simple React client to exercise the API.

## What makes this stand out (talking points)

- **Security-first API**: Helmet headers, NoSQL injection sanitization, XSS cleaning, password hashing, and JWT auth.
- **RBAC + ownership authorization**: Admin can view/manage all tasks; regular users only see and modify their own tasks.
- **Interactive API documentation**: Swagger UI auto-generated from route-level JSDoc annotations.
- **Clean separation of concerns**: Models, controllers, middleware, routes, and config are organized for maintainability.
- **Operational details included**: Request logging to a persistent log file.

## Tech Stack

### Backend

- Node.js + Express
- MongoDB + Mongoose
- Authentication: JWT (`jsonwebtoken`)
- Password hashing: `bcryptjs`
- Validation: `express-validator`
- Security middleware: `helmet`, `express-mongo-sanitize`, `xss-clean`, `cors`
- Logging: `morgan` (writes to `backend/access.log`)
- Swagger: `swagger-jsdoc` + `swagger-ui-express`

### Frontend

- React (Vite)
- Axios for API calls

## High-level architecture

1. React UI calls the REST API using Axios.
2. Express API authenticates via JWT (`Authorization: Bearer <token>`).
3. `protect` middleware attaches the authenticated user to `req.user`.
4. Controllers apply **RBAC** and **ownership checks** before returning/modifying data.
5. MongoDB persists Users and Tasks.

## Security details (implemented)

- **Hashed passwords**: User passwords are hashed using `bcryptjs` in a Mongoose `pre('save')` hook.
- **JWT auth**: Login returns a JWT that includes `id` and `role` in the payload and expires in 1 day.
- **NoSQL injection protection**: `express-mongo-sanitize` strips suspicious Mongo operators from input.
- **XSS protection**: `xss-clean` sanitizes user input.
- **Secure headers**: `helmet` adds security-related HTTP headers.
- **CORS enabled**: `cors()` is enabled (open by default for local development).

## RBAC rules (how authorization works)

- **Admin vs User task visibility**:
	- Admin: can fetch all tasks.
	- User: can fetch only tasks where `task.user === req.user._id`.
- **Task updates/deletes**:
	- Allowed if the current user is the **owner** of the task, OR the user has role `admin`.

Note: An `admin` middleware exists, but task-level authorization is primarily enforced in the task controller (ownership checks + role checks).

## Data models

### User

- `name` (required)
- `email` (required, unique)
- `password` (required, hashed)
- `role` (`user` | `admin`, default: `user`)

### Task

- `user` (required, references User)
- `title` (required)
- `description` (optional)
- `status` (`pending` | `completed`, default: `pending`)

## API base URLs

- API base: `http://localhost:5000/api/v1`
- Swagger UI: `http://localhost:5000/api-docs`

## Swagger documentation

Swagger is generated from route-level JSDoc blocks and served at `/api-docs`.

- Auth route docs: `POST /auth/register`, `POST /auth/login`
- Task route docs: `GET /tasks`, `POST /tasks`, `PUT /tasks/{id}`, `DELETE /tasks/{id}`

## Routes overview

### Auth

- `POST /api/v1/auth/register`
	- Validates: name, email, password
	- Creates the user (role may be provided for demo purposes)
	- Returns user info + a friendly “please log in” message
- `POST /api/v1/auth/login`
	- Validates: email, password
	- Returns user info + JWT token

### Tasks (protected)

All task routes require the header:

`Authorization: Bearer <JWT>`

- `GET /api/v1/tasks`
	- User sees own tasks; Admin sees all tasks
- `POST /api/v1/tasks`
	- Creates a task owned by the authenticated user
- `PUT /api/v1/tasks/:id`
	- Update task fields (commonly used to toggle `status`)
	- Only owner or admin allowed
- `DELETE /api/v1/tasks/:id`
	- Only owner or admin allowed

## Frontend behavior

- Simple UI for Register/Login and task CRUD.
- Register creates an account; then you log in to receive a JWT.

Optional: set a frontend environment variable to point to a different backend.

- `VITE_API_URL=http://localhost:5000/api/v1`

## Local Setup (Windows/macOS/Linux)

### 1) Install dependencies

Backend dependencies are defined in the root `package.json`:

```bash
git clone https://github.com/Dikshant005/Primetrade.ai-assignment.git
cd Primetrade.ai assignment
npm install
cd frontend && npm install
```

### 2) Environment variables

Create a `.env` file in the `backend` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
```

### 3) Run the app

Start backend (from the project root):

```bash
npm start
```

Start frontend:

```bash
cd frontend
npm run dev
```

Open:

- Frontend: http://localhost:5173
- Swagger UI: http://localhost:5000/api-docs

## Example requests (cURL)

### Register

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
	-H "Content-Type: application/json" \
	-d "{\"name\":\"Demo User\",\"email\":\"demo@example.com\",\"password\":\"password123\",\"role\":\"user\"}"
```

### Login

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
	-H "Content-Type: application/json" \
	-d "{\"email\":\"demo@example.com\",\"password\":\"password123\"}"
```

### Create a task

```bash
curl -X POST http://localhost:5000/api/v1/tasks \
	-H "Content-Type: application/json" \
	-H "Authorization: Bearer <TOKEN>" \
	-d "{\"title\":\"Ship Primetrade assignment\",\"description\":\"Add RBAC + Swagger\"}"
```

## Logging

- Requests are logged using `morgan` in the `combined` format.
- Logs are written to `backend/access.log`.

## Project structure

```text
backend/
	config/
		db.js
		swagger.js
	controllers/
		authController.js
		taskController.js
	middleware/
		authMiddleware.js
	models/
		task.js
		user.js
	routes/
		authRoutes.js
		taskRoutes.js
	access.log
	server.js

frontend/
	src/
		App.jsx
		main.jsx
	vite.config.js
```

## Troubleshooting

- **401 Not authorized, no token**: Add `Authorization: Bearer <token>` to task requests.
- **Swagger shows no endpoints**: Ensure route files include JSDoc blocks and `backend/config/swagger.js` points to `./routes/*.js`.
- **Mongo connection error**: Verify `MONGO_URI` and that MongoDB is reachable.
- **Frontend can’t call backend**: Confirm `VITE_API_URL` (or default) points to `http://localhost:5000/api/v1`.

## Notes / production hardening ideas

- Restrict who can create admin users (registration currently allows `role` for demo convenience).
- Add rate limiting, refresh tokens, and token rotation.
- Add pagination/filtering for task listing.
- Add centralized error handler middleware for consistent API error shapes.
