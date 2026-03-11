import { useState, useEffect } from 'react';
import { leadsApi, agentsApi } from '../utils/api';
import { SOURCES } from '../utils/constants';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LeadCapture() {
  const { isAdmin } = useAuth();
  const [agents, setAgents] = useState([]);
  const [done, setDone] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: '', phone: '', email: '', source: 'Website Form',
    occupation: 'Working Professional', budget: '10000-12000',
    preferredArea: '', location: 'Bangalore', notes: '',
    assignedAgent: '',
  });

  useEffect(() => {
    if (isAdmin) agentsApi.getAll().then(r => setAgents(r.data.agents)).catch(() => {});
  }, [isAdmin]);

  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); setErrors(p => ({ ...p, [k]: '' })); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.phone.trim() || !/^\d{10}$/.test(form.phone)) e.phone = 'Valid 10-digit phone required';
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.assignedAgent) delete payload.assignedAgent;
      const res = await leadsApi.create(payload);
      setDone(res.data.lead);
      toast.success('Lead captured and assigned!');
      setForm({ name: '', phone: '', email: '', source: 'Website Form', occupation: 'Working Professional', budget: '10000-12000', preferredArea: '', location: 'Bangalore', notes: '', assignedAgent: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create lead');
    }
    setSaving(false);
  };

  if (done) return (
    <div className="p-7">
      <div className="max-w-md mx-auto mt-16 text-center animate-slide-up">
        <div className="text-5xl mb-4">🎉</div>
        <h2 className="text-2xl font-extrabold mb-6">Lead Captured!</h2>
        <div className="card text-left mb-6">
          {[['Name', done.name], ['Phone', done.phone], ['Source', done.source], ['Stage', done.stage]].map(([l, v]) => (
            <div key={l} className="flex justify-between items-center py-2 border-b border-border last:border-0 text-sm">
              <span className="text-[#5c6275]">{l}</span><strong>{v}</strong>
            </div>
          ))}
          <div className="flex justify-between items-center py-2 text-sm">
            <span className="text-[#5c6275]">Assigned To</span>
            <div className="flex items-center gap-1.5 font-semibold px-2 py-1 rounded-lg text-sm"
              style={{ background: (done.assignedAgent?.color || '#6366f1') + '22', color: done.assignedAgent?.color || '#6366f1' }}>
              <div className="w-5 h-5 rounded text-[8px] font-bold text-white flex items-center justify-center"
                style={{ background: done.assignedAgent?.color || '#6366f1' }}>{done.assignedAgent?.avatar}</div>
              {done.assignedAgent?.name}
            </div>
          </div>
        </div>
        <button className="btn-primary" onClick={() => setDone(null)}>Add Another Lead</button>
      </div>
    </div>
  );

  return (
    <div className="p-7">
      <div className="mb-5">
        <h1 className="page-title">Capture New Lead</h1>
        <p className="page-sub">Leads are auto-assigned via Round Robin</p>
      </div>

      <div className="grid grid-cols-[1fr_280px] gap-5 items-start">
        <div className="card">
          {/* Contact info */}
          <div className="mb-6">
            <div className="text-xs font-bold text-[#5c6275] uppercase tracking-widest mb-4 pb-2 border-b border-border">👤 Contact Information</div>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-xs font-semibold text-[#9197ad] mb-1.5">Full Name *</label>
                <input className={`input ${errors.name ? 'error' : ''}`} placeholder="e.g. Arjun Singh" value={form.name} onChange={e => set('name', e.target.value)} />
                {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#9197ad] mb-1.5">Phone Number *</label>
                <input className={`input ${errors.phone ? 'error' : ''}`} placeholder="10-digit number" maxLength={10} value={form.phone} onChange={e => set('phone', e.target.value)} />
                {errors.phone && <p className="text-xs text-red-400 mt-1">{errors.phone}</p>}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#9197ad] mb-1.5">Email Address</label>
              <input className={`input ${errors.email ? 'error' : ''}`} type="email" placeholder="example@gmail.com" value={form.email} onChange={e => set('email', e.target.value)} />
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
            </div>
          </div>

          {/* Requirements */}
          <div className="mb-6">
            <div className="text-xs font-bold text-[#5c6275] uppercase tracking-widest mb-4 pb-2 border-b border-border">📍 Requirements</div>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-xs font-semibold text-[#9197ad] mb-1.5">Occupation</label>
                <select className="select w-full" value={form.occupation} onChange={e => set('occupation', e.target.value)}>
                  <option>Student</option><option>Working Professional</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#9197ad] mb-1.5">Monthly Budget</label>
                <select className="select w-full" value={form.budget} onChange={e => set('budget', e.target.value)}>
                  <option value="8000-10000">₹8,000 – ₹10,000</option>
                  <option value="10000-12000">₹10,000 – ₹12,000</option>
                  <option value="12000-15000">₹12,000 – ₹15,000</option>
                  <option value="15000+">₹15,000+</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-xs font-semibold text-[#9197ad] mb-1.5">Preferred Area</label>
                <input className="input" placeholder="e.g. Koramangala" value={form.preferredArea} onChange={e => set('preferredArea', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#9197ad] mb-1.5">Lead Source *</label>
                <select className="select w-full" value={form.source} onChange={e => set('source', e.target.value)}>
                  {SOURCES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            {isAdmin && agents.length > 0 && (
              <div className="mb-3">
                <label className="block text-xs font-semibold text-[#9197ad] mb-1.5">Manual Agent Assignment (optional)</label>
                <select className="select w-full" value={form.assignedAgent} onChange={e => set('assignedAgent', e.target.value)}>
                  <option value="">Auto-assign (Round Robin)</option>
                  {agents.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}
                </select>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#9197ad] mb-1.5">Notes</label>
              <textarea className="input resize-none" rows={3} placeholder="Additional info about the lead..." value={form.notes} onChange={e => set('notes', e.target.value)} />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-border gap-4">
            <div className="text-xs text-[#9197ad] bg-bg-3 border border-border rounded-lg px-3 py-2 flex-1">
              🔄 Lead will be <strong>auto-assigned</strong> via Round Robin unless manually overridden
            </div>
            <button className="btn-primary px-6 py-2.5 text-sm whitespace-nowrap" onClick={handleSubmit} disabled={saving}>
              {saving ? 'Capturing...' : 'Capture Lead →'}
            </button>
          </div>
        </div>

        {/* Info panel */}
        <div className="flex flex-col gap-4">
          <div className="card">
            <h3 className="font-bold text-sm mb-2">🔄 Round Robin Assignment</h3>
            <p className="text-xs text-[#5c6275] mb-3 leading-relaxed">Leads are evenly distributed across active agents automatically.</p>
            {isAdmin && agents.length > 0 && (
              <div className="flex flex-col gap-2">
                {agents.map(a => (
                  <div key={a._id} className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded flex items-center justify-center text-[9px] font-bold text-white" style={{ background: a.color }}>{a.avatar}</div>
                    <div>
                      <div className="text-xs font-semibold">{a.name}</div>
                      <div className="text-[10px] text-[#5c6275]">{a.activeLeads || 0} active leads</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="card">
            <h3 className="font-bold text-sm mb-2">📋 Lead Sources</h3>
            <p className="text-xs text-[#5c6275] mb-3 leading-relaxed">This form handles manual entry. In production, leads flow in automatically from:</p>
            <ul className="flex flex-col gap-1.5">
              {['🟢 WhatsApp Business API', '🌐 Website contact forms', '📱 Social media DMs', '📞 Phone call logs', '📝 Tally / Google Forms'].map(s => (
                <li key={s} className="text-xs text-[#9197ad]">{s}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
