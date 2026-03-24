const GITHUB_API = 'https://api.github.com';
export const PER_PAGE = 20;

function headers(token) {
  const h = { Accept: 'application/vnd.github+json' };
  if (token) h['Authorization'] = `Bearer ${token}`;
  return h;
}

function parseHasNext(linkHeader) {
  if (!linkHeader) return false;
  return linkHeader.includes('rel="next"');
}

async function ghFetch(url, token) {
  const res = await fetch(url, { headers: headers(token) });
  if (!res.ok) throw new Error(`GitHub API ${res.status}: ${res.statusText}`);
  const data = await res.json();
  const hasNextPage = parseHasNext(res.headers.get('Link'));
  return { data, hasNextPage };
}

export const fetchWorkflowRuns = async (owner, repo, token, page = 1) => {
  const { data, hasNextPage } = await ghFetch(
    `${GITHUB_API}/repos/${owner}/${repo}/actions/runs?per_page=${PER_PAGE}&page=${page}`,
    token
  );
  return {
    runs: data.workflow_runs || [],
    totalCount: data.total_count ?? null,
    hasNextPage,
  };
};

export const fetchReleases = async (owner, repo, token, page = 1) => {
  const { data, hasNextPage } = await ghFetch(
    `${GITHUB_API}/repos/${owner}/${repo}/releases?per_page=${PER_PAGE}&page=${page}`,
    token
  );
  return { releases: data, hasNextPage };
};

export const fetchPackages = async (owner, token, isOrg, page = 1) => {
  const base = isOrg
    ? `${GITHUB_API}/orgs/${owner}/packages?package_type=container&per_page=${PER_PAGE}&page=${page}`
    : `${GITHUB_API}/users/${owner}/packages?package_type=container&per_page=${PER_PAGE}&page=${page}`;
  const { data, hasNextPage } = await ghFetch(base, token);
  return { packages: data, hasNextPage };
};

export const fetchPackageVersions = (owner, packageName, token, isOrg) => {
  const encoded = encodeURIComponent(packageName);
  const base = isOrg
    ? `${GITHUB_API}/orgs/${owner}/packages/container/${encoded}/versions?per_page=5`
    : `${GITHUB_API}/users/${owner}/packages/container/${encoded}/versions?per_page=5`;
  return fetch(base, { headers: headers(token) })
    .then(r => (r.ok ? r.json() : []));
};
