import { useState, useEffect } from 'react';
import { leadsApi } from '../utils/api';
import { PIPELINE_STAGES, STAGE_COLORS, PROPERTIES, fmtDate, timeAgo } from '../utils/constants';
import StageBadge from './StageBadge';
import AgentAvatar from './AgentAvatar';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { X } from 'lucide-react';

const TL_ICONS = { lead_created: '🆕', stage_change: '🔀', assigned: '👤', reassigned: '🔄', visit_scheduled: '📅', note: '📝', visit_completed: '✅' };

export default function LeadModal({ leadId, agents, onClose, onUpdate }) {
  const { isAdmin } = useAuth();
  const [lead, setLead] = useState(null);
  const [tab, setTab] = useState('details');
  const [note, setNote] = useState('');
  const [vf, setVf] = useState({ property: '', date: '', time: '', notes: '' });
  const [showVF, setShowVF] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    leadsApi.getOne(leadId)
      .then(r => {
        setLead(r.data.lead);
        setNote(r.data.lead.notes || '');
      })
      .catch(err => {
        toast.error(err.response?.data?.message || 'Failed to load lead');
        onClose();
      });
  }, [leadId, onClose]);

  const refresh = async () => {
    const r = await leadsApi.getOne(leadId);
    setLead(r.data.lead);
    onUpdate?.();
  };

  const handleStage = async (stage) => {
    try {
      await leadsApi.updateStage(leadId, stage);
      await refresh();
      toast.success(`Stage → ${stage}`);
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to update stage';
      toast.error(errorMsg);
    }
  };

  const handleReassign = async (agentId) => {
    try {
      await leadsApi.reassign(leadId, agentId);
      await refresh();
      toast.success('Lead reassigned');
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to reassign lead';
      toast.error(errorMsg);
    }
  };

  const handleVisit = async () => {
    if (!vf.property || !vf.date || !vf.time) { 
      toast.error('Fill all visit fields'); 
      return; 
    }
    setSaving(true);
    try {
      await leadsApi.addVisit(leadId, vf);
      await refresh();
      setVf({ property: '', date: '', time: '', notes: '' });
      setShowVF(false);
      toast.success('Visit scheduled!');
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to schedule visit';
      toast.error(errorMsg);
    }
    setSaving(false);
  };

  const handleOutcome = async (visitId, outcome) => {
    try {
      await leadsApi.updateVisitOutcome(leadId, visitId, outcome);
      await refresh();
      toast.success('Visit outcome saved');
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to update outcome';
      toast.error(errorMsg);
    }
  };

  const handleNote = async () => {
    setSaving(true);
    try {
      await leadsApi.updateNote(leadId, note);
      await refresh();
      toast.success('Note saved');
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to save note';
      toast.error(errorMsg);
    }
    setSaving(false);
  };

  if (!lead) return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="text-[#5c6275] text-sm">Loading...</div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-bg-2 border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-slide-up" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-lg font-black text-white flex-shrink-0">
              {lead.name?.[0]}
            </div>
            <div>
              <div className="text-lg font-bold">{lead.name}</div>
              <div className="flex items-center gap-2 text-xs text-[#5c6275] flex-wrap mt-0.5">
                <span>📱 {lead.phone}</span>
                {lead.email && <span>✉️ {lead.email}</span>}
                <span className="bg-bg-4 border border-border-2 rounded px-1.5 py-0.5">{lead.source}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 bg-bg-3 border border-border rounded-lg flex items-center justify-center text-[#9197ad] hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors flex-shrink-0">
            <X size={14} />
          </button>
        </div>

        {/* Stage bar */}
        <div className="flex gap-1.5 px-5 py-3 border-b border-border overflow-x-auto flex-shrink-0">
          {PIPELINE_STAGES.map(s => (
            <button key={s} onClick={() => handleStage(s)}
              className="px-2.5 py-1 rounded-full border text-xs font-semibold whitespace-nowrap transition-all"
              style={lead.stage === s
                ? { background: STAGE_COLORS[s], color: '#fff', borderColor: STAGE_COLORS[s] }
                : { background: 'transparent', color: '#9197ad', borderColor: '#2a2f3f' }}>
              {s}
            </button>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-0 px-5 border-b border-border flex-shrink-0">
          {['details', 'timeline', 'visits', 'notes'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors capitalize ${tab === t ? 'text-primary-light border-primary-light' : 'text-[#5c6275] border-transparent hover:text-white'}`}>
              {t}
              {t === 'visits' && lead.visits?.length > 0 && (
                <span className="ml-1.5 bg-primary text-white text-[9px] px-1.5 rounded-full">{lead.visits.length}</span>
              )}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {/* Details */}
          {tab === 'details' && (
            <div className="grid grid-cols-2 gap-4">
              {[['Occupation', lead.occupation || '—'], ['Budget', lead.budget ? `₹${lead.budget}/mo` : '—'],
                ['Preferred Area', lead.preferredArea || '—'], ['Location', lead.location],
                ['Created', fmtDate(lead.createdAt)], ['Last Activity', timeAgo(lead.lastActivity)]].map(([l, v]) => (
                <div key={l}>
                  <div className="text-[10px] font-bold text-[#5c6275] uppercase tracking-widest mb-1">{l}</div>
                  <div className="text-sm font-medium">{v}</div>
                </div>
              ))}
              <div className="col-span-2">
                <div className="text-[10px] font-bold text-[#5c6275] uppercase tracking-widest mb-2">Assigned Agent</div>
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-sm font-semibold"
                    style={{ background: (lead.assignedAgent?.color || '#6366f1') + '22', color: lead.assignedAgent?.color || '#6366f1' }}>
                    <AgentAvatar agent={lead.assignedAgent} size="xs" />
                    {lead.assignedAgent?.name}
                  </div>
                  {isAdmin && (
                    <select className="select text-xs py-1.5" defaultValue="" onChange={e => e.target.value && handleReassign(e.target.value)}>
                      <option value="" disabled>Reassign to...</option>
                      {agents.filter(a => a._id !== lead.assignedAgent?._id).map(a => (
                        <option key={a._id} value={a._id}>{a.name}</option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Timeline */}
          {tab === 'timeline' && (
            <div className="flex flex-col gap-3">
              {[...(lead.timeline || [])].reverse().map((ev, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="w-7 h-7 bg-bg-3 border border-border rounded-lg flex items-center justify-center text-sm flex-shrink-0">
                    {TL_ICONS[ev.type] || '📌'}
                  </div>
                  <div>
                    <div className="text-sm">{ev.message}</div>
                    <div className="text-xs text-[#5c6275] mt-0.5">{fmtDate(ev.createdAt)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Visits */}
          {tab === 'visits' && (
            <div className="flex flex-col gap-3">
              {lead.visits?.map(v => (
                <div key={v._id} className="bg-bg-3 border border-border rounded-xl p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm">🏠 {v.property}</span>
                    {v.outcome ? (
                      <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full capitalize">{v.outcome}</span>
                    ) : (
                      <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">Scheduled</span>
                    )}
                  </div>
                  <div className="text-xs text-[#9197ad] mb-2">📅 {v.date} at {v.time}</div>
                  {v.notes && <div className="text-xs text-[#5c6275]">{v.notes}</div>}
                  {!v.outcome && (
                    <select className="select text-xs mt-2 py-1.5 w-full" defaultValue=""
                      onChange={e => e.target.value && handleOutcome(v._id, e.target.value)}>
                      <option value="" disabled>Mark Outcome</option>
                      <option value="interested">Interested</option>
                      <option value="booked">Booked ✅</option>
                      <option value="not_interested">Not Interested</option>
                      <option value="rescheduled">Rescheduled</option>
                    </select>
                  )}
                </div>
              ))}
              {!lead.visits?.length && <div className="text-center text-[#5c6275] text-sm py-4">No visits yet</div>}

              {showVF ? (
                <div className="bg-bg-3 border border-border rounded-xl p-4 flex flex-col gap-3">
                  <div className="font-semibold text-sm">Schedule a Visit</div>
                  <select className="select w-full" value={vf.property} onChange={e => setVf(p => ({ ...p, property: e.target.value }))}>
                    <option value="">Select Property</option>
                    {PROPERTIES.map(p => <option key={p.id} value={p.name}>{p.name} — {p.location} (₹{p.price}/mo)</option>)}
                  </select>
                  <div className="flex gap-2">
                    <input type="date" className="input flex-1" value={vf.date} min={new Date().toISOString().split('T')[0]} onChange={e => setVf(p => ({ ...p, date: e.target.value }))} />
                    <input type="time" className="input flex-1" value={vf.time} onChange={e => setVf(p => ({ ...p, time: e.target.value }))} />
                  </div>
                  <textarea className="input resize-none" rows={2} placeholder="Notes (optional)" value={vf.notes} onChange={e => setVf(p => ({ ...p, notes: e.target.value }))} />
                  <div className="flex gap-2 justify-end">
                    <button className="btn-secondary" onClick={() => setShowVF(false)}>Cancel</button>
                    <button className="btn-primary" onClick={handleVisit} disabled={saving}>{saving ? 'Scheduling...' : 'Schedule Visit'}</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setShowVF(true)}
                  className="w-full py-2.5 rounded-xl border border-dashed border-primary text-primary-light text-sm font-semibold hover:bg-primary hover:text-white hover:border-solid transition-all">
                  + Schedule Visit
                </button>
              )}
            </div>
          )}

          {/* Notes */}
          {tab === 'notes' && (
            <div className="flex flex-col gap-3">
              <textarea className="input resize-none h-36" rows={6} placeholder="Add notes about this lead..." value={note} onChange={e => setNote(e.target.value)} />
              <button className="btn-primary self-end" onClick={handleNote} disabled={saving}>{saving ? 'Saving...' : 'Save Note'}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
