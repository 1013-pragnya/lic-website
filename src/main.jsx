import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from './config/AppContext';
import './index.css';
import App from './App.jsx';

// After a new version is published, a page left open may ask for a file that no longer exists.
// Reload once to pick up the new version.
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('reloaded_at') || 0);
  if (Date.now() - last < 30000) return;
  sessionStorage.setItem('reloaded_at', Date.now());
  event.preventDefault();
  window.location.reload();
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AppProvider>
  </StrictMode>,
);
