import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_BASE } from "../api";
import "./AdminLogin.css";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async () => {
    setError("");

    if (!email || !password) {
      setError("Email and password are required");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/admin/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Admin login failed");
        setLoading(false);
        return;
      }

      // STORE ADMIN SESSION
      localStorage.setItem(
        "admin",
        JSON.stringify({
          email: data.email,
          token: data.access,
          role: "admin",
        })
      );

      navigate("/admin");
    } catch {
      setError("Backend not reachable");
    }

    setLoading(false);
  };

  return (
    /* ✅ THIS WAS THE MISSING PIECE */
    <div className="admin-login-root">
      <div className="admin-login-card">
        <h2>Admin Login</h2>
        <p className="subtitle">Signin to manage SportKart</p>

        {error && <div className="error">{error}</div>}

        <input
          type="email"
          placeholder="Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button onClick={login} disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        
      </div>
    </div>
  );
}
