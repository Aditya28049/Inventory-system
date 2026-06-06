import React, { useState, useEffect } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import api from '../api';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ customer_id: '', product_id: '', quantity_ordered: 1 });
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders');
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDependencies = async () => {
    try {
      const [custRes, prodRes] = await Promise.all([
        api.get('/customers'),
        api.get('/products')
      ]);
      setCustomers(custRes.data);
      setProducts(prodRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchDependencies();
  }, []);

  const handleOpenModal = () => {
    setFormData({ customer_id: '', product_id: '', quantity_ordered: 1 });
    setError('');
    fetchDependencies(); // refresh stock
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/orders', {
        customer_id: parseInt(formData.customer_id, 10),
        product_id: parseInt(formData.product_id, 10),
        quantity_ordered: parseInt(formData.quantity_ordered, 10)
      });
      setIsModalOpen(false);
      fetchOrders();
    } catch (err) {
      setError(err.response?.data?.detail || 'An error occurred');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to cancel this order? Stock will be restored.')) {
      try {
        await api.delete(`/orders/${id}`);
        fetchOrders();
      } catch (err) {
        alert(err.response?.data?.detail || 'Cannot delete order');
      }
    }
  };

  // Helper to get names
  const getCustomerName = (id) => customers.find(c => c.id === id)?.full_name || id;
  const getProductName = (id) => products.find(p => p.id === id)?.name || id;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Orders</h1>
        <button className="btn btn-primary" onClick={handleOpenModal}>
          <Plus size={18} /> Create Order
        </button>
      </div>

      <div className="card table-container">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Total Amount</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id}>
                <td>#{order.id}</td>
                <td>{getCustomerName(order.customer_id)}</td>
                <td>{getProductName(order.product_id)}</td>
                <td>{order.quantity_ordered}</td>
                <td>${order.total_amount.toFixed(2)}</td>
                <td>{new Date(order.created_at).toLocaleString()}</td>
                <td>
                  <button className="btn-icon" onClick={() => handleDelete(order.id)}>
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>No orders found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Create Order</h2>
              <button className="btn-icon" onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            {error && <div className="error-message">{error}</div>}
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Customer</label>
                <select 
                  className="form-input" 
                  required 
                  value={formData.customer_id} 
                  onChange={e => setFormData({...formData, customer_id: e.target.value})}
                >
                  <option value="" disabled>Select a customer...</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Product</label>
                <select 
                  className="form-input" 
                  required 
                  value={formData.product_id} 
                  onChange={e => setFormData({...formData, product_id: e.target.value})}
                >
                  <option value="" disabled>Select a product...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} - ${p.price} ({p.quantity} in stock)</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Quantity</label>
                <input 
                  type="number" 
                  min="1"
                  className="form-input" 
                  required 
                  value={formData.quantity_ordered} 
                  onChange={e => setFormData({...formData, quantity_ordered: e.target.value})} 
                />
              </div>
              
              <div className="modal-footer">
                <button type="button" className="btn" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Order</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
