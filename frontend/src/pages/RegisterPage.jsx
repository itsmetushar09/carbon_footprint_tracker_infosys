import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Leaf, Lock, Mail, UserRound } from 'lucide-react';
import api from '../api/client';
import { getDefaultRouteForRole, useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { auth, isAuthenticated, setAuth } = useAuth();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', organization: '', sustainabilityPreferences: '' });
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={getDefaultRouteForRole(auth.role)} replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/api/auth/register', form);
      setAuth(data);
      navigate('/user/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="auth-page auth-premium-page">
      <div className="auth-showcase-shell register-shell">
        <section className="auth-panel">
          <div className="auth-brand">
            <div className="brand-logo"><Leaf size={18} /></div>
            <span>CarbonTrack</span>
          </div>
          <div className="auth-copy-block">
            <span className="pill">User registration</span>
            <h1>Create Your Account</h1>
            <p>Join CarbonTrack to monitor your footprint, sustainability goals, and recommendations with a modern analytics workspace.</p>
          </div>
          <form className="auth-form premium-form" onSubmit={submit}>
            <label>
              Full Name
              <div className="input-icon-wrap">
                <UserRound size={18} />
                <input placeholder="Your full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              </div>
            </label>
            <label>
              Email
              <div className="input-icon-wrap">
                <Mail size={18} />
                <input placeholder="you@example.com" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
            </label>
            <label>
              Password
              <div className="input-icon-wrap">
                <Lock size={18} />
                <input placeholder="Create a secure password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
            </label>
            <label>
              Organization
              <input placeholder="Optional company or campus name" value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} />
            </label>
            <label>
              Sustainability Preferences
              <textarea placeholder="Cycling, plant-based meals, renewable electricity, minimal shopping..." value={form.sustainabilityPreferences} onChange={(e) => setForm({ ...form, sustainabilityPreferences: e.target.value })} />
            </label>
            {error && <p className="error-text">{error}</p>}
            <button className="primary-btn auth-submit-btn" type="submit">Register</button>
          </form>
          <div className="auth-footer-links">
            <span>Already registered? <Link to="/login">Login</Link></span>
          </div>
        </section>

        <section className="auth-visual-panel slim-visual">
          <img src="/sustainability-login-hero.jpg" alt="Sustainability registration visual" className="auth-hero-image" />
        </section>
      </div>
    </div>
  );
}
