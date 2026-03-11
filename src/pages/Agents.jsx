import { useState, useEffect } from 'react';
import { agentsApi } from '../utils/api';
import { PIPELINE_STAGES } from '../utils/constants';

export default function Agents() {
  const [performance, setPerformance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    agentsApi.getPerformance()
      .then(r => setPerformance(r.data.performance.sort((a, b) => b.bookedLeads - a.bookedLeads)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-[#5c6275] text-sm">Loading...</div>;

  return (
    <div className="p-7">
      <div className="mb-6">
        <h1 className="page-title">Agent Performance</h1>
        <p className="page-sub">Leaderboard & stage breakdown</p>
      </div>

      {/* Leaderboard */}
      <div className="flex flex-col gap-3 mb-6">
        {performance.map((a, i) => (
          <div key={a._id}
            className={`card flex items-center gap-4 flex-wrap hover:translate-x-1 transition-transform
              ${i === 0 ? 'border-amber-500/40 bg-amber-500/5' : i === 1 ? 'border-slate-400/40' : i === 2 ? 'border-amber-700/40' : ''}`}>
            <div className="text-xl w-7 text-center">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</div>
            <div className="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-white flex-shrink-0" style={{ background: a.color }}>
              {a.avatar}
            </div>
            <div className="flex-1 min-w-[120px]">
              <div className="font-bold text-base">{a.name}</div>
              <div className="text-xs text-[#5c6275]">{a.email}</div>
              <div className="text-xs text-[#5c6275]">{a.phone}</div>
            </div>
            <div className="flex gap-4 flex-wrap">
              {[['Total', a.totalLeads, ''], ['Active', a.totalLeads - a.bookedLeads - (a.stageBreakdown?.Lost || 0), 'text-amber-400'],
                ['Booked', a.bookedLeads, 'text-green-400'], ['Visits', a.totalVisits, 'text-blue-400'],
                [`${a.conversionRate}%`, null, 'text-purple-400']].map(([v, cnt, cls], j) => (
                <div key={j} className="text-center">
                  <div className={`text-xl font-extrabold font-display ${cls}`}>{cnt !== null ? cnt : v}</div>
                  <div className="text-[10px] text-[#5c6275] uppercase tracking-wide">{cnt !== null ? v : 'Conv.'}</div>
                </div>
              ))}
            </div>
            <div className="min-w-[110px]">
              <div className="text-[10px] text-[#5c6275] mb-1">Conversion</div>
              <div className="h-1.5 bg-bg-4 rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${a.conversionRate}%`, background: a.color }} />
              </div>
              <div className="text-xs text-[#9197ad] font-semibold mt-1">{a.conversionRate}%</div>
            </div>
          </div>
        ))}
      </div>

      {/* Breakdown table */}
      <div className="card overflow-hidden p-0">
        <div className="p-4 border-b border-border">
          <h2 className="font-bold text-sm">Stage Breakdown by Agent</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">Agent</th>
                {PIPELINE_STAGES.map(s => <th key={s} className="table-th">{s}</th>)}
                <th className="table-th">Total</th>
              </tr>
            </thead>
            <tbody>
              {performance.map(a => (
                <tr key={a._id} className="hover:bg-bg-3 transition-colors">
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded flex items-center justify-center text-[9px] font-bold text-white" style={{ background: a.color }}>{a.avatar}</div>
                      <span className="font-medium">{a.name.split(' ')[0]}</span>
                    </div>
                  </td>
                  {PIPELINE_STAGES.map(s => {
                    const cnt = a.stageBreakdown?.[s] || 0;
                    return (
                      <td key={s} className="table-td text-center">
                        {cnt > 0
                          ? <span className="inline-block bg-primary text-white text-xs font-bold px-2 py-0.5 rounded">{cnt}</span>
                          : <span className="text-[#5c6275]">—</span>}
                      </td>
                    );
                  })}
                  <td className="table-td text-center font-bold">{a.totalLeads}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
