import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './Layout.jsx';
import { GithubProvider } from './github/GithubContext.jsx';
import WorkflowsPage from './github/WorkflowsPage.jsx';
import ReleasesPage from './github/ReleasesPage.jsx';
import DockerImagesPage from './github/DockerImagesPage.jsx';

function App() {
  return (
    <BrowserRouter>
      <GithubProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/workflows" replace />} />
            <Route path="workflows" element={<WorkflowsPage />} />
            <Route path="releases"  element={<ReleasesPage />} />
            <Route path="docker"    element={<DockerImagesPage />} />
          </Route>
        </Routes>
      </GithubProvider>
    </BrowserRouter>
  );
}

export default App;
