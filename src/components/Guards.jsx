import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function ProtectedRoute({ children }) {
  const { isAuth } = useAuth();
  const loc = useLocation();
  return isAuth ? children : <Navigate to="/login" state={{ from: loc.pathname }} replace />;
}

export function GuestRoute({ children }) {
  const { isAuth } = useAuth();
  return isAuth ? <Navigate to="/" replace /> : children;
}
