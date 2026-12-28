import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { CamouflageProvider } from './context/CamouflageContext';
import { FieldPowerProvider } from './context/FieldPowerContext';
import { ThemeProvider } from './context/ThemeContext';
import { FeedbackProvider } from './context/FeedbackContext';
import './index.css';

// PWA Service Worker management
if ('serviceWorker' in navigator) {
  if (import.meta.env.DEV) {
    // In Vite development mode, unregister any active service worker and purge cached assets
    // to prevent serving stale/mixed pre-bundled dependency chunks.
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const registration of registrations) {
        registration.unregister();
      }
    });
    if ('caches' in window) {
      caches.keys().then((names) => {
        for (const name of names) {
          caches.delete(name);
        }
      });
    }
  } else if (window.location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          console.log('[PWA] ServiceWorker registered with scope:', reg.scope);
        })
        .catch((err) => {
          console.warn('[PWA] ServiceWorker registration failed:', err);
        });
    });
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <FieldPowerProvider>
        <CamouflageProvider>
          <FeedbackProvider>
            <App />
          </FeedbackProvider>
        </CamouflageProvider>
      </FieldPowerProvider>
    </ThemeProvider>
  </StrictMode>,
);
