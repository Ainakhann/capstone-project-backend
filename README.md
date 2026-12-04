# TaskFlow – Project Management & Team Collaboration Platform

TaskFlow is a modern, modular, full-stack web application designed for engineering teams to plan sprints, track deliverables on Kanban boards, collaborate via comments, manage milestones, and visualize real-time project health.

This project was built for a **Full-Stack Web Development Capstone Project (BCA)**.

---

## 🛠 Technology Stack

### Frontend
- **React.js (v19)** with **Vite** bundler
- **React Router (v7)** for client-side protected routing
- **Axios** for REST API communication
- **Lucide React** for modern SaaS iconography
- **Custom CSS3 Design System** (Plus Jakarta Sans typography, slate palette, responsive flex & grid)

### Backend
- **Node.js** & **Express.js** REST API
- **JWT (JSON Web Token)** for stateless user authentication
- **bcryptjs** for 10-round salted password hashing
- **Role-based Authorization Middleware** (`Admin`, `Project Manager`, `Team Member`)
- **Activity & Notification Loggers**

### Database
- **MongoDB** & **Mongoose ODM**
- Collections: `users`, `workspaces`, `projects`, `tasks`, `milestones`, `comments`, `activities`, `notifications`

---

## 👥 User Roles & Permissions

| Role | Permissions & Access Scope |
| :--- | :--- |
| **Admin / Workspace Owner** | Full system control: create/manage workspaces, add/remove members, assign roles, create/archive/delete projects, manage all tasks, view administrative overview and role matrices. |
| **Project Manager** | Lead assigned projects: create projects, assign tasks to members, set deadlines and priorities, create project milestones, post comments, update statuses. |
| **Team Member** | View assigned projects and tasks, advance assigned task status (To Do → In Progress → Review → Done), add comments, inspect milestone deadlines. |

---

## 🚀 Quick Start Guide

### Prerequisites
1. **Node.js** (v18+)
2. **MongoDB** running locally on default port `27017` (e.g. `mongodb://localhost:27017/taskflow_db`)

### Step 1: Backend Setup
```bash
cd backend
npm install
npm run seed       # Seeds demo users, workspaces, projects, milestones, tasks, and notifications
npm start          # Runs server on http://localhost:5000
```

### Step 2: Frontend Setup
In a separate terminal:
```bash
cd frontend
npm install
npm run dev        # Launches Vite dev server on http://localhost:5173
```

Now open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔑 Demo Accounts for Faculty & Viva Evaluation

The database seed provides instant pre-configured test credentials for all three required roles:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin / Owner** | `admin@taskflow.com` | `password123` |
| **Project Manager** | `pm@taskflow.com` | `password123` |
| **Team Member** | `dev@taskflow.com` | `password123` |

*Tip: The login page includes 1-click demo login buttons for quick examiner testing.*

---

## 📑 22 Implemented Functional Pages & Views

1. **Landing Page** (`/`): Product hero, feature showcase, and fast demo credentials.
2. **Register Page** (`/register`): User account creation with role selection and form validation.
3. **Login Page** (`/login`): JWT token issue, error handling, and 1-click test fill.
4. **Workspace Setup Page** (`/workspaces`): Create new workspace, switch active workspace, or join via 6-digit code.
5. **Main Dashboard** (`/dashboard`): Real MongoDB statistics (Total/Active/Completed projects, overdue tasks, progress bars, recent activities).
6. **Projects List Page** (`/projects`): Grid of permitted projects with completion percentages and active/archived toggle.
7. **Create Project Page** (`/projects/create`): Initiative definition, PM assignment, member checklist, and color picker.
8. **Project Details Page** (`/projects/:id`): Project overview, progress ribbon, team roster, inline edit/archive controls.
9. **Project Kanban Board** (`/kanban`): Interactive 4-column board (To Do, In Progress, Review, Done) with drag & drop and dropdown status sync.
10. **Project Task List** (`/tasks`): Comprehensive table view with live filters (project, status, priority, title search).
11. **Create Task Page** (`/tasks/create`): Task form with priority, milestone linkage, labels, attachments, and assignees.
12. **Edit Task Page** (`/tasks/:id/edit`): Modify task title, description, priority, and resource links.
13. **Task Details Page** (`/tasks/:id`): Deep task inspection, due date, status quick-switcher, and threaded comments.
14. **Team Members Page** (`/team`): Workspace team roster, email invites, and role promotion/demotion.
15. **Activity Feed Page** (`/activity`): Chronological audit trail of all team actions.
16. **Milestones Page** (`/milestones`): Sprint checkpoints with completion toggle.
17. **Calendar / Upcoming Deadlines Page** (`/calendar`): Approaching task and milestone due dates with overdue highlights.
18. **Notifications Page** (`/notifications`): In-app alerts for assignments and status updates with "Mark all as read".
19. **User Profile Page** (`/profile`): User bio, title, department, and role switch simulator for viva evaluation.
20. **Workspace Settings Page** (`/workspaces`): Edit organization details and inspect join codes.
21. **Admin Management Page** (`/admin`): Restricted admin center with role breakdown, project counts, and security matrices.
22. **Not Found Page** (`*`): 404 handler with return-to-dashboard navigation.

---

## 🧪 Verification & Testing

An end-to-end API test script is provided in `backend/test-e2e.js`:
```bash
node backend/test-e2e.js
```
It tests:
- API health check
- JWT authentication for Admin and Team Member
- Live MongoDB metric calculations
- Project retrieval
- Task creation & persistence
- Kanban status updates
- Threaded commenting
- Backend role authorization checks (HTTP 403 enforcement)
