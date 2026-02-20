import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { API_BASE } from "../api";
import "./ProductReadReview.css";

export default function ProductReadReviews() {
  const { id } = useParams();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openImageId, setOpenImageId] = useState(null);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await fetch(`${API_BASE}/reviews/product/${id}/`);
        if (!res.ok) throw new Error("Failed to fetch reviews");

        const data = await res.json();
        setReviews(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setReviews([]);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [id]);

  const toggleImage = (reviewId) => {
    setOpenImageId(openImageId === reviewId ? null : reviewId);
  };

  return (
    <div className="read-review-page">
      <div className="read-review-container">
        <h1 className="read-review-title">Customer Reviews</h1>

        {loading && <p className="info-text">Loading reviews...</p>}

        {!loading && reviews.length === 0 && (
          <div className="empty-review">No reviews yet for this product.</div>
        )}

        {reviews.map((r) => (
          <div className="review-card" key={r.id}>
            <div className="review-header">
              <div>
                <p className="review-user">{r.user_email}</p>
                <p className="review-date">
                  {new Date(r.created_at).toLocaleDateString()}
                </p>
              </div>

              <div className="review-stars">{"⭐".repeat(r.rating)}</div>
            </div>

            <p className="review-comment">{r.comment}</p>

            {r.image && (
              <>
                <button
                  className="toggle-image-btn"
                  onClick={() => toggleImage(r.id)}
                >
                  {openImageId === r.id ? "Hide image" : "Show image"}
                </button>

                {openImageId === r.id && (
                  <div className="review-image-wrapper">
                    <img
                      src={r.image}
                      alt="Review"
                      className="review-image"
                      onError={(e) => (e.target.style.display = "none")}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
