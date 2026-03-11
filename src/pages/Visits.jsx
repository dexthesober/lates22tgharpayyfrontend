// Visits.jsx
import { useState, useEffect, useCallback } from 'react';
import { leadsApi, agentsApi } from '../utils/api';
import { PROPERTIES } from '../utils/constants';
import toast from 'react-hot-toast';
import { Plus, X } from 'lucide-react';

export default function Visits() {
  const [leads, setLeads] = useState([]);
  const [agents, setAgents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ leadId: '', property: '', date: '', time: '', notes: '' });
  const [saving, setSaving] = useState(false);
  const [outcomes, setOutcomes] = useState({});

  const fetchAll = useCallback(async () => {
    const [lr, ar] = await Promise.all([leadsApi.getAll({ limit: 200 }), agentsApi.getAll()]);
    setLeads(lr.data.leads);
    setAgents(ar.data.agents);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const allVisits = leads.flatMap(l => l.visits?.map(v => ({
    ...v, lead: l, agent: agents.find(a => a._id === (l.assignedAgent?._id || l.assignedAgent))
  })) || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const upcoming = allVisits.filter(v => {
    const d = new Date(v.date + 'T' + (v.time || '10:00'));
    return d >= new Date() && !v.outcome;
  });
  const past = allVisits.filter(v => {
    const d = new Date(v.date + 'T' + (v.time || '10:00'));
    return d < new Date() || v.outcome;
  });

  const handleSubmit = async () => {
    if (!form.leadId || !form.property || !form.date || !form.time) { toast.error('Fill all required fields'); return; }
    setSaving(true);
    try {
      await leadsApi.addVisit(form.leadId, { property: form.property, date: form.date, time: form.time, notes: form.notes });
      toast.success('Visit scheduled!');
      setForm({ leadId: '', property: '', date: '', time: '', notes: '' });
      setShowForm(false);
      await fetchAll();
    } catch { toast.error('Failed to schedule visit'); }
    setSaving(false);
  };

  const handleOutcome = async (lead, visitId, outcome) => {
    try {
      await leadsApi.updateVisitOutcome(lead._id, visitId, outcome);
      toast.success('Outcome saved');
      await fetchAll();
    } catch { toast.error('Failed to save outcome'); }
  };

  return (
    <div className="p-7">
      <div className="flex justify-between items-start mb-5 flex-wrap gap-3">
        <div>
          <h1 className="page-title">Visit Management</h1>
          <p className="page-sub">{upcoming.length} upcoming · {past.length} past</p>
        </div>
        <button className="btn-primary flex items-center gap-1.5" onClick={() => setShowForm(true)}>
          <Plus size={15} /> Schedule Visit
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[['Total Visits', allVisits.length, 'var(--tw-color-white)'],
          ['Upcoming', upcoming.length, '#3b82f6'],
          ['Completed', past.length, '#10b981'],
          ['Bookings', leads.filter(l => l.stage === 'Booked').length, '#22c55e']].map(([l, v, c]) => (
          <div key={l} className="card text-center">
            <div className="text-2xl font-extrabold font-display" style={{ color: c }}>{v}</div>
            <div className="text-xs text-[#5c6275] mt-1">{l}</div>
          </div>
        ))}
      </div>

      {/* Schedule form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-bg-2 border border-border rounded-2xl w-full max-w-md shadow-2xl animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="font-bold text-base">Schedule a Visit</h2>
              <button onClick={() => setShowForm(false)} className="w-7 h-7 bg-bg-3 border border-border rounded-lg flex items-center justify-center text-[#9197ad] hover:text-white transition-colors"><X size={13} /></button>
            </div>
            <div className="p-5 flex flex-col gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#9197ad] mb-1.5">Lead *</label>
                <select className="select w-full" value={form.leadId} onChange={e => setForm(p => ({ ...p, leadId: e.target.value }))}>
                  <option value="">Select Lead</option>
                  {leads.filter(l => l.stage !== 'Booked' && l.stage !== 'Lost').map(l => (
                    <option key={l._id} value={l._id}>{l.name} — {l.phone}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#9197ad] mb-1.5">Property *</label>
                <select className="select w-full" value={form.property} onChange={e => setForm(p => ({ ...p, property: e.target.value }))}>
                  <option value="">Select Property</option>
                  {PROPERTIES.map(p => <option key={p.id} value={p.name}>{p.name} — {p.location} (₹{p.price}/mo)</option>)}
                </select>
              </div>
              <div className="flex gap-2.5">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-[#9197ad] mb-1.5">Date *</label>
                  <input type="date" className="input" value={form.date} min={new Date().toISOString().split('T')[0]} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-[#9197ad] mb-1.5">Time *</label>
                  <input type="time" className="input" value={form.time} onChange={e => setForm(p => ({ ...p, time: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#9197ad] mb-1.5">Notes</label>
                <textarea className="input resize-none" rows={2} value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} placeholder="Any special requirements..." />
              </div>
              <div className="flex gap-2 justify-end pt-1">
                <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button className="btn-primary" onClick={handleSubmit} disabled={saving}>{saving ? 'Scheduling...' : 'Schedule Visit'}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upcoming */}
      <div className="card mb-4">
        <h2 className="font-bold text-sm mb-4">📅 Upcoming Visits</h2>
        {upcoming.length === 0 ? <div className="text-center text-[#5c6275] text-sm py-6">No upcoming visits scheduled</div> : (
          <div className="flex flex-col gap-2.5">
            {upcoming.map(v => (
              <div key={v._id} className="flex items-center gap-4 p-3 bg-bg-3 rounded-xl border border-border border-l-4 border-l-blue-500">
                <div className="text-center min-w-[36px]">
                  <div className="text-xl font-black leading-none">{new Date(v.date).getDate()}</div>
                  <div className="text-[9px] uppercase font-bold text-[#5c6275]">{new Date(v.date).toLocaleString('en', { month: 'short' })}</div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{v.lead?.name}</div>
                  <div className="text-xs text-[#9197ad]">🏠 {v.property}</div>
                  <div className="text-xs text-[#5c6275]">🕐 {v.time} · 📱 {v.lead?.phone}</div>
                </div>
                {v.agent && <div className="flex items-center gap-1.5 text-xs text-[#9197ad] flex-shrink-0">
                  <div className="w-5 h-5 rounded flex items-center justify-center text-[8px] font-bold text-white" style={{ background: v.agent.color }}>{v.agent.avatar}</div>
                  {v.agent.name?.split(' ')[0]}
                </div>}
                <span className="text-xs font-semibold text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded-full flex-shrink-0">Upcoming</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Past */}
      <div className="card">
        <h2 className="font-bold text-sm mb-4">✅ Past Visits</h2>
        {past.length === 0 ? <div className="text-center text-[#5c6275] text-sm py-6">No past visits</div> : (
          <div className="flex flex-col gap-2.5">
            {past.slice(0, 15).map(v => (
              <div key={v._id} className="flex items-center gap-4 p-3 bg-bg-3 rounded-xl border border-border opacity-80">
                <div className="text-center min-w-[36px] opacity-60">
                  <div className="text-xl font-black leading-none">{new Date(v.date).getDate()}</div>
                  <div className="text-[9px] uppercase font-bold text-[#5c6275]">{new Date(v.date).toLocaleString('en', { month: 'short' })}</div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{v.lead?.name}</div>
                  <div className="text-xs text-[#9197ad]">🏠 {v.property} · 🕐 {v.time}</div>
                </div>
                {v.outcome ? (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full capitalize flex-shrink-0" style={{ background: v.outcome === 'booked' ? '#22c55e22' : '#5c627522', color: v.outcome === 'booked' ? '#22c55e' : '#9197ad' }}>
                    {v.outcome.replace('_', ' ')}
                  </span>
                ) : (
                  <select className="select text-xs py-1 flex-shrink-0" defaultValue="" onChange={e => e.target.value && handleOutcome(v.lead, v._id, e.target.value)}>
                    <option value="" disabled>Mark Outcome</option>
                    <option value="interested">Interested</option>
                    <option value="booked">Booked ✅</option>
                    <option value="not_interested">Not Interested</option>
                    <option value="rescheduled">Rescheduled</option>
                  </select>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
