import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Building2, CalendarRange, Leaf, Users } from 'lucide-react';
import api from '../api/client';
import DateFilterBar from '../components/DateFilterBar';
import DataTable from '../components/DataTable';
import StatusCard from '../components/StatusCard';
import { buildDateQuery, formatRangeLabel, getPresetRange } from '../utils/dateRange';
import { formatKg, formatPercent } from '../utils/format';

export default function AdminDashboardPage() {
  const [range, setRange] = useState(getPresetRange('thisMonth'));
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [organization, setOrganization] = useState('');

  useEffect(() => {
    const load = async () => {
      const query = buildDateQuery(range, { organization });
      const [dashboardResponse, usersResponse] = await Promise.all([
        api.get(`/api/admin/dashboard${query}`),
        api.get('/api/admin/users')
      ]);
      setDashboard(dashboardResponse.data);
      setUsers(usersResponse.data);
    };
    load();
  }, [range, organization]);

  if (!dashboard) return <p>Loading admin dashboard...</p>;

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <span className="eyebrow-text">Reporting range: {formatRangeLabel(range)}</span>
          <h2>Organization emission command center</h2>
          <p>Monitor carbon emissions, user adoption, average footprint, and per-user reporting without changing existing business logic.</p>
        </div>
        <div className="inline-controls">
          <input placeholder="Filter by organization" value={organization} onChange={(e) => setOrganization(e.target.value)} />
        </div>
      </div>

      <DateFilterBar range={range} onChange={setRange} />

      <div className="card-grid four">
        <StatusCard icon={<Leaf size={18} />} label="Total Carbon Emissions" value={formatKg(dashboard.selectedPeriodEmission)} subtext="Selected reporting range" />
        <StatusCard icon={<Users size={18} />} label="Total Users" value={dashboard.userCount} accent="teal" subtext="Registered standard users" />
        <StatusCard icon={<Building2 size={18} />} label="Average Emissions" value={formatKg(dashboard.averageEmissionPerUser)} accent="blue" subtext="Average per user" />
        <StatusCard icon={<CalendarRange size={18} />} label="Period Change" value={formatPercent(dashboard.changePercent)} accent="amber" subtext="Compared with previous range" />
      </div>

      <div className="dashboard-grid two-third">
        <div className="panel premium-panel">
          <div className="panel-header"><h3>Department Analytics</h3><span>{dashboard.organization}</span></div>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={dashboard.categoryBreakdown}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="category" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <Tooltip formatter={(value) => formatKg(value)} />
              <Bar dataKey="emissionKg" fill="#16a34a" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="panel premium-panel">
          <div className="panel-header"><h3>Emission Summary</h3><span>Operations snapshot</span></div>
          <div className="metrics-list">
            <div><span>Current selection</span><strong>{formatKg(dashboard.selectedPeriodEmission)}</strong></div>
            <div><span>Previous period</span><strong>{formatKg(dashboard.previousPeriodEmission)}</strong></div>
            <div><span>Organization</span><strong>{dashboard.organization}</strong></div>
            <div><span>Active user base</span><strong>{dashboard.userCount}</strong></div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="panel premium-panel">
          <div className="panel-header"><h3>Employee Comparison</h3><span>Period report table</span></div>
          <DataTable
            rows={dashboard.employeeComparison}
            pageSize={6}
            columns={[
              { key: 'fullName', label: 'Name' },
              { key: 'organization', label: 'Organization' },
              { key: 'periodEmission', label: 'Emission', render: (value) => formatKg(value) }
            ]}
          />
        </div>
        <div className="panel premium-panel">
          <div className="panel-header"><h3>User Directory</h3><span>Search and inspect registered users</span></div>
          <DataTable
            rows={users}
            pageSize={6}
            columns={[
              { key: 'fullName', label: 'Full Name' },
              { key: 'email', label: 'Email' },
              { key: 'organization', label: 'Organization' },
              { key: 'createdAt', label: 'Joined' }
            ]}
          />
        </div>
      </div>
    </div>
  );
}
