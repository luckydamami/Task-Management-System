import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ROUTES } from "../constants/routes.js";

function ProtectedRoute({ isAuthenticated }) {
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
