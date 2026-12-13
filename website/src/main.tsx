import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles.css';
// W2 · The route table replaces the direct App mount. App itself is unchanged —
// it is now the element for "/" inside ./routes.
import { AppRoutes } from './routes';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppRoutes />
  </React.StrictMode>
);
