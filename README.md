<img src="client/public/flowpilot_logo.png" width="96" alt="" />

# Flow-Pilot

**[Open the live app](https://taskflow-ecru-nine.vercel.app) · [Check API health](https://taskflow-ecru-nine.vercel.app/api/health) · [Run locally](#run-locally)**

Flow-Pilot is a MERN application for teams that manage work across multiple projects. A project owner can assign a task, a teammate can move it through review on a Kanban board, and both can discuss the work on the task itself.

Each project has its own team and permissions. The same person can manage a website launch and contribute as a member on a separate project.

## Try a team workflow

Use two browser profiles to keep the sessions separate. Use fictional project data on the public demo.

1. **Owner** — Register an account and create a project called **Storefront launch**. The creator becomes its owner.
2. **Member** — Register a second account in the other profile.
3. **Owner** — Open **Team Members**, add the second account as a Member, and assign it a high-priority task called **Test mobile checkout**.
4. **Member** — Open **My Tasks**, find the assignment, and move it from **Todo** to **In Progress** on the project board. Add a comment describing the test result.
5. **Owner** — Refresh the board to verify the saved status. Open the task to read the comment.

To check permissions, create a second task assigned to the owner. The member should be able to read it but cannot change its status.

## Project permissions

| Action                                    |  Owner   |           Manager           |       Member        |
| ----------------------------------------- | :------: | :-------------------------: | :-----------------: |
| View project tasks and post comments      |   Yes    |             Yes             |         Yes         |
| Change task status                        | Any task |          Any task           | Assigned tasks only |
| Create, edit, assign and delete tasks     |   Yes    |             Yes             |         No          |
| Update project details                    |   Yes    |             Yes             |         No          |
| Add or remove team members                |   Yes    | Yes, with role restrictions |         No          |
| Change member roles or delete the project |   Yes    |             No              |         No          |

The [permission map](server/src/constants/permissions.js) defines role permissions. [Task middleware](server/src/middleware/taskMiddleware.js) checks whether a task belongs to the project and whether the user can change its status.

## How it works

| Layer      | Tools                                             | Responsibility                                                        |
| ---------- | ------------------------------------------------- | --------------------------------------------------------------------- |
| Web client | React, Vite, Tailwind CSS, Redux Toolkit, dnd-kit | Dashboard, task filters, personal assignments and drag-and-drop board |
| API        | Node.js, Express, Zod                             | Request validation, authentication and project access checks          |
| Data       | MongoDB Atlas, Mongoose                           | Projects, memberships, assignments, comments and task statistics      |

- **Project creation** uses a [MongoDB transaction](server/src/services/projectService.js) to save the project and its owner membership together. If either write fails, both roll back.
- **Session restoration** uses an HTTP-only JWT cookie. On refresh, the client calls `GET /api/auth/me` to identify the signed-in user.
- **Task tracking** supports four priorities, due dates and the workflow **Todo → In Progress → In Review → Completed**. **My Tasks** collects assignments across projects.

## Run locally

Use Node.js 24, npm, Git and a MongoDB Atlas development database or a local MongoDB replica set. Project creation requires transaction support. Keep your development data separate from production.

### 1. Install dependencies

Run the following commands in PowerShell.

```powershell
git clone https://github.com/luckydamami/Task-Management-System.git Flow-Pilot
Set-Location Flow-Pilot
npm --prefix server install
npm --prefix client install
```

### 2. Configure the environment

Create `client/.env` with the local API base URL.

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Create `server/.env` and replace the placeholder values with your own credentials. For Atlas, allow your current IP and use the connection string for your cluster.

```dotenv
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/flowpilot_dev?retryWrites=true&w=majority
JWT_SECRET=<replace-with-generated-secret>
JWT_EXPIRES_IN=7d
COOKIE_EXPIRES_IN=7
COOKIE_CROSS_SITE=false
```

Generate a random JWT secret locally and paste the output into `server/.env`.

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Keep both `.env` files out of Git. Never put database credentials or signing secrets in a `VITE_` variable.

### 3. Start both services

Open two terminals at the repository root.

**Terminal 1 — API**

```powershell
npm --prefix server run dev
```

**Terminal 2 — Web client**

```powershell
npm --prefix client run dev
```

Visit [localhost:5173](http://localhost:5173) and register a user. If Vite selects a different port, update `CLIENT_URL` and restart the API.

### 4. Verify the setup

```powershell
Invoke-RestMethod http://localhost:5000/api/health
npm --prefix client run lint
npm --prefix client run build
```

The health response should contain `success: true` and `status: healthy`. Run the team workflow above to verify database writes and permissions.

## API examples

Use `http://localhost:5000/api` as the local base URL. In Postman, sign in and keep cookies enabled for subsequent requests.

| Method | Path                                          | Purpose                                 |
| ------ | --------------------------------------------- | --------------------------------------- |
| POST   | `/auth/login`                                 | Start a session with email and password |
| GET    | `/auth/me`                                    | Restore the current session             |
| GET    | `/projects`                                   | List accessible projects                |
| GET    | `/projects/:projectId/members`                | View the team                           |
| POST   | `/projects/:projectId/tasks`                  | Create a task                           |
| PATCH  | `/projects/:projectId/tasks/:taskId/status`   | Move a task between columns             |
| GET    | `/projects/:projectId/tasks/stats`            | Read project task statistics            |
| GET    | `/tasks/my-tasks`                             | List personal assignments               |
| GET    | `/projects/:projectId/tasks/:taskId/comments` | Read a task discussion                  |

See the [Express routes](server/src/routes) for the full API and the [Zod validators](server/src/validators) for request schemas.

## Deployment

The [Vercel configuration](client/vercel.json) forwards `/api/*` to Render before applying the React Router fallback. The browser sends API requests to the same origin as the frontend.

| Platform | Root     | Build           | Runtime                               |
| -------- | -------- | --------------- | ------------------------------------- |
| Vercel   | `client` | `npm run build` | Serve `dist` with `VITE_API_URL=/api` |
| Render   | `server` | `npm install`   | `npm start` with the platform port    |

For your own deployment, replace the Render hostname in `client/vercel.json` with your API host. Otherwise, your frontend will send requests to the original deployment. On Render, set `CLIENT_URL` to your exact HTTPS frontend origin, `NODE_ENV=production` and `COOKIE_CROSS_SITE=false` for this proxy setup. Configure a separate production database URI and JWT secret.

---

Built by [Lucky Damami](https://github.com/luckydamami).
