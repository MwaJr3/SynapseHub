import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { OfflineBanner, RequestStatus } from "./decor"
import './styles.css';
import './decor/decor.css';
import '../../../../shared/design-system.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <OfflineBanner />
    <RequestStatus />
    <App />
  </React.StrictMode>,
);
