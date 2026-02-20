import {
  Link,
  Outlet,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useState } from "react";
import "./App.css";

/* ================= AUTH HELPERS ================= */
const isLoggedIn = () => !!localStorage.getItem("user");

const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

/* ================= USER GUARD ================= */
export function ProtectedRoute({ children }) {
  return isLoggedIn() ? children : <Navigate to="/login" replace />;
}

/* ================= ADMIN GUARD ================= */
export function AdminRoute({ children }) {
  const admin = localStorage.getItem("admin");

  // ✅ FIX: router uses /admin-login (NOT /admin/login)
  if (!admin) {
    return <Navigate to="/admin-login" replace />;
  }

  try {
    const parsed = JSON.parse(admin);
    return parsed.role === "admin" && (parsed.token || parsed.access) ? (
      children
    ) : (
      <Navigate to="/admin-login" replace />
    );
  } catch {
    return <Navigate to="/admin-login" replace />;
  }
}

/* ================= APP LAYOUT ================= */
export default function App() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();

  // ✅ FIX: treat ALL admin pages correctly
  const isAdminPage =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/admin-login") ||
    location.pathname.startsWith("/admin-register");

  const logout = () => {
    localStorage.removeItem("user");
    setOpen(false);
    navigate("/login");
  };

  return (
    <>
      {/* ================= USER NAVBAR ================= */}
      {!isAdminPage && (
        <header className="navbar">
          <div className="nav-left">
            <span className="logo">🏀 SportKart</span>
          </div>

          <nav className="nav-links">
            {/* HOME */}
            <Link
              to="/"
              className={location.pathname === "/" ? "active" : ""}
            >
              Home
            </Link>

          {/* PRODUCTS (ONLY AFTER LOGIN) */}
{isLoggedIn() && (
  <Link
    to="/products"
    className={location.pathname.startsWith("/products") ? "active" : ""}
  >
    Products
  </Link>
)}

            {/* CONTACT */}
            <Link
              to="/contact"
              className={location.pathname === "/contact" ? "active" : ""}
            >
              Contact
            </Link>

            {/* AUTH SECTION */}
            {!isLoggedIn() ? (
              <Link to="/login" className="login-btn">
                Login
              </Link>
            ) : (
              <div className="user-wrapper">
                <div
                  className="user-circle"
                  onClick={() => setOpen((p) => !p)}
                >
                  {user?.email?.[0]?.toUpperCase()}
                </div>

                {open && (
                  <div className="user-sidebar">
                    <button onClick={() => navigate("/products")}>
                      Products
                    </button>
                    <button onClick={() => navigate("/orders")}>
                      My Orders
                    </button>
                    <button onClick={() => navigate("/cart")}>
                      My Cart
                    </button>
                    <button className="logout-btn" onClick={logout}>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </nav>
        </header>
      )}

      {/* ================= PAGE CONTENT ================= */}
      <Outlet />

      {/* ================= FOOTER ================= */}
      {!isAdminPage && (
        <footer className="footer">
          © 2026 SportKart. All rights reserved.
        </footer>
      )}
    </>
  );

}


