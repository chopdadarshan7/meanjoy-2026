import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL || '/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const extendedApi = {
  // Reviews
  createReview: (data) => axios.post(`${API_URL}/reviews`, data, { headers: getAuthHeader() }),
  getProductReviews: (productId) => axios.get(`${API_URL}/products/${productId}/reviews`),
  getProductRating: (productId) => axios.get(`${API_URL}/products/${productId}/rating`),

  // Wishlist
  addToWishlist: (productId) => axios.post(`${API_URL}/wishlist/${productId}`, {}, { headers: getAuthHeader() }),
  getWishlist: () => axios.get(`${API_URL}/wishlist`, { headers: getAuthHeader() }),
  removeFromWishlist: (productId) => axios.delete(`${API_URL}/wishlist/${productId}`, { headers: getAuthHeader() }),

  // Addresses
  createAddress: (data) => axios.post(`${API_URL}/addresses`, data, { headers: getAuthHeader() }),
  getAddresses: () => axios.get(`${API_URL}/addresses`, { headers: getAuthHeader() }),
  updateAddress: (id, data) => axios.put(`${API_URL}/addresses/${id}`, data, { headers: getAuthHeader() }),
  deleteAddress: (id) => axios.delete(`${API_URL}/addresses/${id}`, { headers: getAuthHeader() }),

  // Coupons
  applyCoupon: (data) => axios.post(`${API_URL}/coupons/apply`, data, { headers: getAuthHeader() }),
  adminCreateCoupon: (data) => axios.post(`${API_URL}/admin/coupons`, data, { headers: getAuthHeader() }),
  adminGetCoupons: () => axios.get(`${API_URL}/admin/coupons`, { headers: getAuthHeader() }),

  // Search
  searchProducts: (query) => axios.get(`${API_URL}/products/search/${query}`),

  // Referral
  getReferralCode: () => axios.get(`${API_URL}/referral/code`, { headers: getAuthHeader() }),
  applyReferral: (code) => axios.post(`${API_URL}/referral/apply?referral_code=${code}`, {}, { headers: getAuthHeader() }),

  // Notifications
  getNotifications: () => axios.get(`${API_URL}/notifications`, { headers: getAuthHeader() }),
  markNotificationRead: (id) => axios.patch(`${API_URL}/notifications/${id}/read`, {}, { headers: getAuthHeader() }),

  // Order Tracking
  getOrderTracking: (orderId) => axios.get(`${API_URL}/orders/${orderId}/tracking`, { headers: getAuthHeader() }),

  // Analytics
  getAnalytics: () => axios.get(`${API_URL}/admin/analytics`, { headers: getAuthHeader() }),

  // Invoice
  getInvoiceUrl: (orderId) => `${API_URL}/orders/${orderId}/invoice?token=${localStorage.getItem('token')}`,
};