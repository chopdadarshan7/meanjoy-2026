import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL || '/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
  // Products
  getProducts: (category = null) => {
    const url = category ? `${API_URL}/products?category=${category}` : `${API_URL}/products`;
    return axios.get(url);
  },
  getProduct: (id) => axios.get(`${API_URL}/products/${id}`),

  // Orders
  createOrder: (data) => axios.post(`${API_URL}/orders`, data, { headers: getAuthHeader() }),
  getUserOrders: () => axios.get(`${API_URL}/orders`, { headers: getAuthHeader() }),
  getOrder: (id) => axios.get(`${API_URL}/orders/${id}`, { headers: getAuthHeader() }),

  // Subscriptions
  createSubscription: (data) => axios.post(`${API_URL}/subscriptions`, data, { headers: getAuthHeader() }),
  getUserSubscriptions: () => axios.get(`${API_URL}/subscriptions`, { headers: getAuthHeader() }),
  pauseSubscription: (id) => axios.patch(`${API_URL}/subscriptions/${id}/pause`, {}, { headers: getAuthHeader() }),
  resumeSubscription: (id) => axios.patch(`${API_URL}/subscriptions/${id}/resume`, {}, { headers: getAuthHeader() }),
  cancelSubscription: (id) => axios.patch(`${API_URL}/subscriptions/${id}/cancel`, {}, { headers: getAuthHeader() }),

  // Payments
  createRazorpayOrder: (amount, orderId = null, subscriptionId = null) => 
    axios.post(`${API_URL}/payments/create-order`, null, {
      params: { amount, order_id: orderId, subscription_id: subscriptionId },
      headers: getAuthHeader()
    }),
  verifyPayment: (data) => axios.post(`${API_URL}/payments/verify`, data, { headers: getAuthHeader() }),

  // Admin - Products
  adminCreateProduct: (data) => axios.post(`${API_URL}/admin/products`, data, { headers: getAuthHeader() }),
  adminUpdateProduct: (id, data) => axios.put(`${API_URL}/admin/products/${id}`, data, { headers: getAuthHeader() }),
  adminDeleteProduct: (id) => axios.delete(`${API_URL}/admin/products/${id}`, { headers: getAuthHeader() }),
  adminUpdateStock: (id, quantity) => axios.patch(`${API_URL}/admin/products/${id}/stock`, { quantity }, { headers: getAuthHeader() }),

  // Admin - Orders
  adminGetOrders: () => axios.get(`${API_URL}/admin/orders`, { headers: getAuthHeader() }),
  adminUpdateOrderStatus: (id, status) => axios.patch(`${API_URL}/admin/orders/${id}/status`, null, {
    params: { status },
    headers: getAuthHeader()
  }),
  adminDeleteOrder: (id) => axios.delete(`${API_URL}/admin/orders/${id}`, { headers: getAuthHeader() }),

  // Admin - Subscriptions
  adminGetSubscriptions: () => axios.get(`${API_URL}/admin/subscriptions`, { headers: getAuthHeader() }),
  adminUpdateSubscriptionStatus: (id, status) => axios.patch(`${API_URL}/admin/subscriptions/${id}/status`, null, {
    params: { status },
    headers: getAuthHeader()
  }),
  adminDeleteSubscription: (id) => axios.delete(`${API_URL}/admin/subscriptions/${id}`, { headers: getAuthHeader() }),

  // Admin - Users
  adminGetUsers: () => axios.get(`${API_URL}/admin/users`, { headers: getAuthHeader() }),
  adminBlockUser: (id) => axios.patch(`${API_URL}/admin/users/${id}/block`, {}, { headers: getAuthHeader() }),
  adminUnblockUser: (id) => axios.patch(`${API_URL}/admin/users/${id}/unblock`, {}, { headers: getAuthHeader() }),
  adminDeleteUser: (id) => axios.delete(`${API_URL}/admin/users/${id}`, { headers: getAuthHeader() }),

  // Admin - Dashboard
  adminGetDashboard: () => axios.get(`${API_URL}/admin/dashboard`, { headers: getAuthHeader() }),

  // Categories
  getCategories: (activeOnly = true) => {
    return axios.get(`${API_URL}/categories?active_only=${activeOnly}`);
  },
  adminCreateCategory: (data) => axios.post(`${API_URL}/admin/categories`, data, { headers: getAuthHeader() }),
  adminUpdateCategory: (id, data) => axios.put(`${API_URL}/admin/categories/${id}`, data, { headers: getAuthHeader() }),
  adminDeleteCategory: (id) => axios.delete(`${API_URL}/admin/categories/${id}`, { headers: getAuthHeader() }),
  adminToggleCategoryStatus: (id) => axios.patch(`${API_URL}/admin/categories/${id}/status`, {}, { headers: getAuthHeader() }),
};
