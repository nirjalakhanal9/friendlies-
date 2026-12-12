import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

export default function GuestRoute({ children }) {
  const { user } = useAuth();
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}
