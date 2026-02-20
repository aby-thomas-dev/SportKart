import heroVideo from "../assets/10397821-uhd_4096_2160_25fps.mp4";
import { Link } from "react-router-dom";

const isLoggedIn = () => !!localStorage.getItem("user");

export default function Home() {
  return (
    <section className="hero">
      <video
        className="hero-video"
        src={heroVideo}
        autoPlay
        loop
        muted
        playsInline
      />
      <div className="hero-overlay" />

      <div className="hero-content">
        <h1>
          Elevate Your Game with <span>SportKart</span>
        </h1>
        <p>
          Discover premium sports gear, training essentials, and performance
          equipment trusted by athletes.
        </p>

        <div className="hero-actions">
          {isLoggedIn() ? (
            <Link to="/products" className="cta-primary">
              Shop Now
            </Link>
          ) : (
            <Link to="/login" className="cta-primary">
              Login to Shop
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
