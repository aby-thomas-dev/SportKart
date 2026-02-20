// ================= BASE URL =================
export const API_BASE = "http://127.0.0.1:8000/api";

/* ================= USER ================= */

export const getUser = () => {
  try {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

/**
 * authHeaders
 * @param {boolean} isForm - set true when using FormData
 */
export const authHeaders = (isForm = false) => {
  const user = getUser();
  const token = user?.access || user?.token;

  // ✅ SAFETY
  if (!token) return {};

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // ❗ IMPORTANT:
  // Do NOT set Content-Type for FormData
  if (!isForm) {
    headers["Content-Type"] = "application/json";
  }

  return headers;
};

/* ================= ADMIN ================= */

export const getAdmin = () => {
  try {
    const admin = localStorage.getItem("admin");
    return admin ? JSON.parse(admin) : null;
  } catch {
    return null;
  }
};

/**
 * adminAuthHeaders
 * @param {boolean} isForm - set true when using FormData
 */
export const adminAuthHeaders = (isForm = false) => {
  const admin = getAdmin();
  const token = admin?.access || admin?.token;

  // ✅ SAFETY: return empty headers if no token
  if (!token) return {};

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // ❗ IMPORTANT:
  // Do NOT set Content-Type for FormData
  if (!isForm) {
    headers["Content-Type"] = "application/json";
  }

  return headers;
};
