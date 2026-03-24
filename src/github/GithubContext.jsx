import React, { createContext, useContext, useState, useCallback } from 'react';

const SETTINGS_KEY = 'gh_dashboard_github';

function loadSettings() {
  try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; }
  catch { return {}; }
}

const GithubContext = createContext(null);

export const GithubProvider = ({ children }) => {
  const saved = loadSettings();
  const [settings, setSettings] = useState({
    owner: saved.owner || '',
    repo:  saved.repo  || '',
    token: saved.token || '',
    isOrg: saved.isOrg || false,
  });

  const saveSettings = useCallback((s) => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
    setSettings(s);
  }, []);

  return (
    <GithubContext.Provider value={{
      settings,
      saveSettings,
      ready: !!(settings.owner && settings.repo),
    }}>
      {children}
    </GithubContext.Provider>
  );
};

export const useGithub = () => useContext(GithubContext);
