import axios from 'axios';

//const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_BASE_URL = 'https://aroma-rtnp.onrender.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Dish API ────────────────────────────────────────────────

export const getAllDishes = async () => {
  const token = localStorage.getItem('aroma_token');
  const { data } = await api.get('/dishes/admin/all', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

export const getDish = async (id) => {
  const { data } = await api.get(`/dishes/${id}`);
  return data;
};

export const createDish = async (formData) => {
  const token = localStorage.getItem('aroma_token');
  const { data } = await api.post('/dishes', formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
  });
  return data;
};

export const updateDish = async (id, formData) => {
  const token = localStorage.getItem('aroma_token');
  const { data } = await api.put(`/dishes/${id}`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
  });
  return data;
};

export const deleteDish = async (id) => {
  const token = localStorage.getItem('aroma_token');
  const { data } = await api.delete(`/dishes/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

// ─── TRIPO AI 3D API ──────────────────────────────────────────

export const generate3DModelWithTripo = async ({ imageFile, imageUrl, dishId }) => {
  const token = localStorage.getItem('aroma_token');
  const formData = new FormData();
  if (imageFile) formData.append('image', imageFile);
  if (imageUrl) formData.append('imageUrl', imageUrl);
  if (dishId) formData.append('dishId', dishId);

  const { data } = await api.post('/dishes/generate-3d', formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
    timeout: 180000, // 3 minutes max for 3D AI generation
  });
  return data;
};

// ─── QR API ──────────────────────────────────────────────────

export const generateQR = async (url) => {
  const { data } = await api.get('/qr', { params: { url } });
  return data;
};

export default api;

