import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import axios from 'axios';
import { API_BASE } from '../config';

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await axios.post(`${API_BASE}/logout`);
      onLogout();
      navigate('/');
    } catch (err) {
      console.error('Logout failed:', err);
      // Still logout locally even if server call fails
      onLogout();
      navigate('/');
    }
  };

  return (
    <nav className="bg-indigo-600 p-4 text-white flex justify-between items-center shadow-lg">
      <Link to="/" className="text-2xl font-bold tracking-tight">PartnerFlow</Link>
      <div className="space-x-6 flex items-center">
        {user ? (
          <>
            <span className="text-sm font-medium opacity-90">Hello, {user.name} ({user.type})</span>
            {user.type === 'reseller' && <Link to="/search" className="hover:text-indigo-200 transition">Search Sellers</Link>}
            {user.type === 'tenant' && <Link to="/dashboard" className="hover:text-indigo-200 transition">My Products</Link>}
            <button onClick={handleLogout} className="flex items-center gap-1 hover:text-indigo-200 transition">
              <LogOut size={18} /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:text-indigo-200 transition">Login</Link>
            <Link to="/register" className="bg-white text-indigo-600 px-4 py-2 rounded-md font-semibold hover:bg-indigo-50 transition">Get Started</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
