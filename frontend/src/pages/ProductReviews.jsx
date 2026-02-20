import { useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { API_BASE, authHeaders } from "../api";
import "./ProductReviews.css";

export default function ProductReview() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const mode = searchParams.get("mode"); // write
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [image, setImage] = useState(null); // ✅ NEW

  // 🔥 IMPORTANT: this page is ONLY for writing reviews
  if (mode !== "write") return null;

  /* ================= SUBMIT REVIEW ================= */
const submitReview = async () => {
  if (!comment.trim()) {
    alert("Review cannot be empty");
    return;
  }

  const formData = new FormData();
  formData.append("product_id", id);
  formData.append("rating", rating);
  formData.append("comment", comment);
  if (image) formData.append("image", image);

  try {
    const res = await fetch(`${API_BASE}/reviews/add/`, {
      method: "POST",
      headers: authHeaders(true), // ✅ ONLY Authorization
      body: formData,
    });

    if (!res.ok) {
      if (res.status === 401) {
        alert("Please login to submit a review");
        return;
      }
      if (res.status === 415) {
        alert("Invalid upload format");
        return;
      }
      throw new Error("Failed to submit review");
    }

    alert("Review submitted successfully");
    navigate(`/products/${id}/read-reviews`);
  } catch (err) {
    console.error(err);
    alert("Failed to submit review");
  }
};

  return (
    <div className="review-page">
      <div className="review-container">
        {/* ===== PAGE HEADER ===== */}
        <div className="review-header centered">
          <h1>Write a Product Review</h1>
         
        </div>

        {/* ===== WRITE REVIEW CARD ===== */}
        <div className="review-form-card">
          <label>Rating</label>
          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
          >
            <option value={5}>⭐⭐⭐⭐⭐ Excellent</option>
            <option value={4}>⭐⭐⭐⭐ Good</option>
            <option value={3}>⭐⭐⭐ Average</option>
            <option value={2}>⭐⭐ Poor</option>
            <option value={1}>⭐ Very Bad</option>
          </select>

          <label>Your Review</label>
          <textarea
            placeholder="Share your experience with this product..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />

          {/* ✅ IMAGE UPLOAD */}
          <label>Upload Image (optional)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
          />

          <button className="submit-review-btn" onClick={submitReview}>
            Submit Review
          </button>
        </div>
      </div>
    </div>
  );
}
