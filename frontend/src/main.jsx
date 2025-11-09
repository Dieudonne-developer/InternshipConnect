import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';

// Import contexts
import { AuthProvider } from './contexts/AuthContext.jsx';
// import { MockAuthProvider } from './components/common/MockAuthProvider.jsx';
import { NotificationProvider } from './contexts/NotificationContext.jsx';
import { SocketProvider } from './contexts/SocketContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
  <BrowserRouter>
    <AuthProvider>
      <NotificationProvider>
        <SocketProvider>
          <App />
        </SocketProvider>
      </NotificationProvider>
    </AuthProvider>
  </BrowserRouter>
</React.StrictMode>
,
);

