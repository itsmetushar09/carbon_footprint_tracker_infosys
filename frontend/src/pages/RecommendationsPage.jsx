import { useEffect, useState } from 'react';
import { Lightbulb, Sparkles, TrendingDown } from 'lucide-react';
import api from '../api/client';
import DateFilterBar from '../components/DateFilterBar';
import StatusCard from '../components/StatusCard';
import { buildDateQuery, formatRangeLabel, getPresetRange } from '../utils/dateRange';
import { formatKg, formatPercent, humanizeKey } from '../utils/format';

export default function RecommendationsPage() {
  const [range, setRange] = useState(getPresetRange('last30'));
  const [recommendations, setRecommendations] = useState([]);
  const [benchmark, setBenchmark] = useState(null);

  useEffect(() => {
    const load = async () => {
      const query = buildDateQuery(range);
      const [recommendationsResponse, benchmarkResponse] = await Promise.all([
        api.get(`/api/user/dashboard/recommendations${query}`),
        api.get(`/api/user/dashboard/benchmark${query}`)
      ]);
      setRecommendations(recommendationsResponse.data);
      setBenchmark(benchmarkResponse.data);
    };
    load();
  }, [range]);

  if (!benchmark) return <p>Loading recommendations...</p>;

  return (
    <div className="page-stack">
      <div className="page-header"><div><span className="eyebrow-text">Optimization range: {formatRangeLabel(range)}</span><h2>Recommendations</h2><p>Focused suggestions for the emission sources that matter most in your selected date window.</p></div></div>
      <DateFilterBar range={range} onChange={setRange} />
      <div className="card-grid three">
        <StatusCard icon={<TrendingDown size={18} />} label="Your Footprint" value={formatKg(benchmark.yourFootprint ?? benchmark.your30DayFootprint)} />
        <StatusCard icon={<Sparkles size={18} />} label="Platform Average" value={formatKg(benchmark.platformAverage)} accent="teal" />
        <StatusCard icon={<Lightbulb size={18} />} label="Percentile" value={formatPercent(benchmark.percentile)} accent="blue" />
      </div>
      <div className="recommendation-grid">
        {recommendations.map((item) => (
          <div className="panel premium-panel recommendation-card large" key={item.activityType}>
            <div className="icon-badge"><Lightbulb size={16} /></div>
            <strong>{humanizeKey(item.activityType)}</strong>
            <p>{item.tip}</p>
            <small>{formatKg(item.emissionKg)} during selected range</small>
          </div>
        ))}
      </div>
    </div>
  );
}
