import React from 'react';
import { Capacitor } from '@capacitor/core';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Keep the same React UI in browsers and inside the Capacitor Android WebView.
// The platform marker enables native-only safe-area and performance refinements.
try {
  document.documentElement.dataset.nxPlatform = Capacitor.isNativePlatform()
    ? Capacitor.getPlatform()
    : 'web';
} catch {
  document.documentElement.dataset.nxPlatform = 'web';
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
