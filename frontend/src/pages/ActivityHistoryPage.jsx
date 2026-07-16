import { useEffect, useState } from 'react';
import api from '../api/client';
import DateFilterBar from '../components/DateFilterBar';
import DataTable from '../components/DataTable';
import { buildDateQuery, formatRangeLabel, getPresetRange } from '../utils/dateRange';
import { formatKg, humanizeKey } from '../utils/format';

export default function ActivityHistoryPage() {
  const [range, setRange] = useState(getPresetRange('last30'));
  const [rows, setRows] = useState([]);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get(`/api/user/activities${buildDateQuery(range)}`);
      setRows(data.map((item) => ({ ...item, quantityLabel: `${item.quantity} ${item.unit}` })));
    };
    load();
  }, [range]);

  return (
    <div className="page-stack">
      <div className="page-header"><div><span className="eyebrow-text">History range: {formatRangeLabel(range)}</span><h2>Activity history</h2><p>Search, paginate, and review your carbon activity history with sticky table headers.</p></div></div>
      <DateFilterBar range={range} onChange={setRange} />
      <div className="panel premium-panel">
        <DataTable
          rows={rows}
          pageSize={8}
          columns={[
            { key: 'logDate', label: 'Date' },
            { key: 'category', label: 'Category', render: (value) => humanizeKey(value) },
            { key: 'activityType', label: 'Activity', render: (value) => humanizeKey(value) },
            { key: 'quantityLabel', label: 'Quantity' },
            { key: 'notes', label: 'Notes' },
            { key: 'emissionKg', label: 'Emission', render: (value) => formatKg(value) }
          ]}
        />
      </div>
    </div>
  );
}
