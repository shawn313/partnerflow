import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE } from '../config';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', category: '', description: '' });
  const [type, setType] = useState(new URLSearchParams(window.location.search).get('type') || 'tenant');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE}/register/${type}`, formData);
      alert('Registration successful! Please login.');
      navigate('/login');
    } catch (err) {
      alert('Registration failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 p-8 bg-white rounded-xl shadow-xl border border-gray-100">
      <h2 className="text-3xl font-bold mb-6 text-gray-800 text-center">Create Account</h2>
      <div className="flex mb-8 bg-gray-100 p-1 rounded-lg">
        <button 
          type="button"
          onClick={() => setType('tenant')} 
          className={`flex-1 py-2 rounded-md transition ${type === 'tenant' ? 'bg-white shadow-sm text-indigo-600 font-bold' : 'text-gray-500'}`}
        >
          Seller
        </button>
        <button 
          type="button"
          onClick={() => setType('reseller')} 
          className={`flex-1 py-2 rounded-md transition ${type === 'reseller' ? 'bg-white shadow-sm text-indigo-600 font-bold' : 'text-gray-500'}`}
        >
          Reseller
        </button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="text" placeholder="Full Name or Business Name" onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2.5 border rounded-lg" required />
        <input type="email" placeholder="Email Address" onChange={e => setFormData({...formData, email: e.target.value})} className="w-full p-2.5 border rounded-lg" required />
        <input type="password" placeholder="Password" onChange={e => setFormData({...formData, password: e.target.value})} className="w-full p-2.5 border rounded-lg" required />
        {type === 'tenant' && (
          <>
            <input type="text" placeholder="Business Category (e.g. Tech, Fashion)" onChange={e => setFormData({...formData, category: e.target.value})} className="w-full p-2.5 border rounded-lg" required />
            <textarea placeholder="Tell us about your business" onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-2.5 border rounded-lg h-24" required />
          </>
        )}
        <button type="submit" className="w-full bg-indigo-600 text-white p-3 rounded-lg font-bold hover:bg-indigo-700 transition">Create Account</button>
      </form>
    </div>
  );
};

export default Register;
