import { useState, useEffect, useCallback } from 'react';
import { leadsApi, agentsApi } from '../utils/api';
import { PIPELINE_STAGES, SOURCES, timeAgo, isStale } from '../utils/constants';
import StageBadge from '../components/StageBadge';
import AgentAvatar from '../components/AgentAvatar';
import LeadModal from '../components/LeadModal';
import { Search, RefreshCw } from 'lucide-react';

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [agents, setAgents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const [filters, setFilters] = useState({ search: '', stage: '', source: '', agent: '', sort: '-createdAt' });

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.stage) params.stage = filters.stage;
      if (filters.source) params.source = filters.source;
      if (filters.agent) params.agent = filters.agent;
      params.sort = filters.sort;
      params.limit = 100;

      const res = await leadsApi.getAll(params);
      setLeads(res.data.leads);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);
  useEffect(() => { agentsApi.getAll().then(r => setAgents(r.data.agents)).catch(() => {}); }, []);

  const set = (k, v) => setFilters(p => ({ ...p, [k]: v }));

  return (
    <div className="p-7">
      {selected && (
        <LeadModal
          leadId={selected}
          agents={agents}
          onClose={() => setSelected(null)}
          onUpdate={fetchLeads}
        />
      )}

      <div className="flex justify-between items-start mb-5 flex-wrap gap-3">
        <div>
          <h1 className="page-title">All Leads</h1>
          <p className="page-sub">{total} leads total</p>
        </div>
        <button onClick={fetchLeads} className="btn-ghost flex items-center gap-1.5">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2.5 mb-5 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5c6275]" />
          <input className="input pl-8" placeholder="Search name, phone, email..."
            value={filters.search} onChange={e => set('search', e.target.value)} />
        </div>
        <select className="select" value={filters.stage} onChange={e => set('stage', e.target.value)}>
          <option value="">All Stages</option>
          {PIPELINE_STAGES.map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="select" value={filters.source} onChange={e => set('source', e.target.value)}>
          <option value="">All Sources</option>
          {SOURCES.map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="select" value={filters.agent} onChange={e => set('agent', e.target.value)}>
          <option value="">All Agents</option>
          {agents.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}
        </select>
        <select className="select" value={filters.sort} onChange={e => set('sort', e.target.value)}>
          <option value="-createdAt">Newest First</option>
          <option value="createdAt">Oldest First</option>
          <option value="name">Name A–Z</option>
          <option value="-lastActivity">Last Active</option>
        </select>
      </div>

      <div className="card p-0 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-th">Lead</th>
              <th className="table-th">Contact</th>
              <th className="table-th">Source</th>
              <th className="table-th">Stage</th>
              <th className="table-th">Agent</th>
              <th className="table-th">Created</th>
              <th className="table-th">Last Active</th>
              <th className="table-th"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="table-td text-center text-[#5c6275] py-12">Loading...</td></tr>
            ) : leads.length === 0 ? (
              <tr><td colSpan={8} className="table-td text-center text-[#5c6275] py-12">No leads found</td></tr>
            ) : leads.map(lead => {
              const stale = isStale(lead);
              return (
                <tr key={lead._id} className={`hover:bg-bg-3 transition-colors ${stale ? 'bg-amber-500/5' : ''}`}>
                  <td className="table-td">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center font-bold text-xs text-white flex-shrink-0">
                        {lead.name?.[0]}
                      </div>
                      <div>
                        <div className="text-sm font-semibold">{lead.name}</div>
                        {stale && <div className="text-[10px] text-amber-400">⏰ Follow-up needed</div>}
                      </div>
                    </div>
                  </td>
                  <td className="table-td">
                    <div className="text-xs text-[#9197ad]">📱 {lead.phone}</div>
                    <div className="text-xs text-[#5c6275]">✉️ {lead.email}</div>
                  </td>
                  <td className="table-td">
                    <span className="text-xs bg-bg-4 border border-border-2 rounded px-2 py-0.5 text-[#9197ad]">{lead.source}</span>
                  </td>
                  <td className="table-td"><StageBadge stage={lead.stage} /></td>
                  <td className="table-td">
                    <div className="flex items-center gap-1.5">
                      <AgentAvatar agent={lead.assignedAgent} size="xs" />
                      <span className="text-xs">{lead.assignedAgent?.name?.split(' ')[0]}</span>
                    </div>
                  </td>
                  <td className="table-td text-xs text-[#5c6275] whitespace-nowrap">{timeAgo(lead.createdAt)}</td>
                  <td className="table-td text-xs text-[#5c6275] whitespace-nowrap">{timeAgo(lead.lastActivity)}</td>
                  <td className="table-td">
                    <button onClick={() => setSelected(lead._id)}
                      className="text-xs bg-bg-3 border border-border text-[#9197ad] px-3 py-1.5 rounded-lg hover:bg-primary hover:text-white hover:border-primary transition-colors whitespace-nowrap">
                      View →
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
