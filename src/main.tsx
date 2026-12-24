import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { startOffline } from './core/offline';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
startOffline();
