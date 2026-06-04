import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage = () => (
  <div className="max-w-4xl mx-auto mt-20 text-center px-4">
    <h1 className="text-5xl font-extrabold text-gray-900 mb-6 leading-tight">
      Connect. Resell. Grow.
    </h1>
    <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
      The multi-tenant B2B marketplace where businesses find distributors and resellers find high-quality products.
    </p>
    <div className="flex justify-center gap-4">
      <Link to="/register" className="bg-indigo-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition shadow-md">
        Join as a Seller
      </Link>
      <Link to="/register?type=reseller" className="bg-white border-2 border-indigo-600 text-indigo-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-indigo-50 transition">
        Join as a Reseller
      </Link>
    </div>
  </div>
);

export default LandingPage;
