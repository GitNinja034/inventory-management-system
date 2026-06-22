import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { Plus, Edit2, Trash2, Search, Users, X } from 'lucide-react';

export default function Customers({ showNotification }) {
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null); // Null for create, customer object for edit

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, []);

  useEffect(() => {
    const term = search.toLowerCase().trim();
    if (!term) {
      setFilteredCustomers(customers);
    } else {
      setFilteredCustomers(
        customers.filter(
          (c) =>
            c.name.toLowerCase().includes(term) ||
            c.email.toLowerCase().includes(term) ||
            (c.phone && c.phone.toLowerCase().includes(term))
        )
      );
    }
  }, [search, customers]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const data = await api.getCustomers();
      setCustomers(data);
      setFilteredCustomers(data);
    } catch (err) {
      showNotification(err.message || 'Failed to fetch customer data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openAddDrawer = () => {
    setSelectedCustomer(null);
    setName('');
    setEmail('');
    setPhone('');
    setAddress('');
    setIsDrawerOpen(true);
  };

  const openEditDrawer = (customer) => {
    setSelectedCustomer(customer);
    setName(customer.name);
    setEmail(customer.email);
    setPhone(customer.phone || '');
    setAddress(customer.address || '');
    setIsDrawerOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      showNotification('Please fill out all required fields', 'warning');
      return;
    }

    // Simple email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      showNotification('Please enter a valid email address', 'warning');
      return;
    }

    const payload = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim() || null,
      address: address.trim() || null,
    };

    try {
      if (selectedCustomer) {
        // Edit existing customer
        await api.updateCustomer(selectedCustomer.id, payload);
        showNotification('Customer record updated', 'success');
      } else {
        // Create new customer
        await api.createCustomer(payload);
        showNotification('Customer record created', 'success');
      }
      setIsDrawerOpen(false);
      fetchCustomers();
    } catch (err) {
      showNotification(err.message || 'Error occurred while saving customer', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer?')) return;

    try {
      await api.deleteCustomer(id);
      showNotification('Customer record deleted', 'success');
      fetchCustomers();
    } catch (err) {
      showNotification(err.message || 'Failed to delete customer', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>Customers Directory</h1>
          <p>Register new clients and manage their contact details</p>
        </div>
        <button className="btn btn-primary" onClick={openAddDrawer}>
          <Plus size={18} /> Add Customer
        </button>
      </div>

      {/* Filter and Search Panel */}
      <div className="filter-panel">
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="form-control"
            placeholder="Search customers by name, email, or telephone number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Customer table list */}
      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      ) : filteredCustomers.length === 0 ? (
        <div className="card empty-state">
          <Users size={48} className="empty-state-icon" />
          <h2>No Customers Registered</h2>
          <p>Get started by adding a customer profile to process orders.</p>
          <button className="btn btn-primary" onClick={openAddDrawer}>
            Register Customer
          </button>
        </div>
      ) : (
        <div className="table-container card" style={{ padding: '1rem' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Email Address</th>
                <th>Phone Number</th>
                <th>Shipping Address</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td style={{ fontWeight: '600' }}>{customer.name}</td>
                  <td style={{ color: 'var(--accent-primary)', fontWeight: '500' }}>
                    {customer.email}
                  </td>
                  <td>{customer.phone || 'N/A'}</td>
                  <td>
                    <div style={{ maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {customer.address || 'No address registered'}
                    </div>
                  </td>
                  <td>
                    <div className="action-buttons" style={{ justifyContent: 'flex-end' }}>
                      <button
                        className="btn-icon"
                        onClick={() => openEditDrawer(customer)}
                        title="Edit Customer"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        className="btn-icon delete"
                        onClick={() => handleDelete(customer.id)}
                        title="Delete Customer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Slide-over Drawer for Add/Edit */}
      {isDrawerOpen && (
        <div className="drawer-backdrop" onClick={() => setIsDrawerOpen(false)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h2>{selectedCustomer ? 'Modify Customer Profile' : 'Register Customer'}</h2>
              <button className="btn-icon" onClick={() => setIsDrawerOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="drawer-body">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="e.g. john.doe@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Telephone Number</label>
                <input
                  type="tel"
                  className="form-control"
                  placeholder="e.g. +1 555 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Shipping Address</label>
                <textarea
                  className="form-control"
                  placeholder="Enter full shipping/billing address..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              <div className="drawer-footer" style={{ marginTop: '2rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsDrawerOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
