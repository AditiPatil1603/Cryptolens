import React, { useState } from 'react';
import Dashboard    from './components/Dashboard';
import UploadPage   from './components/UploadPage';
import CoinsPage    from './components/CoinsPage';
import WhalePage    from './components/WhalePage';
import SuspiciousPage from './components/SuspiciousPage';
import TransactionsPage from './components/TransactionsPage';
import FeesPage     from './components/FeesPage';

const NAV = [
  { id: 'dashboard',    icon: '📊', label: 'Dashboard' },
  { id: 'upload',       icon: '📂', label: 'Upload Data' },
  { id: 'coins',        icon: '🪙', label: 'Coin Analysis' },
  { id: 'whales',       icon: '🐋', label: 'Whale Wallets' },
  { id: 'suspicious',   icon: '🚨', label: 'Suspicious Activity' },
  { id: 'transactions', icon: '📋', label: 'Transactions' },
  { id: 'fees',         icon: '💸', label: 'Network Fees' },
];

export default function App() {
  const [page, setPage] = useState('dashboard');

  const renderPage = () => {
    switch(page) {
      case 'dashboard':    return <Dashboard />;
      case 'upload':       return <UploadPage />;
      case 'coins':        return <CoinsPage />;
      case 'whales':       return <WhalePage />;
      case 'suspicious':   return <SuspiciousPage />;
      case 'transactions': return <TransactionsPage />;
      case 'fees':         return <FeesPage />;
      default:             return <Dashboard />;
    }
  };

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-title">
            <span className="logo-dot"></span>CryptoLens
          </div>
          <div className="logo-sub">Transaction Analytics</div>
        </div>

        <div className="nav-section">
          <div className="nav-label">Menu</div>
          {NAV.map(item => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? 'active' : ''}`}
              onClick={() => setPage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label-text">{item.label}</span>
            </button>
          ))}
        </div>

        <div style={{ marginTop: 'auto', padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-3)', lineHeight: 1.6 }}>
            <strong style={{ color: 'var(--text-2)' }}>CryptoLens v1.0</strong><br/>
            SQL-Powered Analytics<br/>
            Built with MERN + MySQL
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}
