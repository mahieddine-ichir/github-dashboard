import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  WorkflowIcon,
  ReleaseIcon,
  DockerIcon,
} from './icons.jsx';

const NAV = [
  { path: '/workflows', label: 'Workflows',     Icon: WorkflowIcon },
  { path: '/releases',  label: 'Releases',      Icon: ReleaseIcon  },
  { path: '/docker',    label: 'Docker Images', Icon: DockerIcon   },
];

const Sidebar = ({ collapsed, setCollapsed }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <div
      className={`bg-gradient-to-b from-slate-900 via-slate-800 to-slate-700 text-white h-screen fixed flex flex-col transition-all duration-300 ease-in-out shadow-2xl rounded-r-2xl ${
        collapsed ? 'w-16' : 'w-56'
      }`}
    >
      {/* Brand */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-700">
        {!collapsed && (
          <span className="font-bold text-white text-lg tracking-tight">
            GH <span className="text-blue-400">Dashboard</span>
          </span>
        )}
        <button
          onClick={() => setCollapsed(c => !c)}
          className="p-1.5 rounded-lg hover:bg-slate-700 transition-all"
        >
          {collapsed
            ? <ChevronDoubleRightIcon className="h-5 w-5 text-slate-300" />
            : <ChevronDoubleLeftIcon className="h-5 w-5 text-slate-300" />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {!collapsed && (
          <p className="px-3 pb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">GitHub</p>
        )}
        {NAV.map(({ path, label, Icon }) => {
          const active = pathname === path || pathname.startsWith(path + '/');
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              title={collapsed ? label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium
                ${active
                  ? 'bg-blue-600/20 text-blue-400 border-l-4 border-blue-500'
                  : 'text-slate-300 hover:bg-slate-700 hover:text-white border-l-4 border-transparent'}
                ${collapsed ? 'justify-center px-0' : ''}`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span>{label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-700 px-3 py-3">
        {collapsed ? (
          <a href="https://www.anthropic.com" target="_blank" rel="noreferrer" className="flex justify-center opacity-50 hover:opacity-100 transition-opacity">
            <img src="https://www.anthropic.com/favicon.ico" alt="Anthropic" className="w-5 h-5" />
          </a>
        ) : (
          <a href="https://www.anthropic.com" target="_blank" rel="noreferrer" className="block text-xs text-slate-500 hover:text-slate-300 text-center leading-relaxed transition-colors">
            Powered by<br />
            <span className="font-medium">Anthropic Claude</span>
          </a>
        )}
      </div>
    </div>
  );
};

const Layout = () => {
  const [collapsed, setCollapsed] = useState(false);

  // Apply saved theme on mount
  useEffect(() => {
    const saved = localStorage.getItem('gh_dashboard_theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    }
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <main className={`flex-1 transition-all duration-300 ${collapsed ? 'ml-16' : 'ml-56'}`}>
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
