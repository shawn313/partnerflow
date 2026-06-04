import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE } from '../config';

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [type, setType] = useState('tenant');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE}/login`, { email, password, type });
      onLogin(res.data);
      navigate(type === 'tenant' ? '/dashboard' : '/search');
    } catch (err) {
      alert(err.response?.data || 'Login failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 p-8 bg-white rounded-xl shadow-xl border border-gray-100">
      <h2 className="text-3xl font-bold mb-6 text-gray-800 text-center">Welcome Back</h2>
      <div className="flex mb-8 bg-gray-100 p-1 rounded-lg">
        <button 
          onClick={() => setType('tenant')} 
          className={`flex-1 py-2 rounded-md transition ${type === 'tenant' ? 'bg-white shadow-sm text-indigo-600 font-bold' : 'text-gray-500'}`}
        >
          Seller
        </button>
        <button 
          onClick={() => setType('reseller')} 
          className={`flex-1 py-2 rounded-md transition ${type === 'reseller' ? 'bg-white shadow-sm text-indigo-600 font-bold' : 'text-gray-500'}`}
        >
          Reseller
        </button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
          <input type="email" placeholder="email@example.com" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition" required />
        </div>
        <button type="submit" className="w-full bg-indigo-600 text-white p-3 rounded-lg font-bold hover:bg-indigo-700 transition shadow-md">Sign In</button>
      </form>
    </div>
  );
};

export default Login;
