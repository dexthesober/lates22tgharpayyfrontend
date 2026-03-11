import { useState, useEffect } from 'react';
import { leadsApi } from '../utils/api';
import { PIPELINE_STAGES, STAGE_COLORS, SOURCE_COLORS, timeAgo } from '../utils/constants';
import StageBadge from '../components/StageBadge';
import AgentAvatar from '../components/AgentAvatar';

function StatCard({ label, value, sub, color, icon }) {
  return (
    <div className="card relative overflow-hidden hover:-translate-y-0.5 transition-transform cursor-default">
      <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: color }} />
      <div className="text-2xl mb-3">{icon}</div>
      <div className="text-3xl font-extrabold font-display" style={{ color }}>{value ?? '—'}</div>
      <div className="text-sm text-[#9197ad] mt-1">{label}</div>
      {sub && <div className="text-xs text-[#5c6275] mt-0.5">{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leadsApi.getStats()
      .then(res => setStats(res.data.stats))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-[#5c6275] text-sm">Loading dashboard...</div>;

  const stageMap = stats?.stageStats?.reduce((a, s) => ({ ...a, [s._id]: s.count }), {}) || {};
  const sourceMap = stats?.sourceStats?.reduce((a, s) => ({ ...a, [s._id]: s.count }), {}) || {};
  const booked = stageMap['Booked'] || 0;
  const total = stats?.total || 0;
  const visits = (stageMap['Visit Scheduled'] || 0) + (stageMap['Visit Completed'] || 0);
  const conv = total > 0 ? Math.round((booked / total) * 100) : 0;

  return (
    <div className="p-7 min-h-full">
      <div className="flex justify-between items-start mb-6 flex-wrap gap-3">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">Gharpayy CRM — Live overview</p>
        </div>
        <div className="text-xs text-[#5c6275]">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* Stale leads warning */}
      {stats?.staleCount > 0 && (
        <div className="mb-5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-2.5 text-sm text-amber-300">
          <span>⏰</span>
          <span><strong>{stats.staleCount}</strong> leads have been inactive for over 24 hours and need follow-up</span>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Leads" value={total} sub={`+${stats?.todayNew || 0} today`} color="#6366f1" icon="👥" />
        <StatCard label="Visits Scheduled" value={visits} sub="This month" color="#3b82f6" icon="🏠" />
        <StatCard label="Bookings" value={booked} sub={`${conv}% conversion`} color="#22c55e" icon="✅" />
        <StatCard label="Follow-ups Due" value={stats?.staleCount || 0} sub="Inactive > 24h" color="#f59e0b" icon="⏰" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Pipeline */}
        <div className="card">
          <h2 className="font-bold text-sm mb-4">Pipeline Overview</h2>
          <div className="flex flex-col gap-2.5">
            {PIPELINE_STAGES.map(stage => {
              const cnt = stageMap[stage] || 0;
              const pct = total > 0 ? Math.round((cnt / total) * 100) : 0;
              return (
                <div key={stage} className="flex items-center gap-3">
                  <div className="text-xs text-[#9197ad] w-36 flex-shrink-0">{stage}</div>
                  <div className="flex-1 h-1.5 bg-bg-4 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, background: STAGE_COLORS[stage] }} />
                  </div>
                  <div className="text-xs text-[#5c6275] w-5 text-right">{cnt}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Agent leaderboard */}
        <div className="card">
          <h2 className="font-bold text-sm mb-4">🏆 Agent Leaderboard</h2>
          <div className="flex flex-col gap-3">
            {(stats?.agentStats || []).sort((a, b) => b.booked - a.booked).map((a, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <div className="text-sm font-bold text-[#5c6275] w-5">#{i + 1}</div>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                  style={{ background: a.color || '#6366f1' }}>
                  {a.avatar}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold">{a.name}</div>
                  <div className="text-xs text-[#5c6275]">{a.total} total · {a.booked} booked</div>
                </div>
                <div className="text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{ background: (a.color || '#6366f1') + '22', color: a.color || '#6366f1' }}>
                  {a.total}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent leads */}
        <div className="card">
          <h2 className="font-bold text-sm mb-4">Recent Leads</h2>
          <div className="flex flex-col gap-3">
            {(stats?.recentLeads || []).map(lead => (
              <div key={lead._id} className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center font-bold text-sm text-white flex-shrink-0">
                  {lead.name?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">{lead.name}</div>
                  <div className="text-xs text-[#5c6275]">{lead.source} · {lead.phone}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <StageBadge stage={lead.stage} size="xs" />
                  <div className="text-[10px] text-[#5c6275] mt-0.5">{timeAgo(lead.createdAt)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sources */}
        <div className="card">
          <h2 className="font-bold text-sm mb-4">Lead Sources</h2>
          <div className="flex flex-col gap-2.5">
            {Object.entries(SOURCE_COLORS).map(([src, color]) => {
              const cnt = sourceMap[src] || 0;
              const pct = total > 0 ? Math.round((cnt / total) * 100) : 0;
              return (
                <div key={src} className="flex items-center gap-2.5">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
                  <div className="text-xs text-[#9197ad] w-24">{src}</div>
                  <div className="flex-1 h-1.5 bg-bg-4 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color + '99' }} />
                  </div>
                  <div className="text-xs text-[#5c6275] w-4 text-right">{cnt}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
