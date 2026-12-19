import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app.tsx';
import './index.css';
import { createAppRouter } from './router.ts';

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App router={createAppRouter()} />
  </StrictMode>,
);
