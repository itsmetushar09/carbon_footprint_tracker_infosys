export default function StatusCard({ icon, label, value, accent = 'green', subtext }) {
  return (
    <div className={`stat-card premium-card ${accent}`}>
      <div className="stat-card-top">
        <div className="icon-badge">{icon}</div>
        <span>{label}</span>
      </div>
      <strong>{value}</strong>
      {subtext && <small>{subtext}</small>}
    </div>
  );
}
