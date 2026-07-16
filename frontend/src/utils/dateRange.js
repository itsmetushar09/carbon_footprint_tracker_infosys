export const DATE_PRESETS = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'last7', label: 'Last 7 Days' },
  { key: 'last30', label: 'Last 30 Days' },
  { key: 'thisMonth', label: 'This Month' },
  { key: 'custom', label: 'Custom Range' }
];

const toInputDate = (date) => date.toISOString().slice(0, 10);

export function getPresetRange(preset) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(today);
  const start = new Date(today);

  switch (preset) {
    case 'today':
      break;
    case 'yesterday':
      start.setDate(start.getDate() - 1);
      end.setDate(end.getDate() - 1);
      break;
    case 'last7':
      start.setDate(start.getDate() - 6);
      break;
    case 'last30':
      start.setDate(start.getDate() - 29);
      break;
    case 'thisMonth':
      start.setDate(1);
      break;
    default:
      return { preset: 'custom', startDate: toInputDate(today), endDate: toInputDate(today) };
  }

  return { preset, startDate: toInputDate(start), endDate: toInputDate(end) };
}

export function buildDateQuery(range, extra = {}) {
  const params = new URLSearchParams();
  if (range?.startDate) params.set('startDate', range.startDate);
  if (range?.endDate) params.set('endDate', range.endDate);
  Object.entries(extra).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') params.set(key, value);
  });
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function formatRangeLabel(range) {
  if (!range?.startDate || !range?.endDate) return 'Current period';
  const preset = DATE_PRESETS.find((item) => item.key === range.preset);
  if (preset && range.preset !== 'custom') return preset.label;
  return `${range.startDate} → ${range.endDate}`;
}
