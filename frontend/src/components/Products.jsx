import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { Plus, Edit2, Trash2, Search, Package, X } from 'lucide-react';

export default function Products({ showNotification }) {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null); // Null for create, Product object for edit
  
  // Form fields
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    const term = search.toLowerCase().trim();
    if (!term) {
      setFilteredProducts(products);
    } else {
      setFilteredProducts(
        products.filter(
          (p) =>
            p.name.toLowerCase().includes(term) ||
            p.sku.toLowerCase().includes(term) ||
            (p.description && p.description.toLowerCase().includes(term))
        )
      );
    }
  }, [search, products]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await api.getProducts();
      setProducts(data);
      setFilteredProducts(data);
    } catch (err) {
      showNotification(err.message || 'Failed to fetch products', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openAddDrawer = () => {
    setSelectedProduct(null);
    setSku('');
    setName('');
    setDescription('');
    setPrice('');
    setStock('0');
    setIsDrawerOpen(true);
  };

  const openEditDrawer = (product) => {
    setSelectedProduct(product);
    setSku(product.sku);
    setName(product.name);
    setDescription(product.description || '');
    setPrice(product.price.toString());
    setStock(product.stock.toString());
    setIsDrawerOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!sku.trim() || !name.trim() || !price || !stock) {
      showNotification('Please fill out all required fields', 'warning');
      return;
    }

    const parsedPrice = parseFloat(price);
    const parsedStock = parseInt(stock, 10);

    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      showNotification('Price must be a valid number greater than 0', 'warning');
      return;
    }

    if (isNaN(parsedStock) || parsedStock < 0) {
      showNotification('Stock level cannot be negative', 'warning');
      return;
    }

    const payload = {
      sku: sku.trim(),
      name: name.trim(),
      description: description.trim() || null,
      price: parsedPrice,
      stock: parsedStock,
    };

    try {
      if (selectedProduct) {
        // Edit existing product
        await api.updateProduct(selectedProduct.id, payload);
        showNotification('Product updated successfully', 'success');
      } else {
        // Create new product
        await api.createProduct(payload);
        showNotification('Product created successfully', 'success');
      }
      setIsDrawerOpen(false);
      fetchProducts();
    } catch (err) {
      showNotification(err.message || 'Error occurred while saving product', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await api.deleteProduct(id);
      showNotification('Product deleted successfully', 'success');
      fetchProducts();
    } catch (err) {
      showNotification(err.message || 'Failed to delete product', 'error');
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>Product Catalog</h1>
          <p>Create and update items in inventory tracking</p>
        </div>
        <button className="btn btn-primary" onClick={openAddDrawer}>
          <Plus size={18} /> Add Product
        </button>
      </div>

      {/* Filter and Search Panel */}
      <div className="filter-panel">
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="form-control"
            placeholder="Search products by name, SKU or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Products list grid */}
      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="card empty-state">
          <Package size={48} className="empty-state-icon" />
          <h2>No Products Found</h2>
          <p>Get started by adding a new product to your inventory database.</p>
          <button className="btn btn-primary" onClick={openAddDrawer}>
            Create Product
          </button>
        </div>
      ) : (
        <div className="table-container card" style={{ padding: '1rem' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product Details</th>
                <th>Price</th>
                <th>Stock Level</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td style={{ fontWeight: '700', color: 'var(--accent-primary)' }}>
                    {product.sku}
                  </td>
                  <td>
                    <div style={{ fontWeight: '600' }}>{product.name}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {product.description || 'No description provided'}
                    </div>
                  </td>
                  <td style={{ fontWeight: '600' }}>{formatCurrency(product.price)}</td>
                  <td style={{ fontWeight: '500' }}>{product.stock}</td>
                  <td>
                    {product.stock === 0 ? (
                      <span className="badge cancelled">Out of Stock</span>
                    ) : product.stock < 5 ? (
                      <span className="badge pending">Low Stock</span>
                    ) : (
                      <span className="badge completed">In Stock</span>
                    )}
                  </td>
                  <td>
                    <div className="action-buttons" style={{ justifyContent: 'flex-end' }}>
                      <button
                        className="btn-icon"
                        onClick={() => openEditDrawer(product)}
                        title="Edit Product"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        className="btn-icon delete"
                        onClick={() => handleDelete(product.id)}
                        title="Delete Product"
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
              <h2>{selectedProduct ? 'Modify Product' : 'Add New Product'}</h2>
              <button className="btn-icon" onClick={() => setIsDrawerOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="drawer-body">
              <div className="form-group">
                <label>Product SKU *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. PROD-SKU-001"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  disabled={!!selectedProduct} // Typically SKU shouldn't be edited once created
                  required
                />
              </div>

              <div className="form-group">
                <label>Product Name *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Ergonomic Office Chair"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="form-control"
                  placeholder="Enter product description and specifications..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Unit Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Initial Stock *</label>
                  <input
                    type="number"
                    step="1"
                    className="form-control"
                    placeholder="0"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    required
                  />
                </div>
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
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
