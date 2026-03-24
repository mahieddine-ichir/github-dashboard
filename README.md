# GitHub Actions Dashboard

A lightweight, standalone React dashboard for monitoring your GitHub CI/CD pipelines — no backend required.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react) ![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?logo=tailwindcss) ![License](https://img.shields.io/badge/license-MIT-green)

## Features

### Workflow Runs
Displays GitHub Actions workflow runs grouped by workflow name. Each group is collapsible and shows status, branch, commit SHA, duration, and a link to the run. A stats bar summarises total runs, successful, failed, and success rate.

### Releases
Lists GitHub releases with tag, name, pre-release/draft badges, publish date, and release notes preview. Expands to show downloadable artifacts with file size and download count.

### Docker Images (GHCR)
Lists container images published to the GitHub Container Registry. Each image row expands to show tags, and each tag expands to show ready-to-copy `docker pull` and `docker run` commands.

### Search
Real-time search on every page:
- **Workflows** — by workflow name, branch, commit SHA, or commit message
- **Releases** — by release name, tag, release notes, or asset filename
- **Docker Images** — by image name or tag

### Pagination
All pages support pagination via the GitHub API's `Link` header. Navigate with first-page, previous, and next buttons.

### Theme
Light and dark mode toggle, persisted across sessions.

### Settings
A **Configure** button on every page opens a settings modal:

| Field | Description |
|---|---|
| Owner | GitHub username or organisation name |
| Repository | Repository name (used for workflows and releases) |
| GitHub Token | Personal access token — needs `repo` and `read:packages` scopes |
| Owner is an organisation | Toggle when the owner is a GitHub organisation (affects GHCR API endpoint) |

Settings are stored in `localStorage` — nothing is sent to any server other than the GitHub API.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173), click **Configure**, and enter your GitHub owner, repository, and token. Data loads automatically.

## GitHub Token

Create a token at **GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens** with:
- `repo` — read access to actions and releases
- `read:packages` — read access to GHCR packages

## Tech Stack

- [React 19](https://react.dev/) + [Vite 6](https://vitejs.dev/)
- [Tailwind CSS 3](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/) for icons
- [React Router 7](https://reactrouter.com/) for client-side routing
- GitHub REST API (plain `fetch`, no extra SDK)

## License

MIT
