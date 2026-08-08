import axios from 'axios';

// const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://aroma-rtnp.onrender.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Public API Functions ───────────────────────────────────

export const getDishes = async (category = null) => {
  const params = {};
  if (category && category !== 'All') {
    params.category = category;
  }
  const { data } = await api.get('/dishes', { params });
  return data;
};

export const getDish = async (id) => {
  const { data } = await api.get(`/dishes/${id}`);
  return data;
};

export const getCategories = async () => {
  const { data } = await api.get('/dishes/meta/categories');
  return data;
};

export const getFeaturedDishes = async () => {
  const { data } = await api.get('/dishes', { params: { featured: 'true' } });
  return data;
};

export default api;
