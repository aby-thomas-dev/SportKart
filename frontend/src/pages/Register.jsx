import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import "./Register.css";
import bgVideo from "../assets/fottballl.mp4";

export default function Register() {
  const navigate = useNavigate();

  // ================= FORM STATE =================
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ================= HANDLE INPUT CHANGE =================
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ================= HANDLE REGISTER =================
  const handleRegister = async () => {
    setError("");

    // Basic validation
    if (
      !formData.full_name ||
      !formData.email ||
      !formData.password ||
      !formData.confirm_password
    ) {
      setError("All fields are required");
      return;
    }

    if (formData.password !== formData.confirm_password) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/register/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: formData.full_name,
          email: formData.email,
          password: formData.password,
          confirm_password: formData.confirm_password, // ✅ CRITICAL FIX
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // ✅ Show REAL backend error
        const errorMsg =
          data?.non_field_errors?.[0] ||
          data?.email?.[0] ||
          data?.password?.[0] ||
          data?.confirm_password?.[0] ||
          "Registration failed";

        setError(errorMsg);
        setLoading(false);
        return;
      }

      // ✅ SUCCESS
      alert("Registration successful! Please login.");
      navigate("/login");
    } catch (err) {
      setError("Server error. Please try again later.");
    }

    setLoading(false);
  };

  return (
    <>
      {/* ================= VIDEO BACKGROUND ================= */}
      <video
        className="register-bg-video"
        src={bgVideo}
        autoPlay
        muted
        loop
        playsInline
      />

      {/* ================= OVERLAY ================= */}
      <div className="register-overlay" />

      {/* ================= PAGE CONTENT ================= */}
      <div className="register-wrapper">
        {/* NAVBAR */}
        <header className="register-navbar">
          <div className="register-logo">🏀 SportKart</div>
          <nav className="register-nav-links">
            <Link to="/">Home</Link>
            <Link to="/products">Products</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/login" className="nav-login-btn">
              Login
            </Link>
          </nav>
        </header>

        {/* REGISTER CARD */}
        <div className="register-box">
          <h2>Create Account</h2>

          {/* ERROR MESSAGE */}
          {error && <p className="error-text">{error}</p>}

          <input
            type="text"
            placeholder="Full Name"
            name="full_name"
            value={formData.full_name}
            onChange={handleChange}
          />

          <input
            type="email"
            placeholder="Email Address"
            name="email"
            value={formData.email}
            onChange={handleChange}
          />

          <input
            type="password"
            placeholder="Password"
            name="password"
            value={formData.password}
            onChange={handleChange}
          />

          <input
            type="password"
            placeholder="Confirm Password"
            name="confirm_password"
            value={formData.confirm_password}
            onChange={handleChange}
          />

          <button
            className="register-submit"
            onClick={handleRegister}
            disabled={loading}
          >
            {loading ? "Registering..." : "Register"}
          </button>

          <p className="login-text">
            Already have an account? <Link to="/login">Login here</Link>
          </p>
        </div>

        {/* FOOTER */}
        <footer className="register-footer">
          © 2026 SportKart. All rights reserved.
        </footer>
      </div>
    </>
  );
}
