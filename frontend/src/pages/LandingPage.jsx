import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="hero-page">
      <div className="hero-card">
        <span className="pill">CarbonTrack Preview</span>
        <h1>Carbon Footprint Monitoring & Sustainability Analytics</h1>
        <p>Explore the alternate marketing landing page while the main application opens directly on login.</p>
        <div className="hero-actions">
          <Link className="primary-btn" to="/login">Go to Login</Link>
          <Link className="secondary-btn" to="/register">Create Account</Link>
        </div>
      </div>
    </div>
  );
}
