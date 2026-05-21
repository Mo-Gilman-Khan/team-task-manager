# TaskSync - Full-Stack Team Task Manager

TaskSync is a premium, responsive team task manager web application designed with a modern glassmorphic aesthetic. It enables administrators to create projects, invite team members, assign tasks, and track statuses using interactive Kanban boards, supported by role-based access control and unified workspace dashboards.

## Features

- **🚀 Authentication & RBAC**: Real-time sign-up and login using JWT. Users hold specific roles within projects (Admin vs. Member).
- **📋 Projects & Teams**: Admins can create projects and invite registered users, managing their project role.
- **⚡ Interactive Kanban Board**: View and move tasks across columns (Todo, In Progress, Done). Admins hold permissions to create, edit task details, and delete tasks, while members can update status fields.
- **📊 Real-time Dashboard**: Consolidated counts of active projects, assigned tasks, completed items, and overdue alert lists.
- **✨ Premium UI**: Modern deep-slate theme with glowing gradients, responsive grids, sleek scrollbars, and fluid animations.

---

## Pre-seeded Credentials (Demo)

The database automatically seeds on first launch. You can log in with any of these pre-configured accounts:

### 1. Project Admin
- **Email**: `admin@taskmanager.com`
- **Password**: `password123`

### 2. Project Member 1
- **Email**: `member1@taskmanager.com`
- **Password**: `password123`

### 3. Project Member 2
- **Email**: `member2@taskmanager.com`
- **Password**: `password123`

---

## Getting Started

### 📋 Prerequisites
- **Node.js** (v16.0 or higher recommended)
- **NPM** (v8.0 or higher)

### ⚙️ Quick Installation

1. Navigate to the project root:
   ```bash
   cd team-task-manager
   ```
2. Install all dependencies for the Workspace, Backend, and Frontend:
   ```bash
   npm run install-all
   ```

### ⚡ Running the Application

You can launch both the frontend and backend servers simultaneously with a single command from the project root:

```bash
npm run dev
```

This starts:
- **Backend (Express + SQLite)**: `http://localhost:5000`
- **Frontend (Vite + React)**: `http://localhost:5173` (or the next available port)

---

## Project Structure

```text
team-task-manager/
├── package.json          # Root scripts to start backend/frontend
├── README.md             # Running & deployment instructions
├── backend/
│   ├── database.sqlite   # Auto-created database file
│   ├── server.js         # Entry point
│   ├── config/           # Database configuration & seeding logic
│   ├── controllers/      # Route controllers (Auth, Project, Task, Dashboard)
│   ├── middleware/       # JWT auth & RBAC validation middleware
│   └── models/           # Sequelize Schemas (User, Project, Task, ProjectMember)
└── frontend/
    ├── src/
    │   ├── main.jsx      # Entrypoint script
    │   ├── App.jsx       # Root SPA layout & view controller
    │   ├── index.css     # Global CSS design system & glassmorphism components
    │   ├── pages/        # Dashboard, ProjectsList, ProjectDetails, AuthPage
    │   └── utils/        # API client and auth tokens
```

---

## Deployment to Railway

The application is structured to be deployed easily on Railway:

1. **Database**: The app uses SQLite by default, which is self-contained. For production deployments, SQLite can write to a persistent volume, or you can switch `dialect: 'sqlite'` in `backend/config/db.js` to a PostgreSQL configuration provided by Railway.
2. **Start Command**: The root `package.json` contains a `"start"` script that runs the backend Express server, which can be configured to serve the built frontend static files or act as a standalone API service.
