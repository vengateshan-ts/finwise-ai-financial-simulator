import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Compass, MessageSquare, BookOpen, Target, LogOut, TrendingUp } from 'lucide-react';

export default function Sidebar({ onLogout }) {
  const navItems = [
    { name: 'Dashboard',    icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Goal Planner', icon: Target,           path: '/goals' },
    { name: 'Simulator',    icon: Compass,          path: '/simulator' },
    { name: 'Ask Finny',    icon: MessageSquare,    path: '/chat' },
    { name: 'Learn',        icon: BookOpen,         path: '/learning' },
  ];

  return (
    <div className="w-64 bg-surface text-white flex flex-col h-full sticky top-0 border-r border-gray-800/60 shrink-0">
      {/* Logo */}
      <div className="p-6 flex items-center space-x-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center font-black text-slate-900 text-lg shadow-lg shadow-primary/30">
          <TrendingUp size={20} />
        </div>
        <div>
          <h1 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent leading-none">
            FinWise
          </h1>
          <p className="text-gray-500 text-xs font-medium">AI Financial Advisor</p>
        </div>
      </div>

      <div className="px-4 mb-3">
        <p className="text-xs text-gray-600 font-semibold uppercase tracking-wider px-2">Navigation</p>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-150 group ${
                isActive
                  ? 'bg-primary/15 text-primary font-semibold border border-primary/20'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5 shrink-0" />
            <span className="text-sm">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-800/60">
        <div className="px-4 py-2 mb-2 bg-primary/5 border border-primary/10 rounded-xl">
          <p className="text-xs text-gray-500 leading-relaxed">
            FinWise uses AI to guide your financial journey.
          </p>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center space-x-3 text-red-400 hover:text-red-300 hover:bg-red-400/10 w-full px-4 py-2.5 rounded-xl transition-all duration-150 text-sm"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
