import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Store, Mail } from 'lucide-react';
import { API_BASE } from '../config';

const ResellerSearch = ({ user }) => {
  const [tenants, setTenants] = useState([]);
  const [allCategories, setAllCategories] = useState(['All']);
  const [search, setSearch] = useState('');
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [lead, setLead] = useState({ name: '', category: '', notes: '' });
  const [selectedCategory, setSelectedCategory] = useState('All');

  const fetchTenants = async () => {
    try {
      const params = {};
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (search) params.search = search;
      
      const res = await axios.get(`${API_BASE}/tenants`, { params });
      setTenants(res.data);
      
      // Update categories only if we aren't filtering, to keep the full list
      if (selectedCategory === 'All' && !search) {
        const cats = ['All', ...new Set(res.data.map(t => t.category))];
        setAllCategories(cats);
      }
    } catch (err) {
      console.error('Error fetching tenants:', err);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, [selectedCategory, search]);

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE}/leads`, { 
        requested_business_name: lead.name, 
        requested_business_category: lead.category, 
        notes: lead.notes 
      });
      alert('Request sent! We will reach out to this business.');
      setShowLeadForm(false);
      setLead({ name: '', category: '', notes: '' });
    } catch (err) {
      alert('Failed to submit lead');
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <h2 className="text-3xl font-bold text-gray-800">Find Suppliers</h2>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-3 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Search by name or category..." 
            value={search} 
            onChange={e => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2.5 border rounded-xl w-full focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {allCategories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              selectedCategory === cat 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'bg-white text-gray-600 border border-gray-200 hover:border-indigo-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {tenants.map(t => (
          <div key={t.id} className="bg-white p-6 rounded-xl shadow-md border border-gray-100 hover:border-indigo-300 transition group">
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-indigo-100 p-3 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition">
                <Store size={24} />
              </div>
              <div>
                <h3 className="font-bold text-xl text-gray-800">{t.name}</h3>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">{t.category}</span>
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-6 line-clamp-3">{t.description}</p>
            <button className="w-full py-2 border-2 border-indigo-600 text-indigo-600 rounded-lg font-bold hover:bg-indigo-600 hover:text-white transition">
              View Catalog
            </button>
          </div>
        ))}
        {tenants.length === 0 && <p className="col-span-3 text-center text-gray-500 py-12">No suppliers found.</p>}
      </div>

      <div className="bg-indigo-50 p-8 rounded-2xl text-center border border-indigo-100">
        <Mail className="mx-auto text-indigo-500 mb-4" size={40} />
        <h3 className="text-2xl font-bold text-gray-800 mb-2">Don't see a business you work with?</h3>
        <p className="text-gray-600 mb-6">Let us know and we'll invite them to the platform for you!</p>
        <button 
          onClick={() => setShowLeadForm(true)}
          className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg"
        >
          Request a Business
        </button>
      </div>

      {showLeadForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-8 rounded-2xl max-w-md w-full shadow-2xl">
            <h3 className="text-2xl font-bold mb-6">Business Referral</h3>
            <form onSubmit={handleLeadSubmit} className="space-y-4">
              <input type="text" placeholder="Business Name" value={lead.name} onChange={e => setLead({...lead, name: e.target.value})} className="w-full p-3 border rounded-lg" required />
              <input type="text" placeholder="Category" value={lead.category} onChange={e => setLead({...lead, category: e.target.value})} className="w-full p-3 border rounded-lg" required />
              <textarea placeholder="Any additional notes?" value={lead.notes} onChange={e => setLead({...lead, notes: e.target.value})} className="w-full p-3 border rounded-lg h-24" />
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowLeadForm(false)} className="flex-1 py-3 border rounded-lg font-bold">Cancel</button>
                <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white rounded-lg font-bold">Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResellerSearch;
