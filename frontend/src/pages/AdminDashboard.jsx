import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

import InventoryIcon from "@mui/icons-material/Inventory";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import StarRateIcon from "@mui/icons-material/StarRate";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import LogoutIcon from "@mui/icons-material/Logout";

import { getAdmin } from "../api";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const admin = getAdmin();

  /* ================= AUTH GUARD ================= */
  useEffect(() => {
    if (!admin || admin.role !== "admin") {
      navigate("/admin-login", { replace: true });
    }
  }, [admin, navigate]);

  if (!admin || admin.role !== "admin") {
    return null; // prevents UI flash
  }

  const logout = () => {
    localStorage.removeItem("admin");
    navigate("/admin-login");
  };

  return (
    <>
      {/* ================= HEADER ================= */}
      <header className="user-header">
        <div className="header-inner">
          <div className="header-left">
            <span className="logo-icon">🛒</span>
            <span className="logo-text">SportKart</span>
            <span className="logo-sub">Admin Dashboard</span>
          </div>

          <div className="admin-profile">
            <Avatar className="admin-avatar">
              {admin.email?.[0]?.toUpperCase()}
            </Avatar>
            <div>
              <span className="admin-role">Administrator</span>
            </div>
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main className="admin-home">
        <section className="admin-welcome">
          <h1 className="admin-title">Welcome back, Admin 👋</h1>
        </section>

        <Box className="admin-card-row">
          <AdminCard
            icon={<InventoryIcon />}
            label="Manage Products"
            onClick={() => navigate("/admin/products")}
          />

          <AdminCard
            icon={<ReceiptLongIcon />}
            label="Manage Orders"
            onClick={() => navigate("/admin/orders")}
          />

          <AdminCard
            icon={<PeopleAltIcon />}
            label="Manage Users"
            onClick={() => navigate("/admin/users")}
          />

          {/* ✅ ONLY CHANGE IS HERE */}
          <AdminCard
  icon={<StarRateIcon />}
  label="Manage Reviews"
  onClick={() => navigate("/admin/reviews")}
 />


          <AdminCard
            icon={<MailOutlineIcon />}
            label="View Messages"
            onClick={() => navigate("/admin/messages")}
          />

          <AdminCard
            icon={<LogoutIcon />}
            label="Logout"
            danger
            onClick={logout}
          />
        </Box>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="user-footer">
        © 2026 <span>SportKart</span>. All rights reserved.
      </footer>
    </>
  );
}

/* ================= CARD ================= */
function AdminCard({ icon, label, danger = false, onClick }) {
  return (
    <Card
      className={`admin-card ${danger ? "danger" : ""}`}
      onClick={onClick}
      sx={{ cursor: "pointer" }}
    >
      <CardContent className="card-content">
        <div className={`icon-wrapper ${danger ? "danger" : ""}`}>
          {icon}
        </div>
        <Typography className="card-label">{label}</Typography>
      </CardContent>
    </Card>
  );
}
