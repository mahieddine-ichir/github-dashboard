import React, { useState } from 'react';
import { Tag, Download, ChevronDown, ChevronUp, FileArchive } from 'lucide-react';
import { useGithub } from './GithubContext.jsx';
import { fetchReleases } from '../services/githubApi.js';
import { Card, CardSkeleton, Empty, Pill, LinkIcon, PageHeader, Pagination, usePage, timeAgo } from './shared.jsx';

function formatBytes(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const AssetList = ({ assets }) => (
  <div className="mt-3 rounded-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
    {assets.map((asset, i) => (
      <a
        key={asset.id}
        href={asset.browser_download_url}
        className={`flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition group
          ${i > 0 ? 'border-t border-gray-100 dark:border-gray-700' : ''}`}
      >
        <FileArchive className="w-4 h-4 text-gray-400 dark:text-gray-500 shrink-0" />
        <span className="flex-1 text-sm font-mono text-gray-700 dark:text-gray-300 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
          {asset.name}
        </span>
        <span className="text-xs text-gray-400 dark:text-gray-500 shrink-0">{formatBytes(asset.size)}</span>
        <span className="text-xs text-gray-400 dark:text-gray-500 shrink-0">{asset.download_count.toLocaleString()} dl</span>
        <Download className="w-4 h-4 text-gray-300 dark:text-gray-600 group-hover:text-blue-500 shrink-0" />
      </a>
    ))}
  </div>
);

const ReleaseRow = ({ r }) => {
  const [open, setOpen] = useState(false);
  const hasAssets = r.assets?.length > 0;

  return (
    <div className="px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50">
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-gray-900 dark:text-white">{r.name || r.tag_name}</span>
            {r.prerelease && <Pill cls="bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400">pre-release</Pill>}
            {r.draft && <Pill cls="bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400">draft</Pill>}
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 font-mono">
            {r.tag_name} · {timeAgo(r.published_at)}
          </p>
          {r.body && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1.5 line-clamp-2">{r.body.split('\n')[0]}</p>
          )}
          {open && hasAssets && <AssetList assets={r.assets} />}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasAssets && (
            <button
              onClick={() => setOpen(o => !o)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            >
              <Download className="w-3.5 h-3.5" />
              {r.assets.length} asset{r.assets.length > 1 ? 's' : ''}
              {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
          <LinkIcon href={r.html_url} />
        </div>
      </div>
    </div>
  );
};

const ReleasesPage = () => {
  const { settings } = useGithub();
  const [search, setSearch] = useState('');

  const { data: releases = [], loading, hasNextPage, page, refresh, goTo } = usePage(
    (p) => fetchReleases(settings.owner, settings.repo, settings.token, p)
      .then(r => ({ data: r.releases, hasNextPage: r.hasNextPage })),
    [settings]
  );

  const q = search.trim().toLowerCase();
  const filtered = q
    ? releases.filter(r =>
        (r.name || '').toLowerCase().includes(q) ||
        (r.tag_name || '').toLowerCase().includes(q) ||
        (r.body || '').toLowerCase().includes(q) ||
        r.assets?.some(a => a.name.toLowerCase().includes(q))
      )
    : releases;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-4xl mx-auto">
        <PageHeader title="Releases" onRefresh={refresh} loading={loading} search={search} onSearch={setSearch} />

        {loading ? (
          <CardSkeleton rows={5} />
        ) : (
          <Card
            icon={<Tag className="w-5 h-5 text-purple-500" />}
            title="Releases"
            count={q ? `${filtered.length} of ${releases.length}` : `${releases.length} on this page`}
          >
            {filtered.length === 0 ? (
              <Empty label={q ? 'No releases match your search' : 'No releases found'} />
            ) : (
              <>
                {!q && <Pagination page={page} hasNextPage={hasNextPage} totalCount={null} onPage={goTo} disabled={loading} />}
                <div className="divide-y divide-gray-100 dark:divide-gray-700">
                  {filtered.map(r => <ReleaseRow key={r.id} r={r} />)}
                </div>
                {!q && <Pagination page={page} hasNextPage={hasNextPage} totalCount={null} onPage={goTo} disabled={loading} />}
              </>
            )}
          </Card>
        )}
      </div>
    </div>
  );
};

export default ReleasesPage;
