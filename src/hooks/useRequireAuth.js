import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/** requireAuth(fn) -> handler that runs fn only for logged-in users, otherwise sends them to Login. */
export default function useRequireAuth() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return (action) =>
    (...args) => {
      if (!isAuthenticated) {
        toast.error("Please log in to continue.");
        navigate("/login", { state: { from: location.pathname + location.search } });
        return;
      }
      return action(...args);
    };
}
