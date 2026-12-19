import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Gauge,
  ChartBar,
  SignOut,
  Brain,
  Sun,
  Moon,
  CaretLeft,
  CaretRight,
} from '@phosphor-icons/react';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [dark]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: 'Dashboard', icon: Gauge, end: true },
    { path: '/sessions', label: 'Interview Sessions', icon: ChartBar, end: false },
  ];

  return (
    <aside
      className="fixed left-0 top-0 h-screen flex flex-col justify-between z-50 transition-all duration-200 ease-out"
      style={{
        width: collapsed ? '68px' : '240px',
        background: 'var(--color-bg-card)',
        borderRight: '1px solid var(--color-border)',
      }}
    >
      <div>
        {/* Header */}
        <div
          className={`h-14 flex items-center justify-between ${collapsed ? 'px-2' : 'px-3.5'}`}
          style={{ borderBottom: '1px solid var(--color-border)' }}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div
              className={`${collapsed ? 'w-7 h-7' : 'w-8 h-8'} rounded-lg flex items-center justify-center shrink-0`}
              style={{ background: 'var(--color-primary)' }}
            >
              <Brain size={collapsed ? 15 : 18} color="#fff" weight="bold" />
            </div>
            {!collapsed && (
              <span
                className="text-sm font-semibold tracking-tight truncate"
                style={{ color: 'var(--color-text-primary)' }}
              >
                Study Buddy
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onToggle}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-6 h-6 rounded-md flex items-center justify-center transition-colors cursor-pointer shrink-0 hover:opacity-80"
            style={{
              color: 'var(--color-text-muted)',
              background: 'transparent',
            }}
          >
            {collapsed ? <CaretRight size={14} weight="bold" /> : <CaretLeft size={15} weight="bold" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-2.5 flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                    collapsed ? 'justify-center' : ''
                  } ${isActive ? 'font-semibold' : ''}`
                }
                style={({ isActive }) => ({
                  background: isActive ? 'rgba(91, 69, 224, 0.1)' : 'transparent',
                  color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                })}
              >
                <Icon size={18} weight="regular" className="shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="p-2.5 flex flex-col gap-1.5" style={{ borderTop: '1px solid var(--color-border)' }}>
        <button
          type="button"
          onClick={() => setDark((d) => !d)}
          title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className={`w-full py-2 px-2.5 rounded-lg text-[13px] font-medium flex items-center gap-2.5 transition-colors cursor-pointer hover:opacity-80 ${
            collapsed ? 'justify-center' : ''
          }`}
          style={{
            color: 'var(--color-text-secondary)',
            background: 'var(--color-bg-elevated)',
          }}
        >
          {dark ? <Sun size={16} weight="regular" className="shrink-0" /> : <Moon size={16} weight="regular" className="shrink-0" />}
          {!collapsed && <span>{dark ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>

        {user && (
          <div className={`flex items-center gap-2 pt-1.5 ${collapsed ? 'justify-center' : 'justify-between px-1.5'}`}>
            {!collapsed && (
              <div className="overflow-hidden">
                <p className="text-xs font-medium truncate" style={{ color: 'var(--color-text-primary)' }}>
                  {user.name}
                </p>
                <p className="text-[11px] truncate" style={{ color: 'var(--color-text-muted)' }}>
                  {user.email}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="p-1.5 rounded-lg transition-colors cursor-pointer hover:opacity-80 shrink-0"
              style={{ color: 'var(--color-text-muted)' }}
            >
              <SignOut size={16} weight="regular" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
