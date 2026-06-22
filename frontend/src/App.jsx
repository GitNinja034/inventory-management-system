import React, { useState } from 'react';
import './index.css';
import { LayoutDashboard, Package, Users, ShoppingBag, Box, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Products from './components/Products';
import Customers from './components/Customers';
import Orders from './components/Orders';

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'products', label: 'Products', icon: <Package size={20} /> },
    { id: 'customers', label: 'Customers', icon: <Users size={20} /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag size={20} /> },
  ];

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard setView={setActiveView} showNotification={showNotification} />;
      case 'products':
        return <Products showNotification={showNotification} />;
      case 'customers':
        return <Customers showNotification={showNotification} />;
      case 'orders':
        return <Orders showNotification={showNotification} />;
      default:
        return <Dashboard setView={setActiveView} showNotification={showNotification} />;
    }
  };

  const notificationIcons = {
    success: <CheckCircle size={20} style={{ color: 'var(--accent-success)' }} />,
    error: <XCircle size={20} style={{ color: 'var(--accent-danger)' }} />,
    warning: <AlertCircle size={20} style={{ color: 'var(--accent-warning)' }} />,
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="logo-section">
          <div className="logo-icon">
            <Box size={20} />
          </div>
          <span className="logo-text">InvenTrack</span>
        </div>

        <ul className="nav-links">
          {navItems.map((item) => (
            <li
              key={item.id}
              className={`nav-item ${activeView === item.id ? 'active' : ''}`}
              onClick={() => setActiveView(item.id)}
            >
              {item.icon}
              {item.label}
            </li>
          ))}
        </ul>

        <div className="sidebar-footer">
          Inventory & Order System v1.0
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {renderView()}
      </main>

      {/* Global Notification Banner */}
      {notification && (
        <div className={`notification-banner ${notification.type}`}>
          {notificationIcons[notification.type]}
          <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{notification.message}</span>
        </div>
      )}
    </div>
  );
}
