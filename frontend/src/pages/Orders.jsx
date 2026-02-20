import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./Orders.css";
import { API_BASE, authHeaders } from "../api";

export default function Orders() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user"));

  const params = new URLSearchParams(location.search);
  const success = params.get("success");

  const [orders, setOrders] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  /* ================= LOGOUT (FIXED) ================= */
  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    navigate("/login");
  };

  /* ================= DATE FORMAT ================= */
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const d = new Date(dateString);
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });
  };

  /* ================= LOAD ORDERS ================= */
  useEffect(() => {
    let interval;
    let attempts = 0;

    const loadOrders = async () => {
      try {
        const res = await fetch(`${API_BASE}/orders/`, {
          headers: authHeaders(),
        });

        if (!res.ok) return;

        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);

        // stop polling once order appears
        if (success === "true" && data.length > 0) {
          clearInterval(interval);
          setSuccessMsg("");
        }
      } catch (err) {
        console.error("Order fetch failed", err);
      }
    };

    loadOrders();

    if (success === "true") {
      setSuccessMsg("🎉 Payment successful! Confirming your order...");

      interval = setInterval(() => {
        attempts++;
        loadOrders();

        if (attempts >= 10) {
          clearInterval(interval);
          setSuccessMsg("");
        }
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [location.search]);

  return (
    <>
      {/* HEADER */}
      <header className="main-header">
        <div className="header-inner">
          <div className="header-left">
            <span className="logo-icon">🛒</span>
            <span className="logo-text">SportKart</span>
          </div>

          <nav className="header-nav">
            <a href="/">Home</a>
            <a href="/products">Products</a>
            <a href="/contact">Contact</a>
            <a href="/cart">Cart</a>
            <a href="/orders" className="active">Orders</a>

            {user && (
              <div className="user-circle" onClick={() => setShowMenu(!showMenu)}>
                {user.email?.[0]?.toUpperCase()}
              </div>
            )}

            {showMenu && (
              <div className="profile-menu-box">
                <button onClick={() => navigate("/products")}>Products</button>
                <button onClick={() => navigate("/cart")}>My Cart</button>
                <button className="logout-btn" onClick={logout}>Logout</button>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* PAGE */}
      <div className="orders-layout">
        <section className="orders-page">
          <h1 className="orders-title">Your Orders</h1>

          {successMsg && <div className="order-success-msg">{successMsg}</div>}

          <div className="orders-table-wrapper">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>ORDER ID</th>
                  <th>TOTAL PRICE</th>
                  <th>PAYMENT</th>
                  <th>STATUS</th>
                  <th>DATE</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {orders.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center" }}>
                      No orders found
                    </td>
                  </tr>
                )}

                {orders.map((order) => (
                  <React.Fragment key={order.id}>
                    <tr>
                      <td>{order.id}</td>
                      <td>₹{order.total}</td>
                      <td>
                        <span className={`status ${order.payment_status?.toLowerCase()}`}>
                          {order.payment_status}
                        </span>
                      </td>
                      <td>
                        <span className={`order-status ${order.status?.toLowerCase()}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>{formatDate(order.date)}</td>
                      <td>
                        <button
                          className="view-btn"
                          onClick={() =>
                            setExpanded(expanded === order.id ? null : order.id)
                          }
                        >
                          {expanded === order.id ? "Hide" : "View"}
                        </button>
                      </td>
                    </tr>

                    {expanded === order.id && (
                      <tr className="expand-row">
                        <td colSpan="6">
                          <div className="items-wrapper">
                            {order.items.map((item, i) => (
                              <div className="item-card" key={i}>
                                <img
                                  src={
                                    item.image?.startsWith("/media")
                                      ? `http://127.0.0.1:8000${item.image}`
                                      : item.image
                                  }
                                  alt={item.name}
                                />
                                <div className="item-info">
                                  <strong>{item.name}</strong>
                                  <span>Qty: {item.qty}</span>
                                  <span>₹{item.price}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
