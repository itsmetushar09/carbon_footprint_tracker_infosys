import { useState } from 'react';

export default function SettingsPage() {
  const [preferences, setPreferences] = useState({ emailAlerts: true, weeklySummary: true, darkCharts: false });

  return (
    <div className="page-stack">
      <div className="page-header"><div><h2>Settings</h2><p>Local UI preferences for alerts and dashboard presentation.</p></div></div>
      <div className="panel premium-panel premium-form settings-grid">
        {Object.entries(preferences).map(([key, value]) => (
          <label key={key} className="toggle-row">
            <span>{key.replace(/([A-Z])/g, ' $1').replace(/^./, (char) => char.toUpperCase())}</span>
            <input type="checkbox" checked={value} onChange={() => setPreferences((current) => ({ ...current, [key]: !current[key] }))} />
          </label>
        ))}
      </div>
    </div>
  );
}
