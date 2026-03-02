import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link, Outlet, useLocation } from 'react-router-dom';
import { Users, Package, ShoppingBag, TrendingUp, AlertTriangle, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../utils/api';
import { Button } from '../../components/ui/button';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [stats, setStats] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      const response = await api.adminGetDashboard();
      setStats(response.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  }, []);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    if (location.pathname === '/admin' || location.pathname === '/admin/') {
      loadDashboard();
    }
  }, [user, location, navigate, loadDashboard]);

  const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: TrendingUp },
    { path: '/admin/products', label: 'Products', icon: Package },
    { path: '/admin/orders', label: 'Orders', icon: ShoppingBag },
    { path: '/admin/users', label: 'Users', icon: Users },
  ];

  return (
    <div data-testid="admin-layout" className="min-h-screen bg-slate-50">
      {/* Admin Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <img 
                src="https://customer-assets.emergentagent.com/job_474bf908-4135-4ab4-9e86-a5442f8323d7/artifacts/svtrhkqa_meanjoy%20original%20logo%20White.png" 
                alt="Meanjoy" 
                className="h-14"
                style={{ background: 'transparent', border: 'none', boxShadow: 'none' }}
              />
              <span className="text-xl font-nunito font-bold text-slate-800">Admin Panel</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-600">Hello, {user?.name}</span>
              <Button
                data-testid="admin-logout"
                onClick={logout}
                variant="outline"
                size="sm"
                className="rounded-full"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-73px)] p-6">
          <nav className="space-y-2">
            {menuItems.map(item => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                    isActive
                      ? 'bg-meanjoy-blue text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {location.pathname === '/admin' || location.pathname === '/admin/' ? (
            <div data-testid="admin-dashboard">
              <h1 className="font-nunito font-bold text-3xl text-slate-800 mb-8">
                Dashboard Overview
              </h1>

              {stats && (
                <>
                  {/* Stats Grid */}
                  <div className="grid md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-2xl p-6 border border-slate-200">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-blue-100 p-3 rounded-xl">
                          <Users className="h-6 w-6 text-meanjoy-blue" />
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-1">Total Users</p>
                      <p className="font-nunito font-bold text-3xl text-slate-800">
                        {stats.total_users}
                      </p>
                    </div>

                    <div className="bg-white rounded-2xl p-6 border border-slate-200">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-green-100 p-3 rounded-xl">
                          <ShoppingBag className="h-6 w-6 text-green-600" />
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-1">Total Orders</p>
                      <p className="font-nunito font-bold text-3xl text-slate-800">
                        {stats.total_orders}
                      </p>
                    </div>

                    <div className="bg-white rounded-2xl p-6 border border-slate-200">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-yellow-100 p-3 rounded-xl">
                          <Package className="h-6 w-6 text-meanjoy-yellow" />
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-1">Active Subscriptions</p>
                      <p className="font-nunito font-bold text-3xl text-slate-800">
                        {stats.active_subscriptions}
                      </p>
                    </div>

                    <div className="bg-white rounded-2xl p-6 border border-slate-200">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-purple-100 p-3 rounded-xl">
                          <TrendingUp className="h-6 w-6 text-purple-600" />
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-1">Total Revenue</p>
                      <p className="font-nunito font-bold text-3xl text-slate-800">
                        ₹{stats.total_revenue.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Low Stock Alert */}
                  {stats.low_stock_products.length > 0 && (
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="h-6 w-6 text-red-600 mt-1" />
                        <div className="flex-1">
                          <h3 className="font-nunito font-bold text-lg text-red-800 mb-2">
                            Low Stock Alert
                          </h3>
                          <div className="space-y-2">
                            {stats.low_stock_products.map(product => (
                              <div key={product.id} className="flex justify-between items-center">
                                <span className="text-slate-700">{product.name}</span>
                                <span className="font-semibold text-red-600">
                                  {product.stock} units remaining
                                </span>
                              </div>
                            ))}
                          </div>
                          <Link to="/admin/products">
                            <Button
                              data-testid="manage-inventory"
                              className="mt-4 rounded-full bg-red-600 hover:bg-red-700"
                              size="sm"
                            >
                              Manage Inventory
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}