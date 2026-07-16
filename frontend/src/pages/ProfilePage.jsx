import { useEffect, useState } from 'react';
import { Building2, Mail, Shield, User } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { auth } = useAuth();
  const [profile, setProfile] = useState(auth);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get('/api/auth/me');
      setProfile(data);
    };
    load();
  }, []);

  return (
    <div className="page-stack">
      <div className="page-header"><div><h2>Profile</h2><p>Review your authenticated user profile without changing the underlying auth flow.</p></div></div>
      <div className="card-grid two">
        <div className="panel premium-panel profile-card"><div className="icon-badge"><User size={18} /></div><strong>{profile?.fullName}</strong><p>Logged in member</p></div>
        <div className="panel premium-panel profile-card"><div className="icon-badge"><Mail size={18} /></div><strong>{profile?.email}</strong><p>Primary email</p></div>
        <div className="panel premium-panel profile-card"><div className="icon-badge"><Building2 size={18} /></div><strong>{profile?.organization || 'Independent'}</strong><p>Organization</p></div>
        <div className="panel premium-panel profile-card"><div className="icon-badge"><Shield size={18} /></div><strong>{profile?.role}</strong><p>Assigned role</p></div>
      </div>
    </div>
  );
}
