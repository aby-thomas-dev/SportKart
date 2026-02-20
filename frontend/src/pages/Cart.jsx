import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Cart.css";
import { API_BASE, authHeaders, getUser } from "../api";

export default function Cart() {
  const navigate = useNavigate();
  const user = getUser();

  const [cart, setCart] = useState([]);
  const [viewId, setViewId] = useState(null);
  const [open, setOpen] = useState(false);

  const [loadingItemId, setLoadingItemId] = useState(null);
  const [loadingCart, setLoadingCart] = useState(false);

  /* ================= LOAD CART ================= */
  const loadCart = async () => {
    try {
      const res = await fetch(`${API_BASE}/cart/`, {
        headers: authHeaders(),
      });

      const data = await res.json();
      if (Array.isArray(data)) setCart(data);
      else if (Array.isArray(data.items)) setCart(data.items);
      else setCart([]);
    } catch {
      setCart([]);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  /* ================= STRIPE CHECKOUT (SINGLE ITEM) ================= */
  const checkoutItem = async (itemId) => {
    setLoadingItemId(itemId);

    try {
      const res = await fetch(`${API_BASE}/checkout/item/${itemId}/`, {
        method: "POST",
        headers: authHeaders(),
      });

      const data = await res.json();

      if (!res.ok || !data.url) {
        alert(data?.error || "Unable to start payment");
        setLoadingItemId(null);
        return;
      }

      window.location.href = data.url;
    } catch {
      alert("Payment failed");
      setLoadingItemId(null);
    }
  };

  /* ================= STRIPE CHECKOUT (FULL CART) ================= */
  const checkoutCart = async () => {
    setLoadingCart(true);

    try {
      const res = await fetch(`${API_BASE}/checkout/cart/`, {
        method: "POST",
        headers: authHeaders(),
      });

      const data = await res.json();

      if (!res.ok || !data.url) {
        alert(data?.error || "Unable to start payment");
        setLoadingCart(false);
        return;
      }

      window.location.href = data.url;
    } catch {
      alert("Payment failed");
      setLoadingCart(false);
    }
  };

  /* ================= REMOVE ITEM ================= */
  const removeItem = async (itemId) => {
    if (!window.confirm("Remove this item from cart?")) return;

    try {
      const res = await fetch(`${API_BASE}/cart/remove/${itemId}/`, {
        method: "DELETE",
        headers: authHeaders(),
      });

      if (!res.ok) {
        alert("Failed to remove item");
        return;
      }

      loadCart(); // 🔥 refresh cart
    } catch {
      alert("Something went wrong");
    }
  };

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <>
      {/* HEADER */}
      <header className="main-header">
        <div className="header-inner">
          <div className="header-left">
            <span className="logo-icon">🛒</span>
            <span className="logo-text">SportKart</span>
          </div>

          <nav className="header-nav">
            <a href="/">Home</a>
            <a href="/products">Products</a>
            <a href="/contact">Contact</a>
            <a href="/cart" className="active">Cart</a>
            <a href="/orders">Orders</a>

            <div className="user-wrapper">
              <div className="user-circle" onClick={() => setOpen(!open)}>
                {user?.email?.[0]?.toUpperCase()}
              </div>

              {open && (
                <div className="user-dropdown">
                  <button onClick={() => navigate("/orders")}>My Orders</button>
                  <button onClick={logout}>Logout</button>
                </div>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* PAGE */}
      <div className="cart-page">
        <div className="cart-container">
          <h1 className="cart-title">Your Cart</h1>

          <div className="cart-table-wrapper">
            <table className="cart-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Subtotal</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {cart.map((item) => (
                  <React.Fragment key={item.id}>
                    <tr>
                      <td className="product-name">{item.name}</td>
                      <td>{item.quantity}</td>
                      <td>₹{item.price}</td>
                      <td className="subtotal">
                        ₹{item.price * item.quantity}
                      </td>
                      <td className="action-cell">
                        <button
                          className="view-btn"
                          onClick={() =>
                            setViewId(viewId === item.id ? null : item.id)
                          }
                        >
                          {viewId === item.id ? "Hide" : "View"}
                        </button>

                        <button
                          className="remove-btn"
                          onClick={() => removeItem(item.id)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>

                    {viewId === item.id && (
                      <tr className="expand-row">
                        <td colSpan="5">
                          <div className="cart-detail-card">
                            <img
                              src={
                                item.image?.startsWith("/media")
                                  ? `http://127.0.0.1:8000${item.image}`
                                  : item.image
                              }
                              alt={item.name}
                            />

                            <div className="detail-info">
                              <h4>{item.name}</h4>
                              <p><strong>Quantity:</strong> {item.quantity}</p>
                              <p><strong>Total:</strong> ₹{item.price * item.quantity}</p>

                              <button
                                className="item-checkout-btn"
                                onClick={() => checkoutItem(item.id)}
                                disabled={loadingItemId === item.id}
                              >
                                {loadingItemId === item.id
                                  ? "Proceeding…"
                                  : "Proceed with this item"}
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          <div className="cart-summary">
            <h2>Total Cart Value: ₹{cartTotal}</h2>

            <button
              className="checkout-btn"
              onClick={checkoutCart}
              disabled={loadingCart}
            >
              {loadingCart
                ? "Proceeding…"
                : "Proceed to Payment (All Items)"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
