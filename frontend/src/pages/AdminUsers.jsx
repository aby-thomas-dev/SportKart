import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar } from "@mui/material";
import "./AdminUsers.css";

const API_BASE = "http://127.0.0.1:8000/api";

export default function AdminUsers() {
  const navigate = useNavigate();
  const admin = JSON.parse(localStorage.getItem("admin"));

  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  /* ================= AUTH GUARD ================= */
  useEffect(() => {
    if (!admin || admin.role !== "admin") {
      navigate("/admin-login", { replace: true });
    }
  }, [admin, navigate]);

  /* ================= LOAD USERS ================= */
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const token = admin?.access || admin?.token;
        const res = await fetch(`${API_BASE}/admin/users/`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();
        const safe = Array.isArray(data) ? data : [];

        setUsers(safe);
        setFilteredUsers(safe);
      } catch (err) {
        console.error(err);
        setUsers([]);
        setFilteredUsers([]);
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, [admin]);

  /* ================= SEARCH ================= */
  useEffect(() => {
    const value = search.toLowerCase();
    setFilteredUsers(
      users.filter((u) => u.email?.toLowerCase().includes(value))
    );
  }, [search, users]);

  /* ================= DELETE ================= */
  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user permanently?")) return;

    try {
      const token = admin?.access || admin?.token;
      await fetch(`${API_BASE}/admin/users/${id}/delete/`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const updated = users.filter((u) => u.id !== id);
      setUsers(updated);
      setFilteredUsers(updated);
    } catch {
      alert("Failed to delete user");
    }
  };

  return (
    <div className="admin-users-layout">
      {/* ================= HEADER ================= */}
      <header className="admin-header">
        <div className="header-inner">
          <div className="header-left">
            <span className="logo">🛒 SportKart</span>
            <span className="admin-label">Admin Panel</span>
          </div>

          <div className="admin-profile">
            <Avatar>{admin?.email?.[0]?.toUpperCase()}</Avatar>
            <div className="admin-info">
              <span className="admin-role">Administrator</span>
            </div>
          </div>
        </div>
      </header>

      {/* ================= PAGE ================= */}
      <main className="admin-users-page">
        <div className="admin-users-card">
          <div className="users-header">
            <h1 className="users-title">User Management</h1>
            <span className="users-count">
              Total Users: {filteredUsers.length}
            </span>
          </div>

          <div className="users-search">
            <input
              type="text"
              placeholder="🔍 Search users"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <p className="state-text">Loading users...</p>
          ) : filteredUsers.length === 0 ? (
            <p className="state-text">No users found</p>
          ) : (
            <table className="users-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.email}</td>
                    <td>{user.date_joined}</td>
                    <td>
                      <span className="status active">Active</span>
                    </td>
                    <td>
                      <button
                        className="delete-btn"
                        onClick={() => deleteUser(user.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="admin-footer">
        © 2026 <span>SportKart</span>. All rights reserved.
      </footer>
    </div>
  );
}
