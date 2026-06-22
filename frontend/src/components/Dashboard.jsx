import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { Package, Users, ShoppingBag, DollarSign, AlertTriangle, TrendingUp } from 'lucide-react';

export default function Dashboard({ setView, showNotification }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await api.getDashboard();
      setStats(data);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to fetch dashboard data');
      showNotification('Failed to load dashboard metrics', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--accent-danger)', marginBottom: '1rem' }}>{error}</p>
        <button className="btn btn-secondary" onClick={fetchStats}>Retry</button>
      </div>
    );
  }

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>Dashboard Overview</h1>
          <p>Real-time analytics and inventory health monitoring</p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="metrics-grid">
        <div className="card metric-card">
          <div className="metric-info">
            <span className="metric-label">Total Products</span>
            <span className="metric-value">{stats.total_products}</span>
          </div>
          <div className="metric-icon-wrapper purple">
            <Package size={24} />
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-info">
            <span className="metric-label">Customers</span>
            <span className="metric-value">{stats.total_customers}</span>
          </div>
          <div className="metric-icon-wrapper green">
            <Users size={24} />
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-info">
            <span className="metric-label">Active Orders</span>
            <span className="metric-value">{stats.total_orders}</span>
          </div>
          <div className="metric-icon-wrapper purple">
            <ShoppingBag size={24} />
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-info">
            <span className="metric-label">Total Revenue</span>
            <span className="metric-value">{formatCurrency(stats.total_revenue)}</span>
          </div>
          <div className="metric-icon-wrapper green">
            <DollarSign size={24} />
          </div>
        </div>
      </div>

      {/* Warnings & Active Grid */}
      <div className="dashboard-grid">
        {/* Recent Orders */}
        <div className="card">
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem' }}>
            <TrendingUp size={20} className="text-primary" />
            Recent Orders
          </h2>
          {stats.recent_orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-secondary)' }}>
              No orders have been placed yet.
            </div>
          ) : (
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent_orders.map((order) => (
                    <tr key={order.id}>
                      <td style={{ fontWeight: '600' }}>#{order.id}</td>
                      <td>
                        <div style={{ fontWeight: '500' }}>{order.customer_name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{order.customer_email}</div>
                      </td>
                      <td>{new Date(order.created_at).toLocaleDateString()}</td>
                      <td style={{ fontWeight: '600', color: 'var(--accent-primary)' }}>
                        {formatCurrency(order.total_amount)}
                      </td>
                      <td>
                        <span className={`badge ${order.status.toLowerCase()}`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <button 
            className="btn btn-secondary" 
            style={{ width: '100%', marginTop: '1.5rem', justifyContent: 'center' }}
            onClick={() => setView('orders')}
          >
            View All Orders
          </button>
        </div>

        {/* Inventory Status Panel */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem' }}>
            <AlertTriangle size={20} style={{ color: stats.low_stock_products_count > 0 ? 'var(--accent-warning)' : 'var(--accent-success)' }} />
            Stock Safety Warning
          </h2>

          <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '1rem 0' }}>
            {stats.low_stock_products_count > 0 ? (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', fontWeight: '800', color: 'var(--accent-warning)', lineHeight: 1 }}>
                  {stats.low_stock_products_count}
                </div>
                <p style={{ marginTop: '0.75rem', color: 'var(--text-secondary)' }}>
                  items are running below safe stock levels (less than 5 remaining).
                </p>
                <button 
                  className="btn btn-primary" 
                  style={{ marginTop: '1.5rem' }}
                  onClick={() => setView('products')}
                >
                  Restock Products
                </button>
              </div>
            ) : (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', fontWeight: '800', color: 'var(--accent-success)', lineHeight: 1 }}>
                  0
                </div>
                <p style={{ marginTop: '0.75rem', color: 'var(--text-secondary)' }}>
                  All items are securely stocked.
                </p>
                <button 
                  className="btn btn-secondary" 
                  style={{ marginTop: '1.5rem' }}
                  onClick={() => setView('products')}
                >
                  Manage Products
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
