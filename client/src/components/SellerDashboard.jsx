import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Package } from 'lucide-react';
import { API_BASE } from '../config';

const SellerDashboard = ({ user }) => {
  const [products, setProducts] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newProd, setNewProd] = useState({ name: '', description: '', price: '', category: '' });

  const [error, setError] = useState('');

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API_BASE}/products`);
      setProducts(res.data);
    } catch (err) {
      console.error('Error fetching products:', err);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleSubscribe = async (plan) => {
    try {
      await axios.post(`${API_BASE}/pay`, { plan_type: plan });
      alert(`Subscribed to ${plan} plan!`);
      setError('');
      fetchProducts();
    } catch (err) {
      alert('Subscription failed');
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE}/products`, newProd);
      setShowAdd(false);
      setNewProd({ name: '', description: '', price: '', category: '' });
      setError('');
      fetchProducts();
    } catch (err) {
      if (err.response?.status === 403) {
        setError('An active subscription is required to add products.');
      } else {
        alert('Failed to add product');
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800">My Product Catalog</h2>
        <button onClick={() => setShowAdd(!showAdd)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition">
          <Plus size={20} /> Add Product
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 font-medium uppercase tracking-wider mb-1">Total Products</p>
          <p className="text-3xl font-bold text-gray-900">{products.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 font-medium uppercase tracking-wider mb-1">Active Categories</p>
          <p className="text-3xl font-bold text-gray-900">{new Set(products.map(p => p.category)).size}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 font-medium uppercase tracking-wider mb-1">Average Price</p>
          <p className="text-3xl font-bold text-gray-900">
            ${products.length > 0 ? (products.reduce((acc, p) => acc + parseFloat(p.price || 0), 0) / products.length).toFixed(2) : '0.00'}
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-6 mb-8 rounded-r-xl">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-amber-800 font-bold mb-1">Subscription Required</h3>
              <p className="text-amber-700">{error}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleSubscribe('Basic')} className="bg-amber-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-amber-700 transition">
                Subscribe Basic ($29/mo)
              </button>
              <button onClick={() => handleSubscribe('Pro')} className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-indigo-700 transition">
                Subscribe Pro ($99/mo)
              </button>
            </div>
          </div>
        </div>
      )}

      {showAdd && (
        <form onSubmit={handleAddProduct} className="bg-gray-50 p-6 rounded-xl border border-gray-200 mb-8 space-y-4 shadow-inner">
          <div className="grid grid-cols-2 gap-4">
            <input type="text" placeholder="Product Name" value={newProd.name} onChange={e => setNewProd({...newProd, name: e.target.value})} className="p-2.5 border rounded-lg" required />
            <input type="text" placeholder="Category" value={newProd.category} onChange={e => setNewProd({...newProd, category: e.target.value})} className="p-2.5 border rounded-lg" required />
            <input type="number" placeholder="Price" value={newProd.price} onChange={e => setNewProd({...newProd, price: e.target.value})} className="p-2.5 border rounded-lg" required />
            <input type="text" placeholder="Short Description" value={newProd.description} onChange={e => setNewProd({...newProd, description: e.target.value})} className="p-2.5 border rounded-lg col-span-2" required />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-700 transition">Save Product</button>
            <button type="button" onClick={() => setShowAdd(false)} className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg font-bold hover:bg-gray-300 transition">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {products.map(p => (
          <div key={p.id} className="bg-white p-5 rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition">
            <Package className="text-indigo-500 mb-3" size={32} />
            <h3 className="font-bold text-xl mb-1 text-gray-800">{p.name}</h3>
            <span className="inline-block bg-indigo-50 text-indigo-600 text-xs font-bold px-2 py-1 rounded mb-3">{p.category}</span>
            <p className="text-gray-600 text-sm mb-4">{p.description}</p>
            <div className="text-lg font-bold text-gray-900">${p.price}</div>
          </div>
        ))}
        {products.length === 0 && <p className="col-span-3 text-center text-gray-500 py-12">No products added yet.</p>}
      </div>
    </div>
  );
};

export default SellerDashboard;
