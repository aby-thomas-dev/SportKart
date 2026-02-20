import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Products.css";
import { API_BASE, authHeaders, getUser } from "../api";


/* ================= FALLBACK ================= */
const fallbackProducts = [];

export default function Products() {
  const navigate = useNavigate();
  const user = getUser();

  const [products, setProducts] = useState(fallbackProducts);
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [addingId, setAddingId] = useState(null);

  /* ================= FETCH PUBLIC PRODUCTS ================= */
  useEffect(() => {
    fetch(`${API_BASE}/products/`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setProducts(data);
        }
      })
      .catch(() => {
        console.warn("Backend not reachable");
      });
  }, []);

  /* ================= ADD TO CART (UX FIXED) ================= */
  const addToCart = async (product) => {
    if (addingId === product.id) return;

    setAddingId(product.id);
    const startTime = Date.now();

    try {
      await fetch(`${API_BASE}/cart/add/`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          product_id: product.id,
          name: product.name,
          brand: product.brand,
          price: product.price,
          image: product.image,
          description: product.description,
          quantity: 1,
        }),
      });
    } catch {
      alert("Failed to add to cart");
    } finally {
      const elapsed = Date.now() - startTime;
      const delay = Math.max(400 - elapsed, 0);

      setTimeout(() => {
        setAddingId(null);
      }, delay);
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  /* ================= FILTER ================= */
  const filteredProducts = products
    .filter((p) =>
      `${p.name} ${p.brand}`.toLowerCase().includes(search.toLowerCase())
    )
    .filter((p) => (minPrice ? p.price >= Number(minPrice) : true))
    .filter((p) => (maxPrice ? p.price <= Number(maxPrice) : true))
    .sort((a, b) => {
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      return 0;
    });

  return (
    <>
      {/* ================= HEADER ================= */}
      <header className="main-header">
        <div className="header-inner">
          <div className="header-left">
            <span className="logo-icon">🛒</span>
            <span className="logo-text">SportKart</span>
          </div>

          <nav className="header-nav">
            <a href="/">Home</a>
            <a href="/products" className="active">
              Products
            </a>
            <a href="/contact">Contact</a>
            <a href="/cart">Cart</a>
            <a href="/orders">Orders</a>

            <div className="user-wrapper" style={{ position: "relative" }}>
              <div
                className="user-circle"
                onClick={() => setShowMenu(!showMenu)}
              >
                {user?.email?.[0]?.toUpperCase()}
              </div>

              {showMenu && (
                <div className="profile-menu-box">
                  <div className="profile-top">
                    <div className="profile-letter">
                      {user?.email?.[0]?.toUpperCase()}
                    </div>
                    <div className="profile-email">{user?.email}</div>
                  </div>

                  <div className="profile-actions">
                    <button onClick={() => navigate("/orders")}>
                      My Orders
                    </button>
                    <button onClick={() => navigate("/cart")}>
                      My Cart
                    </button>
                    <button className="logout-btn" onClick={logout}>
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* ================= PAGE ================= */}
      <div className="products-page">
        <div className="products-container">
          <h1 className="products-title">All Products</h1>

          {/* ================= FILTER BAR ================= */}
          <div className="filter-bar">
            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <input
              type="number"
              placeholder="Min Price"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
            <input
              type="number"
              placeholder="Max Price"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="">Sort By</option>
              <option value="price-low">Price: Low → High</option>
              <option value="price-high">Price: High → Low</option>
            </select>
            <button className="apply-btn">Apply</button>
          </div>

          {/* ================= GRID ================= */}
          <div className="products-grid">
            {filteredProducts.length === 0 && (
              <p style={{ opacity: 0.6 }}>No products available</p>
            )}

            {filteredProducts.map((p) => (
              <div className="product-card" key={p.id}>
                <div className="product-image">
                  <img
                    src={
                      p.image?.startsWith("/media")
                        ? `http://127.0.0.1:8000${p.image}`
                        : p.image
                    }
                    alt={p.name}
                    className={p.imageType === "jersey" ? "jersey-img" : ""}
                  />
                </div>

                <h3 className="product-name">{p.name}</h3>
                <span className="brand">{p.brand}</span>
                <p className="product-desc">{p.description}</p>
                <p className="price">₹{p.price}</p>

                {p.stock === 0 ? (
                  <p className="out">Out of Stock</p>
                ) : (
                  <p className="stock">Stock Left: {p.stock}</p>
                )}

                <div className="product-actions">
                  {p.stock > 0 && (
                    <button
                      className={`cart-btn ${
                        addingId === p.id ? "adding" : ""
                      }`}
                      onClick={() => addToCart(p)}
                      disabled={addingId === p.id}
                    >
                      {addingId === p.id ? "Adding..." : "Add to Cart"}
                    </button>
                  )}

                  {/* ✅ ONLY CHANGE: navigation */}
                  <button
                    className="wish-btn"
                    onClick={() =>
                      navigate(`/products/${p.id}/reviews?mode=write`)
                    }
                  >
                    Write Review
                  </button>

                 <button
  className="review-btn"
  onClick={() =>
    navigate(`/products/${p.id}/read-reviews`)
  }
>
  Read Reviews
</button>

                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
