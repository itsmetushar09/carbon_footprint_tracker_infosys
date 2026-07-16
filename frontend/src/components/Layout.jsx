import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChartColumnBig,
  ClipboardList,
  Target,
  House,
  Leaf,
  LogOut,
  Medal,
  Menu,
  Settings,
  Sparkles,
  Trophy,
  UserCircle2,
  X
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const USER_NAV_ITEMS = [
  { to: '/user/dashboard', label: 'Dashboard', icon: House },
  { to: '/user/activities', label: 'Activity Logging', icon: ClipboardList },
  { to: '/user/analytics', label: 'Analytics', icon: ChartColumnBig },
  { to: '/user/goals', label: 'Sustainability Goals', icon: Target },
  { to: '/user/recommendations', label: 'Recommendations', icon: Sparkles },
  { to: '/user/leaderboard', label: 'Community Leaderboard', icon: Trophy },
  { to: '/user/badges', label: 'Badges & Achievements', icon: Medal },
  { to: '/user/history', label: 'Activity History', icon: ClipboardList },
  { to: '/user/profile', label: 'Profile', icon: UserCircle2 },
  { to: '/user/settings', label: 'Settings', icon: Settings }
];

const ADMIN_NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: House },
  { to: '/admin/factors', label: 'Emission Factors', icon: Leaf }
];

const TITLES = {
  '/user/dashboard': 'Sustainability Dashboard',
  '/user/activities': 'Activity Logging',
  '/user/analytics': 'Analytics',
  '/user/goals': 'Sustainability Goals',
  '/user/recommendations': 'Recommendations',
  '/user/leaderboard': 'Community Leaderboard',
  '/user/badges': 'Badges & Achievements',
  '/user/history': 'Activity History',
  '/user/profile': 'Profile',
  '/user/settings': 'Settings',
  '/admin/dashboard': 'Admin Sustainability Dashboard',
  '/admin/factors': 'Emission Factors'
};

export default function Layout() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isAdmin = auth?.role === 'ROLE_ADMIN';
  const navItems = isAdmin ? ADMIN_NAV_ITEMS : USER_NAV_ITEMS;

  const initials = useMemo(() => {
    const name = auth?.fullName || 'User';
    return name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();
  }, [auth?.fullName]);

  const pageTitle = TITLES[location.pathname] || 'CarbonTrack';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell premium-shell">
      <aside className={`sidebar premium-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand-mark">
            <div className="brand-logo"><Leaf size={18} /></div>
            <div>
              <h1>CarbonTrack</h1>
              <p>Sustainability Intelligence</p>
            </div>
          </div>
          <button type="button" className="sidebar-toggle mobile-only" onClick={() => setSidebarOpen(false)}><X size={18} /></button>
        </div>

        <div className="sidebar-user-card">
          <div className="avatar-circle">{initials}</div>
          <div>
            <strong>{auth?.fullName}</strong>
            <span>{isAdmin ? 'Administrator' : 'Carbon Tracker Member'}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <button type="button" className="logout-nav" onClick={handleLogout}>
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-left">
            <button type="button" className="sidebar-toggle desktop-hidden" onClick={() => setSidebarOpen((current) => !current)}><Menu size={18} /></button>
            <div>
              <span className="eyebrow-text">Premium sustainability platform</span>
              <h2>{pageTitle}</h2>
            </div>
          </div>
          <div className="topbar-right">
            <button type="button" className="icon-surface"><Bell size={18} /></button>
            <div className="topbar-profile">
              <div className="avatar-circle small">{initials}</div>
              <div>
                <strong>{auth?.fullName}</strong>
                <span>{auth?.email}</span>
              </div>
            </div>
          </div>
        </header>
        <main className="content premium-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
