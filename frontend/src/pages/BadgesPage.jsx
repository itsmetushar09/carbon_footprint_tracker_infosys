import { useEffect, useMemo, useState } from 'react';
import { Award, Flame, Sprout, Target } from 'lucide-react';
import api from '../api/client';
import { formatKg } from '../utils/format';

const BADGE_RULES = [
  { code: 'FIRST_LOG', label: 'First Step', icon: Sprout, test: ({ activityCount }) => activityCount >= 1, description: 'Logged your first carbon activity.' },
  { code: 'TRACKED_10KG', label: '10 kg Tracked', icon: Award, test: ({ totalEmission }) => totalEmission >= 10, description: 'Tracked at least 10 kg CO₂e.' },
  { code: 'TRACKED_25KG', label: '25 kg Tracked', icon: Award, test: ({ totalEmission }) => totalEmission >= 25, description: 'Tracked at least 25 kg CO₂e.' },
  { code: 'TRACKED_50KG', label: '50 kg Tracked', icon: Flame, test: ({ totalEmission }) => totalEmission >= 50, description: 'Tracked at least 50 kg CO₂e.' },
  { code: 'GOAL_ACHIEVED', label: 'Goal Crusher', icon: Target, test: ({ achievedGoals }) => achievedGoals >= 1, description: 'Achieved a sustainability goal.' }
];

export default function BadgesPage() {
  const [activities, setActivities] = useState([]);
  const [goals, setGoals] = useState([]);

  useEffect(() => {
    const load = async () => {
      const [activitiesResponse, goalsResponse] = await Promise.all([
        api.get('/api/user/activities'),
        api.get('/api/user/goals')
      ]);
      setActivities(activitiesResponse.data);
      setGoals(goalsResponse.data);
    };
    load();
  }, []);

  const stats = useMemo(() => {
    const totalEmission = activities.reduce((sum, item) => sum + Number(item.emissionKg || 0), 0);
    return {
      totalEmission,
      activityCount: activities.length,
      achievedGoals: goals.filter((goal) => goal.status === 'ACHIEVED').length
    };
  }, [activities, goals]);

  return (
    <div className="page-stack">
      <div className="page-header"><div><h2>Badges & achievements</h2><p>Visualize milestone progress and celebrate consistent low-carbon habits.</p></div></div>
      <div className="card-grid three">
        {BADGE_RULES.map((badge) => {
          const Icon = badge.icon;
          const earned = badge.test(stats);
          return (
            <div key={badge.code} className={`panel premium-panel badge-card ${earned ? 'earned' : ''}`}>
              <div className="icon-badge"><Icon size={18} /></div>
              <strong>{badge.label}</strong>
              <p>{badge.description}</p>
              <small>{earned ? 'Unlocked' : 'In progress'}</small>
            </div>
          );
        })}
      </div>
      <div className="panel premium-panel">
        <div className="panel-header"><h3>Achievement summary</h3><span>{activities.length} tracked activities</span></div>
        <div className="metrics-list">
          <div><span>Total emission tracked</span><strong>{formatKg(stats.totalEmission)}</strong></div>
          <div><span>Goals achieved</span><strong>{stats.achievedGoals}</strong></div>
          <div><span>Activity count</span><strong>{stats.activityCount}</strong></div>
        </div>
      </div>
    </div>
  );
}
