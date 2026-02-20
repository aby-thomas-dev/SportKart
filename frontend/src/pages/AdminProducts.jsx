import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Card,
  CardContent,
  Stack,
  Avatar,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import { useNavigate } from "react-router-dom";
import { API_BASE, adminAuthHeaders, getAdmin } from "../api";

import "./AdminProducts.css";
import "./AdminDashboard.css";

export default function AdminProducts() {
  const navigate = useNavigate();
  const admin = getAdmin();

  /* ================= AUTH ================= */
  useEffect(() => {
    if (!admin || admin.role !== "admin") {
      navigate("/admin/login", { replace: true });
    }
  }, [admin, navigate]);

  if (!admin || admin.role !== "admin") return null;

  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [image, setImage] = useState(null);

  const [form, setForm] = useState({
    name: "",
    brand: "",
    price: "",
    stock: "",
    description: "",
  });

  /* ================= LOAD PRODUCTS ================= */
  const loadProducts = async () => {
    const res = await fetch(`${API_BASE}/admin/products/`, {
      headers: adminAuthHeaders(),
    });

    if (res.ok) {
      const data = await res.json();
      setProducts(data);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const totalProducts = products.length;

  /* ================= SAVE ================= */
  const saveProduct = async () => {
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("brand", form.brand || "Unknown");
    fd.append("price", form.price);
    fd.append("stock", form.stock);
    fd.append("description", form.description);
    if (image) fd.append("image", image);

    const url = editing
      ? `${API_BASE}/admin/products/${editing.id}/`
      : `${API_BASE}/admin/products/`;

    const res = await fetch(url, {
      method: editing ? "PUT" : "POST",
      headers: adminAuthHeaders(true),
      body: fd,
    });

    if (!res.ok) {
      alert("Error saving product");
      return;
    }

    resetForm();
    loadProducts();
  };

  /* ================= DELETE ================= */
  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;

    await fetch(`${API_BASE}/admin/products/${id}/`, {
      method: "DELETE",
      headers: adminAuthHeaders(),
    });

    loadProducts();
  };

  const resetForm = () => {
    setOpen(false);
    setEditing(null);
    setImage(null);
    setForm({
      name: "",
      brand: "",
      price: "",
      stock: "",
      description: "",
    });
  };

  return (
    <>
      {/* ================= HEADER ================= */}
      <header className="user-header">
        <div className="header-inner">
          <div className="header-left">
            <span className="logo-icon">🛒</span>
            <span className="logo-text">SportKart</span>
            <span className="logo-sub">Admin Panel</span>
          </div>

          <div className="admin-profile">
            <Avatar>{admin.email[0].toUpperCase()}</Avatar>
            <span className="admin-role">Administrator</span>
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main className="admin-products-root">
        <Box className="admin-products-container">
          <Card className="admin-panel-card">
            <CardContent>
              {/* HEADER */}
              <div className="product-header">
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="h5" fontWeight={900}>
                    Product Management
                  </Typography>

                  <Button
                    className="add-btn"
                    startIcon={<AddIcon />}
                    onClick={() => setOpen(true)}
                  >
                    Add Product
                  </Button>
                </Stack>
              </div>

              {/* TOTAL BAR */}
              <div className="product-total-bar">
                <span>Total Products</span>
                <strong>{totalProducts}</strong>
              </div>

              {/* ================= TABLE ================= */}
              <Table className="admin-table">
                <TableHead>
                  <TableRow>
                    <TableCell align="left">Product</TableCell>
                    <TableCell align="center">Brand</TableCell>
                    <TableCell align="center">Price</TableCell>
                    <TableCell align="center">Stock</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {products.map((p) => (
                    <TableRow key={p.id}>
                      {/* PRODUCT */}
                      <TableCell align="left" sx={{ paddingLeft: "24px" }}>
                        <Stack
                          direction="row"
                          spacing={2}
                          alignItems="center"
                          justifyContent="flex-start"
                        >
                          {p.image ? (
                            <img
                              src={`http://127.0.0.1:8000${p.image}`}
                              className="product-thumb"
                              alt={p.name}
                            />
                          ) : (
                            <Box className="product-thumb placeholder">
                              {p.name[0]}
                            </Box>
                          )}
                          <Typography fontWeight={700}>
                            {p.name}
                          </Typography>
                        </Stack>
                      </TableCell>

                      {/* BRAND */}
                      <TableCell align="center">
                        <span className="brand-text">{p.brand}</span>
                      </TableCell>

                      {/* PRICE */}
                      <TableCell align="center">
                        <span className="price-text">₹{p.price}</span>
                      </TableCell>

                      {/* STOCK */}
                      <TableCell align="center">
                        <span
                          className={`stock-chip ${
                            Number(p.stock) > 0
                              ? "in-stock"
                              : "out-stock"
                          }`}
                        >
                          {Number(p.stock) > 0
                            ? `Stock: ${p.stock}`
                            : "Out of Stock"}
                        </span>
                      </TableCell>

                      {/* ACTIONS */}
                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          <IconButton
                            onClick={() => {
                              setEditing(p);
                              setForm({
                                name: p.name,
                                brand: p.brand,
                                price: p.price,
                                stock: p.stock,
                                description: p.description,
                              });
                              setOpen(true);
                            }}
                          >
                            <EditIcon />
                          </IconButton>

                          <IconButton
                            color="error"
                            onClick={() => deleteProduct(p.id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Box>
      </main>

      {/* FOOTER */}
      <footer className="user-footer">
        © 2026 <span>SportKart</span>. All rights reserved.
      </footer>

      {/* ================= MODAL ================= */}
      <Dialog open={open} onClose={resetForm} fullWidth>
        <DialogTitle>{editing ? "Edit Product" : "Add Product"}</DialogTitle>

        <DialogContent className="dialog-form">
          <TextField
            label="Name"
            fullWidth
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
          />
          <TextField
            label="Brand"
            fullWidth
            value={form.brand}
            onChange={(e) =>
              setForm({ ...form, brand: e.target.value })
            }
          />
          <TextField
            label="Price"
            type="number"
            fullWidth
            value={form.price}
            onChange={(e) =>
              setForm({ ...form, price: e.target.value })
            }
          />
          <TextField
            label="Stock"
            type="number"
            fullWidth
            value={form.stock}
            onChange={(e) =>
              setForm({ ...form, stock: e.target.value })
            }
          />
          <TextField
            label="Description"
            multiline
            rows={3}
            fullWidth
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
          />

          <Button component="label" variant="outlined">
            Upload Image
            <input
              hidden
              type="file"
              onChange={(e) => setImage(e.target.files[0])}
            />
          </Button>
        </DialogContent>

        <DialogActions>
          <Button onClick={resetForm}>Cancel</Button>
          <Button variant="contained" onClick={saveProduct}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
