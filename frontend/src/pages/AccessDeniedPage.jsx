import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function AccessDeniedPage() {
  return (
    <div className="auth-page auth-premium-page">
      <div className="auth-card access-denied-card">
        <div className="icon-badge large"><ShieldAlert size={24} /></div>
        <h2>Access Denied</h2>
        <p>You are authenticated, but your current role is not allowed to open this page.</p>
        <div className="hero-actions">
          <Link className="primary-btn" to="/login">Return to Login</Link>
          <Link className="secondary-btn" to="/landing">Open Landing Page</Link>
        </div>
      </div>
    </div>
  );
}
