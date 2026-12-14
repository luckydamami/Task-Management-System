import { Navigate, Outlet } from "react-router-dom";
import { ROUTES } from "../constants/routes.js";

function PublicRoute({ isAuthenticated }) {
  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return <Outlet />;
}

export default PublicRoute;
