import { useEffect, useState } from "react";
import { Avatar } from "@mui/material";
import { useNavigate } from "react-router-dom";

import { API_BASE, adminAuthHeaders, getAdmin } from "../api";
import "./AdminReviews.css";
import "./AdminDashboard.css";

export default function AdminReviews() {
  const navigate = useNavigate();
  const admin = getAdmin();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= AUTH GUARD ================= */
  useEffect(() => {
    if (!admin || admin.role !== "admin") {
      navigate("/admin-login", { replace: true });
    }
  }, [admin, navigate]);

  /* ================= FETCH REVIEWS ================= */
  useEffect(() => {
    fetch(`${API_BASE}/admin/reviews/`, {
      headers: adminAuthHeaders(),
    })
      .then((res) => res.json())
      .then((data) => {
        setReviews(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        setReviews([]);
        setLoading(false);
      });
  }, []);

  if (!admin || admin.role !== "admin") return null;

  return (
    <>
      {/* ================= HEADER (SAME AS DASHBOARD) ================= */}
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
        <div className="reviews-page-header">
          <h1 className="admin-title">Product Reviews</h1>
          <p className="reviews-subtitle">
            {loading ? "Loading..." : `${reviews.length} review${reviews.length !== 1 ? 's' : ''} total`}
          </p>
        </div>

        {loading ? (
          <div className="admin-loading">
            <div className="loading-spinner"></div>
            <p>Loading reviews...</p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>User</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {reviews.length === 0 ? (
                  <tr>
                    <td colSpan="5">
                      <div className="empty-state">
                        <div className="empty-icon">📋</div>
                        <div className="empty-title">No reviews yet</div>
                        <div className="empty-text">
                          Customer reviews will appear here once they start rating products.
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  reviews.map((r) => (
                    <tr key={r.id}>
                      <td className="product-name">{r.product}</td>
                      <td className="user-email">{r.user_email}</td>
                      <td className="rating-stars">
                        <span className="stars">{"⭐".repeat(r.rating)}</span>
                        <span className="rating-number">({r.rating}/5)</span>
                      </td>
                      <td className="comment-cell">{r.comment}</td>
                      <td className="review-date">
                        {new Date(r.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* ================= FOOTER (SAME AS DASHBOARD) ================= */}
      <footer className="user-footer">
        © 2026 <span>SportKart</span>. All rights reserved.
      </footer>
    </>
  );
}