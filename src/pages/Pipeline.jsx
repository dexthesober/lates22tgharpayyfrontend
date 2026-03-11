import { useState, useEffect, useCallback } from 'react';
import { leadsApi, agentsApi } from '../utils/api';
import { PIPELINE_STAGES, STAGE_COLORS, STAGE_ICONS, timeAgo, isStale } from '../utils/constants';
import LeadModal from '../components/LeadModal';
import toast from 'react-hot-toast';

export default function Pipeline() {
  const [leads, setLeads] = useState([]);
  const [agents, setAgents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [dragged, setDragged] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    try {
      const [leadsRes, agentsRes] = await Promise.all([
        leadsApi.getAll({ limit: 200 }),
        agentsApi.getAll(),
      ]);
      setLeads(leadsRes.data.leads);
      setAgents(agentsRes.data.agents);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleDrop = async (stage) => {
    if (!dragged || dragged.stage === stage) return;
    // Optimistic update
    setLeads(prev => prev.map(l => l._id === dragged._id ? { ...l, stage } : l));
    try {
      await leadsApi.updateStage(dragged._id, stage);
      toast.success(`Moved to ${stage}`);
    } catch {
      toast.error('Failed to update stage');
      setLeads(prev => prev.map(l => l._id === dragged._id ? { ...l, stage: dragged.stage } : l));
    }
    setDragged(null);
    setDragOver(null);
  };

  if (loading) return <div className="p-8 text-[#5c6275] text-sm">Loading pipeline...</div>;

  return (
    <div className="p-5 min-h-full flex flex-col">
      {selected && <LeadModal leadId={selected} agents={agents} onClose={() => setSelected(null)} onUpdate={fetchAll} />}

      <div className="flex justify-between items-start mb-5 flex-wrap gap-3">
        <div>
          <h1 className="page-title">Pipeline</h1>
          <p className="page-sub">Drag & drop leads to update stage</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {PIPELINE_STAGES.map(s => (
            <div key={s} className="flex items-center gap-1.5 text-xs text-[#5c6275]">
              <div className="w-2 h-2 rounded-full" style={{ background: STAGE_COLORS[s] }} />
              {leads.filter(l => l.stage === s).length}
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-4 flex-1">
        {PIPELINE_STAGES.map(stage => {
          const stageLeads = leads.filter(l => l.stage === stage);
          const isOver = dragOver === stage;
          return (
            <div key={stage}
              className={`min-w-[200px] w-[200px] bg-bg-2 border rounded-xl flex flex-col max-h-[calc(100vh-180px)] flex-shrink-0 transition-all ${isOver ? 'border-primary bg-primary/5' : 'border-border'}`}
              onDragOver={e => { e.preventDefault(); setDragOver(stage); }}
              onDrop={() => handleDrop(stage)}
              onDragLeave={() => setDragOver(null)}>

              {/* Column header */}
              <div className="p-3 pb-2.5 flex items-center justify-between flex-shrink-0" style={{ borderTop: `3px solid ${STAGE_COLORS[stage]}`, borderRadius: '10px 10px 0 0' }}>
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <span>{STAGE_ICONS[stage]}</span>
                  <span className="truncate">{stage}</span>
                </div>
                <span className="text-xs font-bold px-1.5 py-0.5 rounded-full flex-shrink-0"
                  style={{ background: STAGE_COLORS[stage] + '22', color: STAGE_COLORS[stage] }}>
                  {stageLeads.length}
                </span>
              </div>

              {/* Cards */}
              <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-2">
                {stageLeads.map(lead => {
                  const ag = lead.assignedAgent;
                  const stale = isStale(lead);
                  return (
                    <div key={lead._id}
                      draggable
                      onDragStart={() => setDragged(lead)}
                      onDragEnd={() => { setDragged(null); setDragOver(null); }}
                      onClick={() => setSelected(lead._id)}
                      className={`bg-bg-3 border rounded-lg p-2.5 cursor-grab active:cursor-grabbing hover:border-border-2 hover:-translate-y-0.5 transition-all select-none
                        ${dragged?._id === lead._id ? 'opacity-40' : ''}
                        ${stale ? 'border-l-2 border-amber-500/50' : 'border-border'}`}>
                      <div className="flex items-start justify-between mb-1.5">
                        <div className="text-sm font-semibold leading-tight">{lead.name}</div>
                        {stale && <span className="text-xs flex-shrink-0 ml-1">⏰</span>}
                      </div>
                      <div className="text-xs text-[#5c6275] mb-2">📱 {lead.phone}</div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] bg-bg-4 border border-border rounded px-1.5 py-0.5 text-[#9197ad]">{lead.source}</span>
                        {lead.budget && <span className="text-[10px] text-[#5c6275]">₹{lead.budget}</span>}
                      </div>
                      <div className="flex items-center gap-1.5 mt-2">
                        {ag && <div className="w-4 h-4 rounded flex items-center justify-center text-[7px] font-bold text-white flex-shrink-0" style={{ background: ag.color }}>{ag.avatar}</div>}
                        <span className="text-[10px] text-[#9197ad] flex-1 truncate">{ag?.name?.split(' ')[0]}</span>
                        <span className="text-[10px] text-[#5c6275]">{timeAgo(lead.lastActivity)}</span>
                      </div>
                    </div>
                  );
                })}
                {stageLeads.length === 0 && (
                  <div className={`text-center text-xs text-[#5c6275] py-6 rounded-lg border-2 border-dashed ${isOver ? 'border-primary text-primary-light' : 'border-border'}`}>
                    {isOver ? 'Drop here' : 'No leads'}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
