import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'admin') setForm({ email: 'admin@gharpayy.com', password: 'admin123' });
    else setForm({ email: 'priya@gharpayy.com', password: 'agent123' });
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-2xl font-black text-white mx-auto mb-4">G</div>
          <h1 className="text-2xl font-black font-display text-white">Gharpayy CRM</h1>
          <p className="text-[#5c6275] text-sm mt-1">Sign in to your account</p>
        </div>

        {/* Demo credentials */}
        <div className="flex gap-2 mb-5">
          <button onClick={() => fillDemo('admin')} className="flex-1 text-xs py-2 rounded-lg bg-bg-3 border border-border text-[#9197ad] hover:text-white hover:border-primary transition-colors">
            Demo Admin
          </button>
          <button onClick={() => fillDemo('agent')} className="flex-1 text-xs py-2 rounded-lg bg-bg-3 border border-border text-[#9197ad] hover:text-white hover:border-primary transition-colors">
            Demo Agent
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="card flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#9197ad] mb-1.5">Email</label>
            <input className="input" type="email" placeholder="you@gharpayy.com" value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#9197ad] mb-1.5">Password</label>
            <input className="input" type="password" placeholder="••••••••" value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
          </div>
          <button type="submit" className="btn-primary w-full mt-1" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>

        <p className="text-center text-xs text-[#5c6275] mt-4">
          Gharpayy Lead Management System v1.0
        </p>
      </div>
    </div>
  );
}
