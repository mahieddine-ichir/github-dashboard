import React, { useState } from 'react';
import { Package, Container, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { useGithub } from './GithubContext.jsx';
import { fetchPackages, fetchPackageVersions } from '../services/githubApi.js';
import { Card, CardSkeleton, Empty, LinkIcon, PageHeader, Pagination, usePage, timeAgo } from './shared.jsx';

// ── copy button ─────────────────────────────────────────────────────────────

const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={copy}
      title="Copy to clipboard"
      className="p-1 rounded text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition"
    >
      {copied
        ? <Check className="w-3.5 h-3.5 text-green-500" />
        : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
};

// ── command line snippet ─────────────────────────────────────────────────────

const CommandSnippet = ({ label, cmd }) => (
  <div className="flex items-center gap-2 bg-gray-900 dark:bg-black rounded-lg px-3 py-2">
    <span className="text-gray-500 text-xs select-none shrink-0">{label}</span>
    <code className="flex-1 text-green-400 text-xs font-mono truncate">{cmd}</code>
    <CopyButton text={cmd} />
  </div>
);

// ── tag row ──────────────────────────────────────────────────────────────────

const TagRow = ({ imageRef, tag }) => {
  const [open, setOpen] = useState(false);
  const fullRef = `${imageRef}:${tag}`;
  const pullCmd = `docker pull ${fullRef}`;
  const runCmd  = `docker run --rm ${fullRef}`;

  return (
    <div className="rounded-lg border border-cyan-100 dark:border-cyan-900/50 overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 px-3 py-1.5 bg-cyan-50 dark:bg-cyan-900/20 hover:bg-cyan-100 dark:hover:bg-cyan-900/40 transition text-left"
      >
        <span className="flex-1 text-xs font-mono font-medium text-cyan-700 dark:text-cyan-400">{tag}</span>
        <span className="text-xs text-cyan-500 dark:text-cyan-600">{open ? 'hide' : 'commands'}</span>
      </button>
      {open && (
        <div className="p-2 space-y-1.5 bg-gray-950 dark:bg-black">
          <CommandSnippet label="pull" cmd={pullCmd} />
          <CommandSnippet label="run" cmd={runCmd} />
        </div>
      )}
    </div>
  );
};

// ── image row (collapsible) ──────────────────────────────────────────────────

const ImageRow = ({ pkg, owner, isOrg }) => {
  const [open, setOpen] = useState(false);
  const tags = pkg.versions?.flatMap(v => v.metadata?.container?.tags || []) || [];
  const imageRef = `ghcr.io/${owner}/${pkg.name}`;
  const href = `https://github.com/${isOrg ? 'orgs' : 'users'}/${owner}/packages/container/${encodeURIComponent(pkg.name)}/`;

  return (
    <div className="divide-y divide-gray-100 dark:divide-gray-700">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 text-left transition"
      >
        <Package className="w-5 h-5 text-gray-300 dark:text-gray-600 shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-mono font-medium text-gray-800 dark:text-gray-200">{pkg.name}</span>
            <span className="text-xs text-gray-400 dark:text-gray-500">updated {timeAgo(pkg.updated_at)}</span>
            {tags.length > 0 && (
              <span className="text-xs text-cyan-600 dark:text-cyan-500">{tags.length} tag{tags.length > 1 ? 's' : ''}</span>
            )}
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 font-mono mt-0.5">{imageRef}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0" onClick={e => e.stopPropagation()}>
          <LinkIcon href={href} />
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />}
      </button>
      {open && tags.length > 0 && (
        <div className="px-5 py-3 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex flex-col gap-1.5">
            {tags.slice(0, 10).map(tag => (
              <TagRow key={tag} imageRef={imageRef} tag={tag} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ── main page ────────────────────────────────────────────────────────────────

const DockerImagesPage = () => {
  const { settings } = useGithub();
  const [search, setSearch] = useState('');

  const { data: packages = [], loading, hasNextPage, page, refresh, goTo } = usePage(
    async (p) => {
      const { packages: pkgs, hasNextPage } = await fetchPackages(settings.owner, settings.token, settings.isOrg, p);
      const withVersions = await Promise.all(
        pkgs.map(async pkg => {
          const versions = await fetchPackageVersions(settings.owner, pkg.name, settings.token, settings.isOrg);
          return { ...pkg, versions };
        })
      );
      return { data: withVersions, hasNextPage };
    },
    [settings]
  );

  const q = search.trim().toLowerCase();
  const filtered = q
    ? packages.filter(pkg => {
        const tags = pkg.versions?.flatMap(v => v.metadata?.container?.tags || []) || [];
        return (
          pkg.name.toLowerCase().includes(q) ||
          tags.some(t => t.toLowerCase().includes(q))
        );
      })
    : packages;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-4xl mx-auto">
        <PageHeader title="Docker Images" onRefresh={refresh} loading={loading} search={search} onSearch={setSearch} />

        {loading ? (
          <CardSkeleton rows={5} />
        ) : (
          <Card
            icon={<Container className="w-5 h-5 text-cyan-500" />}
            title="Docker Images (GHCR)"
            count={q ? `${filtered.length} of ${packages.length}` : `${packages.length} on this page`}
          >
            {filtered.length === 0 ? (
              <Empty label={q ? 'No images match your search' : 'No container packages found'} />
            ) : (
              <>
                {!q && <Pagination page={page} hasNextPage={hasNextPage} totalCount={null} onPage={goTo} disabled={loading} />}
                <div className="divide-y divide-gray-100 dark:divide-gray-700">
                  {filtered.map(pkg => (
                    <ImageRow key={pkg.id} pkg={pkg} owner={pkg.owner?.login || settings.owner} isOrg={settings.isOrg} />
                  ))}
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

export default DockerImagesPage;
