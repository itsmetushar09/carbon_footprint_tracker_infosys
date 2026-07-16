import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import api from '../api/client';
import DateFilterBar from '../components/DateFilterBar';
import DataTable from '../components/DataTable';
import { buildDateQuery, formatRangeLabel, getPresetRange } from '../utils/dateRange';
import { formatKg } from '../utils/format';

export default function LeaderboardPage() {
  const [range, setRange] = useState(getPresetRange('last30'));
  const [rows, setRows] = useState([]);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get(`/api/user/dashboard/leaderboard${buildDateQuery(range)}`);
      setRows(data);
    };
    load();
  }, [range]);

  return (
    <div className="page-stack">
      <div className="page-header"><div><span className="eyebrow-text">Leaderboard range: {formatRangeLabel(range)}</span><h2>Community leaderboard</h2><p>Compare the lowest-footprint participants across the selected period with searchable tables and pagination.</p></div></div>
      <DateFilterBar range={range} onChange={setRange} />
      <div className="panel premium-panel">
        <div className="panel-header"><h3>Top 50 leaderboard</h3><span><Trophy size={16} /> Community ranking</span></div>
        <DataTable
          rows={rows}
          pageSize={8}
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
