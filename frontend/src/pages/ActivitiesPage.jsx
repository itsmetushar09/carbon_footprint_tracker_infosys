import { useEffect, useState } from 'react';
import { ClipboardPlus } from 'lucide-react';
import api from '../api/client';
import DateFilterBar from '../components/DateFilterBar';
import DataTable from '../components/DataTable';
import { buildDateQuery, getPresetRange } from '../utils/dateRange';
import { formatKg, humanizeKey } from '../utils/format';

const CATEGORY_OPTIONS = {
  TRANSPORT: [{ type: 'car_km', unit: 'km' }, { type: 'flight_km', unit: 'km' }, { type: 'bus_km', unit: 'km' }, { type: 'metro_km', unit: 'km' }],
  ELECTRICITY: [{ type: 'grid', unit: 'kwh' }, { type: 'solar', unit: 'kwh' }],
  FOOD: [{ type: 'beef_meal', unit: 'serving' }, { type: 'chicken_meal', unit: 'serving' }, { type: 'vegetarian_meal', unit: 'serving' }, { type: 'vegan_meal', unit: 'serving' }],
  SHOPPING: [{ type: 'clothing', unit: 'usd' }, { type: 'electronics', unit: 'usd' }, { type: 'household', unit: 'usd' }]
};

export default function ActivitiesPage() {
  const [range, setRange] = useState(getPresetRange('last30'));
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ category: 'TRANSPORT', activityType: 'car_km', quantity: '', unit: 'km', logDate: new Date().toISOString().slice(0, 10), notes: '' });

  const load = async () => {
    const { data } = await api.get(`/api/user/activities${buildDateQuery(range)}`);
    setLogs(data);
  };

  useEffect(() => { load(); }, [range]);

  const onCategoryChange = (category) => {
    const first = CATEGORY_OPTIONS[category][0];
    setForm({ ...form, category, activityType: first.type, unit: first.unit });
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/user/activities', { ...form, quantity: Number(form.quantity) });
      setError('');
      setForm({ ...form, quantity: '', notes: '' });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save activity');
    }
  };

  const removeLog = async (id) => {
    await api.delete(`/api/user/activities/${id}`);
    load();
  };

  return (
    <div className="page-stack">
      <div className="page-header"><div><h2>Activity logging workspace</h2><p>Track transport, electricity, food, and shopping emissions with premium form styling and activity history.</p></div></div>
      <DateFilterBar range={range} onChange={setRange} />
      <div className="dashboard-grid">
        <form className="panel premium-panel form-grid premium-form" onSubmit={submit}>
          <div className="panel-header"><h3>Quick Log</h3><span><ClipboardPlus size={16} /> Add carbon activity</span></div>
          <label>Category
            <select value={form.category} onChange={(e) => onCategoryChange(e.target.value)}>
              {Object.keys(CATEGORY_OPTIONS).map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>
          <label>Activity Type
            <select value={form.activityType} onChange={(e) => {
              const option = CATEGORY_OPTIONS[form.category].find((item) => item.type === e.target.value);
              setForm({ ...form, activityType: e.target.value, unit: option.unit });
            }}>
              {CATEGORY_OPTIONS[form.category].map((item) => <option key={item.type} value={item.type}>{humanizeKey(item.type)}</option>)}
            </select>
          </label>
          <label>Quantity<input type="number" step="0.01" placeholder="Enter quantity" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></label>
          <label>Unit<input value={form.unit} readOnly /></label>
          <label>Log Date<input type="date" value={form.logDate} onChange={(e) => setForm({ ...form, logDate: e.target.value })} /></label>
          <label>Notes<textarea placeholder="Optional context" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
          {error && <p className="error-text">{error}</p>}
          <button className="primary-btn" type="submit">Save Activity</button>
        </form>
        <div className="panel premium-panel">
          <div className="panel-header"><h3>Recent Activity Logs</h3><span>{logs.length} records in selected range</span></div>
          <DataTable
            rows={logs.map((log) => ({ ...log, quantityLabel: `${log.quantity} ${log.unit}` }))}
            pageSize={6}
            columns={[
              { key: 'logDate', label: 'Date' },
              { key: 'category', label: 'Category', render: (value) => humanizeKey(value) },
              { key: 'activityType', label: 'Activity', render: (value) => humanizeKey(value) },
              { key: 'quantityLabel', label: 'Quantity' },
              { key: 'emissionKg', label: 'Emission', render: (value) => formatKg(value) },
              { key: 'id', label: 'Action', render: (_, row) => <button className="danger-btn" type="button" onClick={() => removeLog(row.id)}>Delete</button> }
            ]}
          />
        </div>
      </div>
    </div>
  );
}
