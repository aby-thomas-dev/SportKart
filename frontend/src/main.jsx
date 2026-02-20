import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import App, { ProtectedRoute } from "./App";
import AdminLayout from "./pages/AdminLayout";

/* USER PAGES */
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Contact from "./pages/Contact";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";
import ProductReviews from "./pages/ProductReviews";
import ProductReadReview from "./pages/ProductReadReview";


/* ADMIN PAGES */
import AdminLogin from "./pages/AdminLogin";
import AdminRegister from "./pages/AdminRegister";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProducts from "./pages/AdminProducts";
import AdminUsers from "./pages/AdminUsers";
import AdminOrders from "./pages/AdminOrders";
import AdminReviews from "./pages/AdminReviews";
import AdminMessages from "./pages/AdminMessages";


const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      /* ---------- USER / LANDING ---------- */
      { index: true, element: <Home /> },
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      { path: "contact", element: <Contact /> },

      /* ✅ PRODUCT REVIEWS */
      { path: "products/:id/read-reviews", element: <ProductReadReview /> },

      { path: "products/:id/reviews", element: <ProductReviews /> },

      /* ---------- USER (PROTECTED) ---------- */
      {
        path: "products",
        element: (
          <ProtectedRoute>
            <Products />
          </ProtectedRoute>
        ),
      },
      {
        path: "cart",
        element: (
          <ProtectedRoute>
            <Cart />
          </ProtectedRoute>
        ),
      },
      {
        path: "orders",
        element: (
          <ProtectedRoute>
            <Orders />
          </ProtectedRoute>
        ),
      },

      /* ---------- ADMIN LOGIN ---------- */
      { path: "admin-login", element: <AdminLogin /> },
      { path: "admin-register", element: <AdminRegister /> },

      /* ---------- ADMIN (PROTECTED) ---------- */
      {
        path: "admin",
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboard /> },
          { path: "products", element: <AdminProducts /> },
          { path: "users", element: <AdminUsers /> },
          { path: "orders", element: <AdminOrders /> },
          { path: "reviews", element: <AdminReviews /> },
         { path: "messages", element: <AdminMessages /> },
        ],
      },
    ],
  },

  /* ✅ 404 MUST BE OUTSIDE */
  { path: "*", element: <h2 style={{ padding: 40 }}>404 Not Found</h2> },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
