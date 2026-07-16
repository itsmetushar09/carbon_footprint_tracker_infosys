import { useEffect, useState } from 'react';
import api from '../api/client';
import DataTable from '../components/DataTable';
import { humanizeKey } from '../utils/format';

const defaults = { category: 'TRANSPORT', activityType: '', unit: '', factor: '', description: '', active: true };

export default function EmissionFactorsPage() {
  const [factors, setFactors] = useState([]);
  const [form, setForm] = useState(defaults);

  const load = async () => {
    const { data } = await api.get('/api/admin/emission-factors');
    setFactors(data);
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    await api.post('/api/admin/emission-factors', { ...form, factor: Number(form.factor) });
    setForm(defaults);
    load();
  };

  const removeFactor = async (id) => {
    await api.delete(`/api/admin/emission-factors/${id}`);
    load();
  };

  return (
    <div className="page-stack">
      <div className="page-header"><div><h2>Emission factor governance</h2><p>Maintain carbon calculation rules without touching the authentication or business logic core.</p></div></div>
      <div className="dashboard-grid">
        <form className="panel premium-panel form-grid premium-form" onSubmit={submit}>
          <div className="panel-header"><h3>Add Emission Factor</h3><span>Admin-only control</span></div>
          <label>Category
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option>TRANSPORT</option><option>ELECTRICITY</option><option>FOOD</option><option>SHOPPING</option>
            </select>
          </label>
          <label>Activity Type<input placeholder="car_km" value={form.activityType} onChange={(e) => setForm({ ...form, activityType: e.target.value })} /></label>
          <label>Unit<input placeholder="km" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></label>
          <label>Factor<input type="number" step="0.0001" placeholder="0.1920" value={form.factor} onChange={(e) => setForm({ ...form, factor: e.target.value })} /></label>
          <label>Description<textarea placeholder="Describe the emission source" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <button className="primary-btn" type="submit">Save Factor</button>
        </form>
        <div className="panel premium-panel">
          <div className="panel-header"><h3>Configured Factors</h3><span>{factors.length} rules</span></div>
          <DataTable
            rows={factors}
            pageSize={6}
            columns={[
              { key: 'category', label: 'Category', render: (value) => humanizeKey(value) },
              { key: 'activityType', label: 'Activity', render: (value) => humanizeKey(value) },
              { key: 'unit', label: 'Unit' },
              { key: 'factor', label: 'Factor' },
              { key: 'id', label: 'Action', render: (_, row) => <button className="danger-btn" type="button" onClick={() => removeFactor(row.id)}>Delete</button> }
            ]}
          />
        </div>
      </div>
    </div>
  );
}
