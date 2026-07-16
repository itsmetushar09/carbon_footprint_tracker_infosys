import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Leaf, Lock, Mail, Sparkles } from 'lucide-react';
import api from '../api/client';
import { getDefaultRouteForRole, useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { auth, isAuthenticated, setAuth } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={getDefaultRouteForRole(auth.role)} replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/api/auth/login', form);
      setAuth(data);
      const requestedPath = location.state?.from?.pathname;
      const targetPath = requestedPath && requestedPath.startsWith(`/${data.role === 'ROLE_ADMIN' ? 'admin' : 'user'}`)
        ? requestedPath
        : getDefaultRouteForRole(data.role);
      navigate(targetPath, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="auth-page auth-premium-page">
      <div className="auth-showcase-shell">
        <section className="auth-panel">
          <div className="auth-brand">
            <div className="brand-logo"><Leaf size={18} /></div>
            <span>CarbonTrack</span>
          </div>
          <div className="auth-copy-block">
            <span className="pill">Sustainability intelligence</span>
            <h1>Welcome Back</h1>
            <p>Log in to continue tracking transport, electricity, food, and shopping emissions with role-aware dashboards.</p>
          </div>
          <form className="auth-form premium-form" onSubmit={submit}>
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
                <input placeholder="Enter your password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
            </label>
            {error && <p className="error-text">{error}</p>}
            <button className="primary-btn auth-submit-btn" type="submit">Login</button>
          </form>
          <div className="auth-footer-links">
            <span>New here? <Link to="/register">Create an account</Link></span>
  
          </div>
        </section>

        <section className="auth-visual-panel">
          <img src="/sustainability-login-hero.jpg" alt="Sustainability login showcase" className="auth-hero-image" />
          <div className="floating-card metrics-card">
            <div className="icon-badge"><Sparkles size={18} /></div>
            <div>
              <strong>Premium carbon insights</strong>
              <p>Personalized analytics and real-time emissions tracking.</p>
            </div>
          </div>
          <div className="floating-card preview-card">
           
          </div>
        </section>
      </div>
    </div>
  );
}
