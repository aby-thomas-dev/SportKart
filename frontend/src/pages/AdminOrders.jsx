import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  Chip,
  MenuItem,
  Select,
  Button,
} from "@mui/material";

import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import { getAdmin, API_BASE, adminAuthHeaders } from "../api";

import "./AdminOrders.css";

export default function AdminOrders() {
  const navigate = useNavigate();
  const admin = getAdmin();

  const [orders, setOrders] = useState([]);
  const [expanded, setExpanded] = useState(null);

  /* ================= AUTH GUARD ================= */
  useEffect(() => {
    if (!admin || admin.role !== "admin") {
      navigate("/admin-login", { replace: true });
    }
  }, [admin, navigate]);

  /* ================= LOAD ORDERS ================= */
  useEffect(() => {
    fetch(`${API_BASE}/admin/orders/`, {
      headers: adminAuthHeaders(),
    })
      .then((res) => res.json())
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setOrders([]));
  }, []);

  const updateStatus = async (orderId, status) => {
    await fetch(`${API_BASE}/admin/orders/`, {
      method: "PATCH",
      headers: adminAuthHeaders(),
      body: JSON.stringify({ order_id: orderId, status }),
    });

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  };

  if (!admin) return null;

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
      <main className="admin-orders-root">
        <Box className="admin-orders-header">
          <ReceiptLongIcon />
          <Typography variant="h4">Orders Management</Typography>
        </Box>

        <Box className="admin-orders-list">
          {orders.map((order) => (
            <Card key={order.id} className="order-card">
              <CardContent>
                <Box className="order-row">
                  <div>
                    <Typography className="order-id">
                      Order #{order.id}
                    </Typography>
                    <Typography className="order-user">
                      {order.user}
                    </Typography>
                  </div>

                  <Typography className="order-total">
                    ₹{order.total}
                  </Typography>

                  <Chip
                    label={order.payment_status}
                    color="success"
                    size="small"
                  />

                  <Select
                    size="small"
                    value={order.status}
                    onChange={(e) =>
                      updateStatus(order.id, e.target.value)
                    }
                  >
                    <MenuItem value="Pending">Pending</MenuItem>
                    <MenuItem value="Shipped">Shipped</MenuItem>
                    <MenuItem value="Delivered">Delivered</MenuItem>
                  </Select>

                  <Typography className="order-date">
                    {new Date(order.created_at).toLocaleString("en-IN")}
                  </Typography>

                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() =>
                      setExpanded(
                        expanded === order.id ? null : order.id
                      )
                    }
                  >
                    {expanded === order.id ? "Hide" : "View"}
                  </Button>
                </Box>

                {/* ================= ORDER ITEMS ================= */}
                {expanded === order.id && (
                  <Box className="order-items">
                    {order.items.map((item, i) => (
                      <Card key={i} className="order-item-card">
                        <img
                          src={
                            item.image?.startsWith("http")
                              ? item.image
                              : `${API_BASE}${item.image}`
                          }
                          alt={item.name}
                          onError={(e) => {
                            e.target.src =
                              "https://via.placeholder.com/72x72?text=No+Image";
                          }}
                        />

                        <div>
                          <strong>{item.name}</strong>
                          <p>Qty: {item.qty}</p>
                          <p>₹{item.price}</p>
                        </div>
                      </Card>
                    ))}
                  </Box>
                )}
              </CardContent>
            </Card>
          ))}
        </Box>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="user-footer">
        © 2026 <span>SportKart</span>. All rights reserved.
      </footer>
    </>
  );
}
