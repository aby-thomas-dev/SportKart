import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async () => {
    setError("");

    if (!formData.email || !formData.password) {
      setError("Email and password are required");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/login/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Login failed");
        setLoading(false);
        return;
      }

      /* ✅ USER SESSION (FIXED, NO BREAKING CHANGE) */
      localStorage.setItem(
        "user",
        JSON.stringify({
          email: data.email,
          token: data.access,   // existing usage
          access: data.access,  // 🔥 added (for cart/auth consistency)
          role: "user",
        })
      );

      navigate("/products");
    } catch {
      setError("Server Error. Please try again");
    }

    setLoading(false);
  };

  return (
    <div className="login-wrapper">
      {/* HEADER */}
      <header className="login-navbar">
        <div className="login-logo">🏀 SportKart</div>
        <nav className="login-nav-links">
          <Link to="/">Home</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      </header>

      {/* LOGIN CARD */}
      <div className="login-box">
        <h2>User Login</h2>

        {error && <p className="error-text">{error}</p>}

        <input
          type="email"
          name="email"
          placeholder="Email address"
          value={formData.email}
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
        />

        <button
          className="login-submit"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="register-text">
          Don’t have an account? <Link to="/register">Register here</Link>
        </p>
      </div>

      {/* FOOTER */}
      <footer className="login-footer">
        © 2026 SportKart. All rights reserved.
      </footer>
    </div>
  );
}
