import React, { useState, useEffect, useCallback } from 'react';
import { AlertCircle, RefreshCw, CheckCircle, XCircle, Clock, X, Settings, ExternalLink, Search, ChevronLeft, ChevronRight, ChevronsLeft, Sun, Moon } from 'lucide-react';
import { useGithub } from './GithubContext.jsx';
import { useTheme } from '../hooks/useTheme.js';
import { PER_PAGE } from '../services/githubApi.js';

// ── usePage hook — data fetching + pagination ───────────────────────────────

export function usePage(fetchFn, deps = []) {
  const [page, setPage] = useState(1);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [totalCount, setTotalCount] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchFn(page)
      .then(result => {
        setData(result.data);
        setHasNextPage(result.hasNextPage ?? false);
        setTotalCount(result.totalCount ?? null);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, ...deps]);

  useEffect(() => { load(); }, [load]);

  const goTo = useCallback((p) => setPage(p), []);

  return { data, loading, error, page, hasNextPage, totalCount, refresh: load, goTo };
}

// ── Pagination component ────────────────────────────────────────────────────

export const Pagination = ({ page, hasNextPage, totalCount, onPage, disabled }) => {
  const from = (page - 1) * PER_PAGE + 1;
  const to = totalCount != null ? Math.min(page * PER_PAGE, totalCount) : page * PER_PAGE;
  const btnCls = 'p-1.5 rounded-lg border border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition';

  return (
    <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
      <span className="text-xs text-gray-400 dark:text-gray-500">
        {totalCount != null ? `${from}–${to} of ${totalCount.toLocaleString()}` : `Page ${page}`}
      </span>
      <div className="flex items-center gap-1">
        <button onClick={() => onPage(1)} disabled={page <= 1 || disabled} className={btnCls} title="First page">
          <ChevronsLeft className="w-4 h-4" />
        </button>
        <button onClick={() => onPage(page - 1)} disabled={page <= 1 || disabled} className={btnCls}>
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="px-3 text-sm font-medium text-gray-700 dark:text-gray-300">{page}</span>
        <button onClick={() => onPage(page + 1)} disabled={!hasNextPage || disabled} className={btnCls}>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// ── helpers ────────────────────────────────────────────────────────────────

export function timeAgo(dateStr) {
  if (!dateStr) return '—';
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function runDuration(run) {
  const start = run.run_started_at;
  const end = run.updated_at;
  if (!start || !end) return null;
  const s = Math.floor((new Date(end) - new Date(start)) / 1000);
  if (s < 0) return null;
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

// ── status badge ────────────────────────────────────────────────────────────

const STATUS_CFG = {
  success:     { label: 'Success',   cls: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-400',     Icon: CheckCircle },
  failure:     { label: 'Failure',   cls: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-400',            Icon: XCircle },
  cancelled:   { label: 'Cancelled', cls: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',           Icon: X },
  skipped:     { label: 'Skipped',   cls: 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400',           Icon: Clock },
  timed_out:   { label: 'Timed out', cls: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-400', Icon: AlertCircle },
  in_progress: { label: 'Running',   cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',        Icon: RefreshCw },
  queued:      { label: 'Queued',    cls: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400', Icon: Clock },
  waiting:     { label: 'Waiting',   cls: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400', Icon: Clock },
};

export const StatusBadge = ({ run }) => {
  const key = run.status === 'completed' ? run.conclusion : run.status;
  const { label, cls, Icon } = STATUS_CFG[key] || { label: key || '—', cls: 'bg-gray-100 text-gray-400', Icon: AlertCircle };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      <Icon className={`w-3 h-3 ${key === 'in_progress' ? 'animate-spin' : ''}`} />
      {label}
    </span>
  );
};

// ── shared primitives ───────────────────────────────────────────────────────

export const Card = ({ icon, title, count, children }) => (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
    <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2">
      {icon}
      <h3 className="font-semibold text-gray-900 dark:text-white">{title}</h3>
      {count !== undefined && <span className="ml-auto text-xs text-gray-400 dark:text-gray-500">{count}</span>}
    </div>
    {children}
  </div>
);

export const CardSkeleton = ({ rows = 4 }) => (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 animate-pulse overflow-hidden">
    <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700">
      <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-40" />
    </div>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="px-5 py-4 flex gap-4">
        <div className="h-4 bg-gray-100 dark:bg-gray-700 rounded w-16" />
        <div className="h-4 bg-gray-100 dark:bg-gray-700 rounded flex-1" />
      </div>
    ))}
  </div>
);

export const Empty = ({ label }) => (
  <div className="px-5 py-12 flex flex-col items-center text-gray-300 dark:text-gray-600">
    <AlertCircle className="w-8 h-8 mb-2" />
    <p className="text-sm">{label}</p>
  </div>
);

export const Pill = ({ cls, children }) => (
  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>{children}</span>
);

export const LinkIcon = ({ href }) => (
  <a href={href} target="_blank" rel="noreferrer" className="text-blue-400 hover:text-blue-300 shrink-0">
    <ExternalLink className="w-4 h-4" />
  </a>
);

// ── page header ─────────────────────────────────────────────────────────────

export const PageHeader = ({ title, onRefresh, loading, search, onSearch }) => {
  const { settings, saveSettings, ready, error } = useGithub();
  const [showSettings, setShowSettings] = useState(!ready);

  return (
    <>
      {showSettings && (
        <SettingsModal settings={settings} onSave={saveSettings} onClose={() => setShowSettings(false)} />
      )}
      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
          {ready && (
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-0.5 font-mono">{settings.owner}/{settings.repo}</p>
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={e => onSearch(e.target.value)}
              placeholder="Search…"
              className="pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-48 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400"
            />
          </div>
          <button
            onClick={onRefresh}
            disabled={loading || !ready}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
          >
            <Settings className="w-4 h-4" />
            Configure
          </button>
        </div>
      </div>

      {!ready && (
        <div className="flex items-center gap-3 px-5 py-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl text-blue-700 dark:text-blue-400 text-sm mb-6">
          <AlertCircle className="w-5 h-5 shrink-0" />
          Click <strong className="mx-1">Configure</strong> to set your GitHub owner, repository, and token.
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 px-5 py-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm mb-6">
          <XCircle className="w-5 h-5 shrink-0" />
          {error}
        </div>
      )}
    </>
  );
};

// ── settings modal ──────────────────────────────────────────────────────────

const inputCls = 'mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400';

export const SettingsModal = ({ settings, onSave, onClose }) => {
  const [form, setForm] = useState(settings);
  const { theme, toggle } = useTheme();
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const isDark = theme === 'dark';

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-600" /> Settings
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Theme toggle */}
          <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Theme</span>
            <button
              onClick={toggle}
              className={`relative inline-flex items-center w-14 h-7 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${isDark ? 'bg-blue-600' : 'bg-gray-200'}`}
              aria-label="Toggle theme"
            >
              <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full bg-white shadow transform transition-transform ${isDark ? 'translate-x-8' : 'translate-x-1'}`}>
                {isDark ? <Moon className="w-3 h-3 text-blue-600" /> : <Sun className="w-3 h-3 text-yellow-500" />}
              </span>
            </button>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Owner (user or org)</span>
            <input className={inputCls} value={form.owner} onChange={set('owner')} placeholder="e.g. my-org" />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Repository</span>
            <input className={inputCls} value={form.repo} onChange={set('repo')} placeholder="e.g. my-repo" />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              GitHub Token <span className="text-xs text-gray-400 font-normal">— needs repo + read:packages</span>
            </span>
            <input type="password" className={inputCls} value={form.token} onChange={set('token')} placeholder="ghp_..." />
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700 dark:text-gray-300">
            <input
              type="checkbox"
              className="rounded border-gray-300 dark:border-gray-600"
              checked={form.isOrg}
              onChange={e => setForm(f => ({ ...f, isOrg: e.target.checked }))}
            />
            Owner is an organisation
          </label>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            Cancel
          </button>
          <button
            onClick={() => { onSave(form); onClose(); }}
            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};
