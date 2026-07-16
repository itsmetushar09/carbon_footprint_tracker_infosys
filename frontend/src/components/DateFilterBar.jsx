import { CalendarDays } from 'lucide-react';
import { DATE_PRESETS } from '../utils/dateRange';

export default function DateFilterBar({ range, onChange }) {
  const applyPreset = (preset) => {
    if (preset === 'custom') {
      onChange({ ...range, preset: 'custom' });
      return;
    }
    const next = DATE_PRESETS.find((item) => item.key === preset);
    if (!next) return;
    const generator = {
      today: () => {
        const today = new Date().toISOString().slice(0, 10);
        return { preset, startDate: today, endDate: today };
      },
      yesterday: () => {
        const d = new Date();
        d.setDate(d.getDate() - 1);
        const value = d.toISOString().slice(0, 10);
        return { preset, startDate: value, endDate: value };
      },
      last7: () => {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 6);
        return { preset, startDate: start.toISOString().slice(0, 10), endDate: end.toISOString().slice(0, 10) };
      },
      last30: () => {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 29);
        return { preset, startDate: start.toISOString().slice(0, 10), endDate: end.toISOString().slice(0, 10) };
      },
      thisMonth: () => {
        const end = new Date();
        const start = new Date();
        start.setDate(1);
        return { preset, startDate: start.toISOString().slice(0, 10), endDate: end.toISOString().slice(0, 10) };
      }
    }[preset];
    if (generator) onChange(generator());
  };

  return (
    <div className="date-filter-card panel">
      <div className="date-filter-title">
        <div className="icon-badge"><CalendarDays size={18} /></div>
        <div>
          <h3>Date Filter</h3>
          <p>Update charts, summaries, goals, and activity insights for a specific reporting window.</p>
        </div>
      </div>
      <div className="preset-chip-row">
        {DATE_PRESETS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`preset-chip ${range.preset === item.key ? 'active' : ''}`}
            onClick={() => applyPreset(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="custom-range-grid">
        <label>
          Start Date
          <input
            type="date"
            value={range.startDate}
            onChange={(e) => onChange({ ...range, preset: 'custom', startDate: e.target.value })}
          />
        </label>
        <label>
          End Date
          <input
            type="date"
            value={range.endDate}
            onChange={(e) => onChange({ ...range, preset: 'custom', endDate: e.target.value })}
          />
        </label>
      </div>
    </div>
  );
}
