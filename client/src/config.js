import axios from 'axios';

export const API_BASE = 'http://localhost:5000/api';

// Configure axios to include credentials (cookies) in all requests
axios.defaults.withCredentials = true;
