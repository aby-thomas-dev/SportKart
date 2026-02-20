import { Outlet, Navigate } from "react-router-dom";

export default function AdminLayout() {
  const admin = localStorage.getItem("admin");

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  try {
    const parsed = JSON.parse(admin);

    if (!parsed.token || parsed.role !== "admin") {
      return <Navigate to="/admin/login" replace />;
    }
  } catch {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}
