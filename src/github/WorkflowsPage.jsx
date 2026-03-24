import React, { useState } from 'react';
import { Zap, GitBranch, RefreshCw } from 'lucide-react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useGithub } from './GithubContext.jsx';
import { fetchWorkflowRuns } from '../services/githubApi.js';
import { StatusBadge, Card, CardSkeleton, Empty, LinkIcon, PageHeader, Pagination, usePage, timeAgo, runDuration } from './shared.jsx';

const StatsBar = ({ runs }) => {
  const total = runs.length;
  const success = runs.filter(r => r.conclusion === 'success').length;
  const failure = runs.filter(r => r.conclusion === 'failure').length;
  const running = runs.filter(r => r.status === 'in_progress').length;
  const rate = total ? Math.round((success / total) * 100) : 0;

  return (
    <div className="space-y-3 mb-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'This page',    value: total,      cls: 'text-gray-900 dark:text-white',   bg: 'bg-white dark:bg-gray-800' },
          { label: 'Successful',   value: success,    cls: 'text-green-700 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/20' },
          { label: 'Failed',       value: failure,    cls: 'text-red-700 dark:text-red-400',   bg: 'bg-red-50 dark:bg-red-900/20' },
          { label: 'Success rate', value: `${rate}%`, cls: 'text-blue-700 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' },
        ].map(c => (
          <div key={c.label} className={`${c.bg} rounded-xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm`}>
            <p className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide">{c.label}</p>
            <p className={`text-3xl font-bold mt-1 ${c.cls}`}>{c.value}</p>
          </div>
        ))}
      </div>
      {running > 0 && (
        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl text-blue-700 dark:text-blue-400 text-sm">
          <RefreshCw className="w-4 h-4 animate-spin" />
          {running} workflow{running > 1 ? 's' : ''} currently running
        </div>
      )}
    </div>
  );
};

const WorkflowGroup = ({ name, runs }) => {
  const [open, setOpen] = useState(true);
  const latest = runs[0];

  return (
    <div>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 text-left"
      >
        <StatusBadge run={latest} />
        <span className="flex-1 font-medium text-gray-800 dark:text-gray-200 text-sm">{name}</span>
        <span className="text-xs text-gray-400 dark:text-gray-500 shrink-0">{timeAgo(latest.created_at)}</span>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />}
      </button>
      {open && (
        <div className="overflow-x-auto bg-slate-50 dark:bg-gray-900/50 border-t border-gray-100 dark:border-gray-700">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                {['Status', 'Branch', 'Commit', 'Duration', 'Started', ''].map(h => (
                  <th key={h} className="px-5 py-2 text-left font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {runs.map(run => (
                <tr key={run.id} className="hover:bg-white dark:hover:bg-gray-800">
                  <td className="px-5 py-2"><StatusBadge run={run} /></td>
                  <td className="px-5 py-2">
                    <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400 text-xs">
                      <GitBranch className="w-3 h-3" />{run.head_branch}
                    </span>
                  </td>
                  <td className="px-5 py-2 font-mono text-gray-400 dark:text-gray-500 text-xs">{run.head_sha?.slice(0, 7)}</td>
                  <td className="px-5 py-2 text-gray-500 dark:text-gray-400 text-xs">{runDuration(run) || '—'}</td>
                  <td className="px-5 py-2 text-gray-400 dark:text-gray-500 text-xs">{timeAgo(run.created_at)}</td>
                  <td className="px-5 py-2"><LinkIcon href={run.html_url} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const WorkflowsPage = () => {
  const { settings, ready } = useGithub();
  const [search, setSearch] = useState('');

  const { data: runs = [], loading, totalCount, hasNextPage, page, refresh, goTo } = usePage(
    (p) => fetchWorkflowRuns(settings.owner, settings.repo, settings.token, p)
      .then(r => ({ data: r.runs, hasNextPage: r.hasNextPage, totalCount: r.totalCount })),
    [settings]
  );

  const q = search.trim().toLowerCase();
  const filtered = q
    ? runs.filter(r =>
        (r.name || '').toLowerCase().includes(q) ||
        (r.head_branch || '').toLowerCase().includes(q) ||
        (r.head_sha || '').toLowerCase().includes(q) ||
        (r.head_commit?.message || '').toLowerCase().includes(q)
      )
    : runs;

  const grouped = filtered.reduce((acc, run) => {
    const name = run.name || String(run.workflow_id);
    if (!acc[name]) acc[name] = [];
    acc[name].push(run);
    return acc;
  }, {});

  const count = q
    ? `${filtered.length} of ${runs.length}`
    : totalCount != null ? totalCount.toLocaleString() : runs.length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-6xl mx-auto">
        <PageHeader title="Workflows" onRefresh={refresh} loading={loading} search={search} onSearch={setSearch} />

        {runs.length > 0 && <StatsBar runs={runs} />}

        {loading ? (
          <CardSkeleton rows={5} />
        ) : (
          <Card icon={<Zap className="w-5 h-5 text-blue-500" />} title="Workflow Runs" count={`${count} total`}>
            {Object.keys(grouped).length === 0 ? (
              <Empty label={q ? 'No runs match your search' : 'No workflow runs found'} />
            ) : (
              <>
                {!q && (
                  <Pagination page={page} hasNextPage={hasNextPage} totalCount={totalCount} onPage={goTo} disabled={loading} />
                )}
                <div className="divide-y divide-gray-50">
                  {Object.entries(grouped).map(([name, wRuns]) => (
                    <WorkflowGroup key={name} name={name} runs={wRuns} />
                  ))}
                </div>
                {!q && (
                  <Pagination page={page} hasNextPage={hasNextPage} totalCount={totalCount} onPage={goTo} disabled={loading} />
                )}
              </>
            )}
          </Card>
        )}
      </div>
    </div>
  );
};

export default WorkflowsPage;
