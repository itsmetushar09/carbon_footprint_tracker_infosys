import { useEffect, useState } from 'react';
import { Activity, Award, BarChart3, CalendarRange, Gauge, Target } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../api/client';
import DateFilterBar from '../components/DateFilterBar';
import DataTable from '../components/DataTable';
import StatusCard from '../components/StatusCard';
import { buildDateQuery, formatRangeLabel, getPresetRange } from '../utils/dateRange';
import { formatKg, formatPercent, humanizeKey } from '../utils/format';

const CHART_COLORS = ['#22c55e', '#14b8a6', '#3b82f6', '#f59e0b'];

export default function UserDashboardPage() {
  const [range, setRange] = useState(getPresetRange('last30'));
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ summary: null, breakdown: [], trend: [], recommendations: [], benchmark: null, goals: [], leaderboard: [], activities: [] });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const query = buildDateQuery(range);
      const [summary, breakdown, trend, recommendations, benchmark, goals, leaderboard, activities] = await Promise.all([
        api.get(`/api/user/dashboard/summary${query}`),
        api.get(`/api/user/dashboard/breakdown${query}`),
        api.get(`/api/user/dashboard/trend${query}`),
        api.get(`/api/user/dashboard/recommendations${query}`),
        api.get(`/api/user/dashboard/benchmark${query}`),
        api.get('/api/user/goals'),
        api.get(`/api/user/dashboard/leaderboard${query}`),
        api.get(`/api/user/activities${query}`)
      ]);
      setData({
        summary: summary.data,
        breakdown: breakdown.data,
        trend: trend.data,
        recommendations: recommendations.data,
        benchmark: benchmark.data,
        goals: goals.data,
        leaderboard: leaderboard.data,
        activities: activities.data
      });
      setLoading(false);
    };
    load();
  }, [range]);

  if (loading || !data.summary) return <p>Loading dashboard...</p>;

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <span className="eyebrow-text">Selected range: {formatRangeLabel(range)}</span>
          <h2>Carbon performance overview</h2>
          <p>Track emissions, carbon score, recent activities, goals, and sustainability insights for the selected period.</p>
        </div>
      </div>

      <DateFilterBar range={range} onChange={setRange} />

      <div className="card-grid four">
        <StatusCard icon={<Activity size={18} />} label="Total Emissions" value={formatKg(data.summary.selectedTotal)} subtext="Selected period footprint" />
        <StatusCard icon={<BarChart3 size={18} />} label="Activities Logged" value={data.summary.activityCount} accent="teal" subtext="Tracked actions in range" />
        <StatusCard icon={<CalendarRange size={18} />} label="Average Daily" value={formatKg(data.summary.averageDailyEmission)} accent="blue" subtext="Daily emission average" />
        <StatusCard icon={<Gauge size={18} />} label="Carbon Score" value={`${data.summary.carbonScore}/100`} accent="amber" subtext={`Top category: ${humanizeKey(data.summary.topCategory)}`} />
      </div>

      <div className="dashboard-grid two-third">
        <div className="panel premium-panel">
          <div className="panel-header"><h3>Emission Trend</h3><span>{formatPercent(data.summary.changePercent)} vs previous period</span></div>
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={data.trend}>
              <defs>
                <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tickLine={false} axisLine={false} minTickGap={24} />
              <YAxis tickLine={false} axisLine={false} />
              <Tooltip formatter={(value) => formatKg(value)} />
              <Area type="monotone" dataKey="emissionKg" stroke="#16a34a" fill="url(#trendGradient)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="panel premium-panel">
          <div className="panel-header"><h3>Category Breakdown</h3><span>{humanizeKey(data.summary.topCategory)} leads impact</span></div>
          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie data={data.breakdown} dataKey="emissionKg" nameKey="category" innerRadius={64} outerRadius={108} paddingAngle={3}>
                {data.breakdown.map((entry, index) => <Cell key={entry.category} fill={CHART_COLORS[index % CHART_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(value) => formatKg(value)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="panel premium-panel">
          <div className="panel-header"><h3>Benchmark & Carbon Score</h3><span>Platform comparison</span></div>
          <div className="metrics-list">
            <div><span>Your footprint</span><strong>{formatKg(data.benchmark.yourFootprint ?? data.benchmark.your30DayFootprint)}</strong></div>
            <div><span>Platform average</span><strong>{formatKg(data.benchmark.platformAverage)}</strong></div>
            <div><span>Percentile standing</span><strong>{formatPercent(data.benchmark.percentile)}</strong></div>
          </div>
        </div>
        <div className="panel premium-panel">
          <div className="panel-header"><h3>Goals Snapshot</h3><span>Current sustainability objectives</span></div>
          <div className="goal-list">
            {data.goals.length === 0 ? <p className="muted-copy">No goals yet. Create one from the Sustainability Goals page.</p> : data.goals.slice(0, 3).map((goal) => (
              <div className="goal-item" key={goal.id}>
                <div className="goal-top">
                  <strong><Target size={16} /> Reduce {goal.targetReductionPercent}%</strong>
                  <span>{goal.status}</span>
                </div>
                <div className="progress-track"><div style={{ width: `${Math.min(100, Number(goal.progressPercent || 0))}%` }} /></div>
                <small>{goal.startDate} → {goal.endDate} · daily reduction needed {formatKg(goal.dailyReductionRequired)}</small>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="panel premium-panel">
          <div className="panel-header"><h3>Recommendations</h3><span>Highest impact actions</span></div>
          <div className="recommendation-list">
            {data.recommendations.map((item) => (
              <div className="recommendation-card" key={item.activityType}>
                <div className="icon-badge"><Award size={16} /></div>
                <div>
                  <strong>{humanizeKey(item.activityType)}</strong>
                  <p>{item.tip}</p>
                  <small>{formatKg(item.emissionKg)} during selected period</small>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="panel premium-panel">
          <div className="panel-header"><h3>Recent Activities</h3><span>{data.activities.length} logs</span></div>
          <DataTable
            searchable={false}
            pageSize={5}
            rows={data.activities}
            columns={[
              { key: 'logDate', label: 'Date' },
              { key: 'category', label: 'Category', render: (value) => humanizeKey(value) },
              { key: 'activityType', label: 'Activity', render: (value) => humanizeKey(value) },
              { key: 'emissionKg', label: 'Emission', render: (value) => formatKg(value) }
            ]}
          />
        </div>
      </div>

      <div className="panel premium-panel">
        <div className="panel-header"><h3>Community Leaderboard</h3><span>Top low-footprint performers</span></div>
        <DataTable
          rows={data.leaderboard}
          pageSize={6}
          columns={[
            { key: 'name', label: 'User' },
            { key: 'organization', label: 'Organization' },
            { key: 'footprint', label: 'Footprint', render: (value) => formatKg(value) },
            { key: 'badges', label: 'Badges', render: (value) => value.join(', ') || '—' }
          ]}
        />
      </div>
    </div>
  );
}
