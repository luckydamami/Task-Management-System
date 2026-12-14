import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute.jsx";
import PublicRoute from "./PublicRoute.jsx";

import AuthLayout from "../layouts/AuthLayout.jsx";
import DashboardLayout from "../layouts/DashboardLayout.jsx";

import Login from "../pages/auth/Login.jsx";
import Register from "../pages/auth/Register.jsx";

import Dashboard from "../pages/dashboard/Dashboard.jsx";

import Projects from "../pages/projects/Projects.jsx";
import ProjectDetails from "../pages/projects/ProjectDetails.jsx";

import MyTasks from "../pages/tasks/MyTasks.jsx";
import NotFound from "../pages/NotFound.jsx";
import { useSelector } from "react-redux";

import { ROUTES } from "../constants/routes.js";

function AppRouter() {
  // Temporary authentication state for routing tests.
  // Replace with Redux authentication state in Step 8.4.

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  return (
    <Routes>
      {/* Root Redirect */}

      <Route
        path={ROUTES.HOME}
        element={
          <Navigate
            to={isAuthenticated ? ROUTES.DASHBOARD : ROUTES.LOGIN}
            replace
          />
        }
      />

      {/* Public Routes */}

      <Route element={<PublicRoute isAuthenticated={isAuthenticated} />}>
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.LOGIN} element={<Login />} />

          <Route path={ROUTES.REGISTER} element={<Register />} />
        </Route>
      </Route>

      {/* Protected Routes */}

      <Route element={<ProtectedRoute isAuthenticated={isAuthenticated} />}>
        <Route element={<DashboardLayout />}>
          <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />

          <Route path={ROUTES.PROJECTS} element={<Projects />} />

          <Route path={ROUTES.PROJECT_DETAILS} element={<ProjectDetails />} />

          <Route path={ROUTES.MY_TASKS} element={<MyTasks />} />
        </Route>
      </Route>

      {/* Not Found Route */}

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRouter;
