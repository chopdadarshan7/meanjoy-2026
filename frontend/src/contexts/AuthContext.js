import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const API = process.env.REACT_APP_BACKEND_URL || '/api';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data);
    } catch (error) {
      logout();
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token, fetchUser]);

  const login = async (loginData, password) => {
    const response = await axios.post(`${API}/auth/login`, { ...loginData, password });
    const { token: newToken, user: userData } = response.data;
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  // Helper to extract error message from API response
  const extractErrorMessage = (error) => {
    const data = error.response?.data;
    if (!data) return error.message || 'An error occurred';
    
    // Handle FastAPI validation errors
    if (data.detail) {
      if (Array.isArray(data.detail)) {
        // Validation error array - extract first error message
        const firstError = data.detail[0];
        if (firstError?.msg) return firstError.msg;
        if (firstError?.message) return firstError.message;
        return JSON.stringify(firstError);
      }
      // Single detail string
      if (typeof data.detail === 'string') return data.detail;
      // Object detail
      return data.detail.message || data.detail.error || JSON.stringify(data.detail);
    }
    
    // Handle other error formats
    if (typeof data === 'string') return data;
    if (data.message) return data.message;
    if (data.error) return data.error;
    
    return 'An error occurred';
  };

  const signup = async (name, email, password, phone) => {
    const response = await axios.post(`${API}/auth/signup`, { name, email, password, phone });
    const { token: newToken, user: userData } = response.data;
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};