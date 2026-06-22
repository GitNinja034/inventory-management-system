import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { Plus, Eye, ShoppingBag, X, Trash2, ArrowLeftRight } from 'lucide-react';

export default function Orders({ showNotification }) {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Order creation state (Order Builder)
  const [customerId, setCustomerId] = useState('');
  const [orderItems, setOrderItems] = useState([{ product_id: '', quantity: 1, maxStock: 0, price: 0 }]);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [ordersData, productsData, customersData] = await Promise.all([
        api.getOrders(),
        api.getProducts(),
        api.getCustomers()
      ]);
      setOrders(ordersData);
      setProducts(productsData);
      setCustomers(customersData);
    } catch (err) {
      showNotification(err.message || 'Failed to fetch order details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openDetailDrawer = async (order) => {
    try {
      const detailedOrder = await api.getOrder(order.id);
      setSelectedOrder(detailedOrder);
      setIsDetailOpen(true);
    } catch (err) {
      showNotification(err.message || 'Failed to load order details', 'error');
    }
  };

  const openAddDrawer = () => {
    if (customers.length === 0) {
      showNotification('You must create a customer record first before placing orders.', 'warning');
      return;
    }
    if (products.length === 0) {
      showNotification('You must add products to the catalog first.', 'warning');
      return;
    }
    setCustomerId(customers[0]?.id.toString() || '');
    setOrderItems([{ product_id: products[0]?.id.toString() || '', quantity: 1, maxStock: products[0]?.stock || 0, price: products[0]?.price || 0 }]);
    setIsDrawerOpen(true);
  };

  const addLineItem = () => {
    const defaultProd = products[0];
    setOrderItems([...orderItems, { 
      product_id: defaultProd?.id.toString() || '', 
      quantity: 1, 
      maxStock: defaultProd?.stock || 0, 
      price: defaultProd?.price || 0 
    }]);
  };

  const removeLineItem = (index) => {
    if (orderItems.length === 1) return;
    const newItems = [...orderItems];
    newItems.splice(index, 1);
    setOrderItems(newItems);
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...orderItems];
    
    if (field === 'product_id') {
      const selectedProd = products.find(p => p.id.toString() === value);
      newItems[index] = {
        product_id: value,
        quantity: 1,
        maxStock: selectedProd ? selectedProd.stock : 0,
        price: selectedProd ? selectedProd.price : 0
      };
    } else if (field === 'quantity') {
      newItems[index].quantity = parseInt(value, 10) || '';
    }
    
    setOrderItems(newItems);
  };

  const calculateOrderTotal = () => {
    return orderItems.reduce((acc, item) => {
      const itemPrice = parseFloat(item.price) || 0;
      const qty = parseInt(item.quantity, 10) || 0;
      return acc + (itemPrice * qty);
    }, 0);
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();

    if (!customerId) {
      showNotification('Please select a customer', 'warning');
      return;
    }

    // Validate quantities and stock
    for (let i = 0; i < orderItems.length; i++) {
      const item = orderItems[i];
      if (!item.product_id) {
        showNotification('Please select a product for all rows', 'warning');
        return;
      }
      if (!item.quantity || item.quantity <= 0) {
        showNotification('Quantity must be at least 1', 'warning');
        return;
      }
      if (item.quantity > item.maxStock) {
        const prodName = products.find(p => p.id.toString() === item.product_id)?.name || 'Product';
        showNotification(`Insufficient stock for ${prodName}. Available stock: ${item.maxStock}`, 'error');
        return;
      }
    }

    // Eliminate duplicates of the same product by grouping them
    const groupedItemsMap = {};
    orderItems.forEach(item => {
      if (groupedItemsMap[item.product_id]) {
        groupedItemsMap[item.product_id] += item.quantity;
      } else {
        groupedItemsMap[item.product_id] = item.quantity;
      }
    });

    // Double check grouped stock limits
    for (const [prodId, qty] of Object.entries(groupedItemsMap)) {
      const originalStock = products.find(p => p.id.toString() === prodId)?.stock || 0;
      if (qty > originalStock) {
        const prodName = products.find(p => p.id.toString() === prodId)?.name || 'Product';
        showNotification(`Total requested quantity for ${prodName} (${qty}) exceeds available stock (${originalStock})`, 'error');
        return;
      }
    }

    const payload = {
      customer_id: parseInt(customerId, 10),
      items: Object.entries(groupedItemsMap).map(([prodId, qty]) => ({
        product_id: parseInt(prodId, 10),
        quantity: qty
      }))
    };

    try {
      await api.createOrder(payload);
      showNotification('Order placed successfully. Inventory updated.', 'success');
      setIsDrawerOpen(false);
      fetchInitialData();
    } catch (err) {
      showNotification(err.message || 'Failed to place order', 'error');
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const updated = await api.updateOrderStatus(orderId, newStatus);
      setSelectedOrder(updated);
      showNotification(`Order status updated to ${newStatus}`, 'success');
      fetchInitialData();
    } catch (err) {
      showNotification(err.message || 'Failed to update order status', 'error');
    }
  };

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
          <h1>Orders Manager</h1>
          <p>Process customer orders and view history log</p>
        </div>
        <button className="btn btn-primary" onClick={openAddDrawer}>
          <Plus size={18} /> Place Order
        </button>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="card empty-state">
          <ShoppingBag size={48} className="empty-state-icon" />
          <h2>No Orders Logged</h2>
          <p>Create client accounts and stock products to place your first order.</p>
          <button className="btn btn-primary" onClick={openAddDrawer}>
            Place Order
          </button>
        </div>
      ) : (
        <div className="table-container card" style={{ padding: '1rem' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Client Name</th>
                <th>Placement Date</th>
                <th>Order Total</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Details</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td style={{ fontWeight: '700' }}>#{order.id}</td>
                  <td>
                    <div style={{ fontWeight: '600' }}>{order.customer_name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{order.customer_email}</div>
                  </td>
                  <td>{new Date(order.created_at).toLocaleDateString()} at {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                  <td style={{ fontWeight: '600', color: 'var(--accent-primary)' }}>
                    {formatCurrency(order.total_amount)}
                  </td>
                  <td>
                    <span className={`badge ${order.status.toLowerCase()}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons" style={{ justifyContent: 'flex-end' }}>
                      <button
                        className="btn-icon"
                        onClick={() => openDetailDrawer(order)}
                        title="View Detailed Order"
                      >
                        <Eye size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Slide-over Drawer for CREATE ORDER */}
      {isDrawerOpen && (
        <div className="drawer-backdrop" onClick={() => setIsDrawerOpen(false)}>
          <div className="drawer" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h2>New Order Builder</h2>
              <button className="btn-icon" onClick={() => setIsDrawerOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="drawer-body">
              <div className="form-group">
                <label>Select Customer Profile *</label>
                <select 
                  className="form-control"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  required
                >
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.email})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginTop: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Order Items
                  </label>
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                    onClick={addLineItem}
                  >
                    + Add Item
                  </button>
                </div>

                <div className="order-items-builder">
                  {orderItems.map((item, index) => {
                    const hasStockError = item.quantity > item.maxStock;
                    return (
                      <div key={index} className="order-item-row">
                        <select
                          className="form-control"
                          value={item.product_id}
                          onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                          required
                        >
                          {products.map(p => (
                            <option key={p.id} value={p.id}>
                              {p.name} (${parseFloat(p.price).toFixed(2)})
                            </option>
                          ))}
                        </select>

                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <input
                            type="number"
                            min="1"
                            className={`form-control ${hasStockError ? 'border-danger' : ''}`}
                            placeholder="Qty"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                            required
                          />
                        </div>

                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          Stock: <span style={{ fontWeight: '600', color: item.maxStock === 0 ? 'var(--accent-danger)' : 'var(--text-primary)' }}>{item.maxStock}</span>
                        </div>

                        <button
                          type="button"
                          className="btn-icon delete"
                          onClick={() => removeLineItem(index)}
                          disabled={orderItems.length === 1}
                        >
                          <Trash2 size={14} />
                        </button>

                        {hasStockError && (
                          <div style={{ gridColumn: 'span 4', fontSize: '0.75rem', color: 'var(--accent-danger)', marginTop: '-0.25rem' }}>
                            Error: Requested quantity exceeds remaining stock ({item.maxStock} available)
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="order-total-display">
                <span style={{ fontSize: '1rem', fontWeight: '600' }}>Order Summary Total:</span>
                <span className="order-total-price">{formatCurrency(calculateOrderTotal())}</span>
              </div>

              <div className="drawer-footer" style={{ marginTop: '2.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsDrawerOpen(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={orderItems.some(item => item.quantity > item.maxStock || !item.quantity)}
                >
                  Place Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Slide-over Drawer for ORDER DETAILS */}
      {isDetailOpen && selectedOrder && (
        <div className="drawer-backdrop" onClick={() => setIsDetailOpen(false)}>
          <div className="drawer" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h2>Order Details #{selectedOrder.id}</h2>
              <button className="btn-icon" onClick={() => setIsDetailOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="drawer-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Status Header */}
              <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-tertiary)' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Current Status</span>
                  <div style={{ marginTop: '0.25rem' }}>
                    <span className={`badge ${selectedOrder.status.toLowerCase()}`} style={{ fontSize: '0.95rem' }}>
                      {selectedOrder.status}
                    </span>
                  </div>
                </div>

                <div className="action-buttons">
                  {selectedOrder.status === 'completed' ? (
                    <button 
                      className="btn btn-danger" 
                      style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                      onClick={() => handleUpdateStatus(selectedOrder.id, 'cancelled')}
                    >
                      Cancel Order & Restore Stock
                    </button>
                  ) : (
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                      onClick={() => handleUpdateStatus(selectedOrder.id, 'completed')}
                    >
                      Reinstate Order & Reduce Stock
                    </button>
                  )}
                </div>
              </div>

              {/* Client Card */}
              <div>
                <h3 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>
                  Client Profile
                </h3>
                <div className="card" style={{ padding: '1.25rem' }}>
                  <div style={{ fontWeight: '600', fontSize: '1.05rem' }}>{selectedOrder.customer_name}</div>
                  <div style={{ color: 'var(--accent-primary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>{selectedOrder.customer_email}</div>
                </div>
              </div>

              {/* Products Table */}
              <div>
                <h3 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>
                  Products list
                </h3>
                <div className="card" style={{ padding: '0.5rem' }}>
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Product / SKU</th>
                        <th style={{ textAlign: 'center' }}>Qty</th>
                        <th>Price</th>
                        <th style={{ textAlign: 'right' }}>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div style={{ fontWeight: '600' }}>{item.product_name}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--accent-primary)' }}>{item.product_sku}</div>
                          </td>
                          <td style={{ textAlign: 'center', fontWeight: '500' }}>{item.quantity}</td>
                          <td>{formatCurrency(item.price_at_purchase)}</td>
                          <td style={{ textAlign: 'right', fontWeight: '600' }}>
                            {formatCurrency(parseFloat(item.price_at_purchase) * item.quantity)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Total Display */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', marginTop: '1rem' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: '600' }}>Total Amount Paid:</span>
                <span style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--accent-primary)' }}>
                  {formatCurrency(selectedOrder.total_amount)}
                </span>
              </div>
            </div>

            <div className="drawer-footer" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
              <button className="btn btn-secondary" onClick={() => setIsDetailOpen(false)}>
                Close Viewer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
