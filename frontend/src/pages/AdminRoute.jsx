import { Navigate } from "react-router-dom";
import { getAdmin } from "../api";

export default function AdminRoute({ children }) {
  const admin = getAdmin();

  // If admin is missing or not valid
  if (!admin || admin.role !== "admin" || !admin.token) {
    return <Navigate to="/admin-login" replace />;
  }

  return children;
}
