import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ProtectedLayout, AdminRoute } from './components/ProtectedLayout';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import WorkspaceSetupPage from './pages/WorkspaceSetupPage';
import MainDashboard from './pages/MainDashboard';
import ProjectsListPage from './pages/ProjectsListPage';
import CreateProjectPage from './pages/CreateProjectPage';
import ProjectDetailsPage from './pages/ProjectDetailsPage';
import ProjectKanbanPage from './pages/ProjectKanbanPage';
import TaskListPage from './pages/TaskListPage';
import CreateTaskPage from './pages/CreateTaskPage';
import EditTaskPage from './pages/EditTaskPage';
import TaskDetailsPage from './pages/TaskDetailsPage';
import TeamMembersPage from './pages/TeamMembersPage';
import ActivityFeedPage from './pages/ActivityFeedPage';
import MilestonesPage from './pages/MilestonesPage';
import CalendarDeadlinesPage from './pages/CalendarDeadlinesPage';
import NotificationsPage from './pages/NotificationsPage';
import UserProfilePage from './pages/UserProfilePage';
import AdminManagementPage from './pages/AdminManagementPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected Routes inside Main Dashboard Layout */}
            <Route element={<ProtectedLayout />}>
              <Route path="/dashboard" element={<MainDashboard />} />
              <Route path="/workspaces" element={<WorkspaceSetupPage />} />
              <Route path="/projects" element={<ProjectsListPage />} />
              <Route path="/projects/create" element={<CreateProjectPage />} />
              <Route path="/projects/:id" element={<ProjectDetailsPage />} />
              <Route path="/kanban" element={<ProjectKanbanPage />} />
              <Route path="/tasks" element={<TaskListPage />} />
              <Route path="/tasks/create" element={<CreateTaskPage />} />
              <Route path="/tasks/:id" element={<TaskDetailsPage />} />
              <Route path="/tasks/:id/edit" element={<EditTaskPage />} />
              <Route path="/team" element={<TeamMembersPage />} />
              <Route path="/activity" element={<ActivityFeedPage />} />
              <Route path="/milestones" element={<MilestonesPage />} />
              <Route path="/calendar" element={<CalendarDeadlinesPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/profile" element={<UserProfilePage />} />

              {/* Admin Protected Center */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminManagementPage />
                  </AdminRoute>
                }
              />
            </Route>

            {/* 404 Not Found Page */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
