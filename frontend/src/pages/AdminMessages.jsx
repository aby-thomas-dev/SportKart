import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar } from "@mui/material";
import { API_BASE, adminAuthHeaders, getAdmin } from "../api";
import "./AdminMessages.css";

export default function AdminMessages() {
  const navigate = useNavigate();
  const admin = getAdmin();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= AUTH GUARD ================= */
  useEffect(() => {
    if (!admin || admin.role !== "admin") {
      navigate("/admin-login", { replace: true });
    }
  }, [admin, navigate]);

  /* ================= FETCH MESSAGES ================= */
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await fetch(`${API_BASE}/admin/contact/messages/`, {
          headers: adminAuthHeaders(),
        });

        if (!res.ok) throw new Error("Failed to fetch messages");

        const data = await res.json();
        setMessages(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setMessages([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, []);

  if (!admin || admin.role !== "admin") {
    return null;
  }

  return (
    <>
      {/* ================= HEADER (Same as AdminDashboard) ================= */}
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

      {/* ================= MAIN CONTENT ================= */}
      <main className="messages-main">
        <div className="messages-page-header">
          <h1 className="messages-page-title">Contact Messages</h1>
          <p className="messages-page-subtitle">
            {loading ? "Loading..." : `${messages.length} message${messages.length !== 1 ? 's' : ''} received`}
          </p>
        </div>

        <div className="admin-messages-page">
          {loading ? (
            <div className="admin-loading">
              <div className="loading-spinner"></div>
              <p>Loading messages...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="admin-empty">
              <div className="admin-empty-icon">📭</div>
              <div className="admin-empty-title">No messages yet</div>
              <div className="admin-empty-text">
                When customers send you messages, they will appear here.
              </div>
            </div>
          ) : (
            <div className="admin-messages-list">
              {messages.map((msg) => (
                <div className="admin-message-card" key={msg.id}>
                  <div className="admin-message-header">
                    <div className="admin-message-header-left">
                      <h4>{msg.name}</h4>
                      <a
                        href={`mailto:${msg.email}`}
                        className="admin-message-email"
                      >
                        {msg.email}
                      </a>
                    </div>
                    <span className="admin-message-date">
                      {new Date(msg.created_at).toLocaleDateString('en-US', {
                        month: '2-digit',
                        day: '2-digit',
                        year: 'numeric'
                      })}
                    </span>
                  </div>

                  <div className="admin-message-subject">{msg.subject}</div>

                  <div className="admin-message-body">{msg.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* ================= FOOTER (Same as AdminDashboard) ================= */}
      <footer className="user-footer">
        © 2026 <span>SportKart</span>. All rights reserved.
      </footer>
    </>
  );
}