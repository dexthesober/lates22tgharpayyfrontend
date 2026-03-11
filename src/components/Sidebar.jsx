import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, GitBranch, Home, Target, PlusCircle, LogOut } from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/leads', icon: Users, label: 'All Leads' },
  { to: '/pipeline', icon: GitBranch, label: 'Pipeline' },
  { to: '/visits', icon: Home, label: 'Visits' },
  { to: '/agents', icon: Target, label: 'Agents' },
  { to: '/capture', icon: PlusCircle, label: 'Add Lead', highlight: true },
];

export default function Sidebar({ staleCount = 0 }) {
  const { agent, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="w-[220px] bg-bg-2 border-r border-border flex flex-col flex-shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-border">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center font-black text-lg text-white flex-shrink-0">G</div>
        <div>
          <div className="font-bold text-sm text-white leading-tight">Gharpayy</div>
          <div className="text-[11px] text-[#5c6275]">CRM System</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 flex flex-col gap-0.5">
        {navItems.map(({ to, icon: Icon, label, exact, highlight }) => (
          <NavLink key={to} to={to} end={exact}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative
              ${isActive
                ? 'bg-primary text-white'
                : highlight
                  ? 'text-primary-light hover:bg-bg-3 hover:text-white'
                  : 'text-[#9197ad] hover:bg-bg-3 hover:text-white'
              }`
            }>
            <Icon size={16} className="flex-shrink-0" />
            <span>{label}</span>
            {label === 'All Leads' && staleCount > 0 && (
              <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {staleCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-border">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
            style={{ background: agent?.color || '#6366f1' }}>
            {agent?.avatar || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-white truncate">{agent?.name}</div>
            <div className="text-[11px] text-[#5c6275] capitalize">{agent?.role}</div>
          </div>
        </div>
        <button onClick={handleLogout}
          className="flex items-center gap-2 w-full px-2 py-1.5 rounded-lg text-xs text-[#5c6275] hover:text-red-400 hover:bg-bg-3 transition-colors">
          <LogOut size={13} /> Sign out
        </button>
      </div>
    </aside>
  );
}
