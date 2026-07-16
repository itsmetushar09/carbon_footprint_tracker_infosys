import { useEffect, useState } from 'react';
import { Target } from 'lucide-react';
import api from '../api/client';
import DataTable from '../components/DataTable';
import { formatKg, formatPercent } from '../utils/format';

export default function GoalsPage() {
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState({ targetReductionPercent: 15, startDate: new Date().toISOString().slice(0, 10), endDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10) });

  const load = async () => {
    const { data } = await api.get('/api/user/goals');
    setGoals(data);
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    await api.post('/api/user/goals', { ...form, targetReductionPercent: Number(form.targetReductionPercent) });
    load();
  };

  const removeGoal = async (id) => {
    await api.delete(`/api/user/goals/${id}`);
    load();
  };

  return (
    <div className="page-stack">
      <div className="page-header"><div><h2>Sustainability goals</h2><p>Create reduction targets and track progress with polished goal cards and tables.</p></div></div>
      <div className="dashboard-grid">
        <form className="panel premium-panel form-grid premium-form" onSubmit={submit}>
          <div className="panel-header"><h3>Create Goal</h3><span><Target size={16} /> Smart reduction target</span></div>
          <label>Target Reduction (%)<input type="number" min="1" max="100" value={form.targetReductionPercent} onChange={(e) => setForm({ ...form, targetReductionPercent: e.target.value })} /></label>
          <label>Start Date<input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></label>
          <label>End Date<input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></label>
          <button className="primary-btn" type="submit">Create Goal</button>
        </form>
        <div className="panel premium-panel">
          <div className="panel-header"><h3>Goal Portfolio</h3><span>{goals.length} targets</span></div>
          <DataTable
            rows={goals}
            pageSize={6}
            columns={[
              { key: 'targetReductionPercent', label: 'Target', render: (value) => formatPercent(value) },
              { key: 'baselineEmission', label: 'Baseline', render: (value) => formatKg(value) },
              { key: 'currentEmission', label: 'Current', render: (value) => formatKg(value) },
              { key: 'progressPercent', label: 'Progress', render: (value) => formatPercent(value) },
              { key: 'status', label: 'Status' },
              { key: 'id', label: 'Action', render: (_, row) => <button className="danger-btn" type="button" onClick={() => removeGoal(row.id)}>Delete</button> }
            ]}
          />
        </div>
      </div>
    </div>
  );
}
