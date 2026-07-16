export const formatKg = (value) => `${Number(value || 0).toFixed(2)} kg CO₂e`;
export const formatNumber = (value) => Number(value || 0).toLocaleString();
export const formatPercent = (value) => `${Number(value || 0).toFixed(2)}%`;
export const humanizeKey = (value) => String(value || '')
  .replace(/_/g, ' ')
  .replace(/\b\w/g, (match) => match.toUpperCase());
