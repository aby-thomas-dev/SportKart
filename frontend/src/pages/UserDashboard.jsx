import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./UserDashboard.css";

const UserDashboard = () => {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await axios.get(
          "http://localhost:8000/accounts/api/dashboard/",
          { withCredentials: true }
        );
        setUser(res.data.user);
        setOrders(res.data.orders);
      } catch {
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate]);

  if (loading) return <div className="loader">Loading...</div>;

  return (
    <div className="dashboard-bg">
      <div className="dashboard-card">

        <div className="dashboard-header">
          <h2>Welcome, {user.username} 👋</h2>
          <button className="logout-btn" onClick={() => navigate("/logout")}>
            Logout
          </button>
        </div>

        <div className="stats">
          <div className="stat-box">
            <h3>{orders.length}</h3>
            <p>Total Orders</p>
          </div>

          <div className="stat-box">
            <h3>{orders.filter(o => o.status === "Pending").length}</h3>
            <p>Pending Orders</p>
          </div>

          <div className="stat-box">
            <h3>
              ₹{orders.reduce((sum, o) => sum + o.total_price, 0)}
            </h3>
            <p>Total Spent</p>
          </div>
        </div>

        <h3 className="section-title">My Orders</h3>

        {orders.length ? (
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>₹{order.total_price}</td>
                  <td className={`status ${order.status}`}>
                    {order.status}
                  </td>
                  <td>{order.created_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty-text">No orders yet.</p>
        )}

      </div>
    </div>
  );
};

export default UserDashboard;
