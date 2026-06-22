const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function handleResponse(response) {
  if (!response.ok) {
    let errorMessage = 'An error occurred';
    try {
      const errorData = await response.json();
      errorMessage = errorData.detail || errorMessage;
    } catch (e) {
      // JSON parsing failed, use status text
      errorMessage = response.statusText || errorMessage;
    }
    throw new Error(errorMessage);
  }
  if (response.status === 204) {
    return null;
  }
  return response.json();
}

export const api = {
  // Dashboard stats
  getDashboard: () => 
    fetch(`${API_BASE_URL}/api/dashboard`).then(handleResponse),

  // Products CRUD
  getProducts: () => 
    fetch(`${API_BASE_URL}/api/products`).then(handleResponse),
  
  getProduct: (id) => 
    fetch(`${API_BASE_URL}/api/products/${id}`).then(handleResponse),
  
  createProduct: (product) => 
    fetch(`${API_BASE_URL}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    }).then(handleResponse),
  
  updateProduct: (id, product) => 
    fetch(`${API_BASE_URL}/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    }).then(handleResponse),
  
  deleteProduct: (id) => 
    fetch(`${API_BASE_URL}/api/products/${id}`, {
      method: 'DELETE',
    }).then(handleResponse),

  // Customers CRUD
  getCustomers: () => 
    fetch(`${API_BASE_URL}/api/customers`).then(handleResponse),
  
  getCustomer: (id) => 
    fetch(`${API_BASE_URL}/api/customers/${id}`).then(handleResponse),
  
  createCustomer: (customer) => 
    fetch(`${API_BASE_URL}/api/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customer),
    }).then(handleResponse),
  
  updateCustomer: (id, customer) => 
    fetch(`${API_BASE_URL}/api/customers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customer),
    }).then(handleResponse),
  
  deleteCustomer: (id) => 
    fetch(`${API_BASE_URL}/api/customers/${id}`, {
      method: 'DELETE',
    }).then(handleResponse),

  // Orders CRUD
  getOrders: () => 
    fetch(`${API_BASE_URL}/api/orders`).then(handleResponse),
  
  getOrder: (id) => 
    fetch(`${API_BASE_URL}/api/orders/${id}`).then(handleResponse),
  
  createOrder: (order) => 
    fetch(`${API_BASE_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    }).then(handleResponse),
  
  updateOrderStatus: (id, status) => 
    fetch(`${API_BASE_URL}/api/orders/${id}/status?status_in=${status}`, {
      method: 'PUT',
    }).then(handleResponse),
};
