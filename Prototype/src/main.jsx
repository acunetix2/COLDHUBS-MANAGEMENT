import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
// Fonts are bundled with the app, so it needs no other website and works on a poor connection.
import '@fontsource-variable/outfit';
import '@fontsource-variable/manrope';
import '@fontsource-variable/inter';
import './index.css';
import './site/site.css';
import App from './App.jsx';
import {
  SiteLayout, SiteHome, SiteProjects, SiteProjectDetail, SiteStage, SiteTeam, SiteProfile, SiteContact,
} from './site/Site.jsx';

// The PixelPath Technologies website is the front door (#/site); the Cold Storage prototype runs at #/app.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/" element={<Navigate to="/site" replace />} />
        <Route path="/app" element={<App />} />
        <Route path="/site" element={<SiteLayout />}>
          <Route index element={<SiteHome />} />
          <Route path="projects" element={<SiteProjects />} />
          <Route path="projects/cold-storage/:n" element={<SiteStage />} />
          <Route path="projects/:slug" element={<SiteProjectDetail />} />
          <Route path="team" element={<SiteTeam />} />
          <Route path="team/:id" element={<SiteProfile />} />
          <Route path="contact" element={<SiteContact />} />
        </Route>
        <Route path="*" element={<Navigate to="/site" replace />} />
      </Routes>
    </HashRouter>
  </StrictMode>,
);
