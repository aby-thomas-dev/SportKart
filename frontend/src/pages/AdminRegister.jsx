import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminRegister.css"; // ✅ SAME CSS AS LOGIN

export default function AdminRegister() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      await axios.post("http://127.0.0.1:8000/api/admin/register/", {
        email,
        password,
      });

      navigate("/admin-login");
    } catch (err) {
      setError(err.response?.data?.error || "Admin registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-auth-root">
      <form className="admin-auth-card" onSubmit={handleSubmit}>
        <h2>Admin Register</h2>
        <p className="subtitle">Create an administrator account</p>

        {error && <div className="error">{error}</div>}

        <input
          type="email"
          placeholder="Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Register Admin"}
        </button>

        <p className="hint">
          Already an admin?{" "}
          <span onClick={() => navigate("/admin-login")}>
            Login here
          </span>
        </p>
      </form>
    </div>
  );
}
