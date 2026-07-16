import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../api/client';
import DateFilterBar from '../components/DateFilterBar';
import StatusCard from '../components/StatusCard';
import { buildDateQuery, formatRangeLabel, getPresetRange } from '../utils/dateRange';
import { formatKg, humanizeKey } from '../utils/format';
import { BarChart3, CalendarRange, Leaf } from 'lucide-react';

export default function AnalyticsPage() {
  const [range, setRange] = useState(getPresetRange('last30'));
  const [summary, setSummary] = useState(null);
  const [breakdown, setBreakdown] = useState([]);
  const [trend, setTrend] = useState([]);

  useEffect(() => {
    const load = async () => {
      const query = buildDateQuery(range);
      const [summaryResponse, breakdownResponse, trendResponse] = await Promise.all([
        api.get(`/api/user/dashboard/summary${query}`),
        api.get(`/api/user/dashboard/breakdown${query}`),
        api.get(`/api/user/dashboard/trend${query}`)
      ]);
      setSummary(summaryResponse.data);
      setBreakdown(breakdownResponse.data);
      setTrend(trendResponse.data);
    };
    load();
  }, [range]);

  if (!summary) return <p>Loading analytics...</p>;

  return (
    <div className="page-stack">
      <div className="page-header"><div><span className="eyebrow-text">Analytics range: {formatRangeLabel(range)}</span><h2>Deep analytics</h2><p>Advanced carbon analytics with cleaner charts, better spacing, and date-controlled insights.</p></div></div>
      <DateFilterBar range={range} onChange={setRange} />
      <div className="card-grid three">
        <StatusCard icon={<Leaf size={18} />} label="Selected Emissions" value={formatKg(summary.selectedTotal)} />
        <StatusCard icon={<CalendarRange size={18} />} label="Average Daily" value={formatKg(summary.averageDailyEmission)} accent="teal" />
        <StatusCard icon={<BarChart3 size={18} />} label="Activities" value={summary.activityCount} accent="blue" />
      </div>
      <div className="dashboard-grid">
        <div className="panel premium-panel">
          <div className="panel-header"><h3>Daily Emission Trend</h3><span>Responsive line chart</span></div>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tickLine={false} axisLine={false} minTickGap={24} />
              <YAxis tickLine={false} axisLine={false} />
              <Tooltip formatter={(value) => formatKg(value)} />
              <Line type="monotone" dataKey="emissionKg" stroke="#16a34a" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="panel premium-panel">
          <div className="panel-header"><h3>Category Analytics</h3><span>Emission by category</span></div>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={breakdown}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="category" tickFormatter={humanizeKey} tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <Tooltip formatter={(value) => formatKg(value)} />
              <Legend />
              <Bar dataKey="emissionKg" fill="#22c55e" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
