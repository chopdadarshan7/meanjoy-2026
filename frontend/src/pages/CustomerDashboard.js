import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, Play, Pause, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../utils/api';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSubscriptions = useCallback(async () => {
    try {
      const response = await api.getUserSubscriptions();
      setSubscriptions(response.data);
    } catch (error) {
      console.error('Error loading subscriptions:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadSubscriptions();
  }, [user, navigate, loadSubscriptions]);

  const handlePause = async (id) => {
    try {
      await api.pauseSubscription(id);
      toast.success('Subscription paused');
      loadSubscriptions();
    } catch (error) {
      toast.error('Failed to pause subscription');
    }
  };

  const handleResume = async (id) => {
    try {
      await api.resumeSubscription(id);
      toast.success('Subscription resumed');
      loadSubscriptions();
    } catch (error) {
      toast.error('Failed to resume subscription');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this subscription?')) return;
    
    try {
      await api.cancelSubscription(id);
      toast.success('Subscription cancelled');
      loadSubscriptions();
    } catch (error) {
      toast.error('Failed to cancel subscription');
    }
  };

  return (
    <div data-testid="customer-dashboard" className="min-h-screen pt-32 pb-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="font-nunito font-bold text-4xl text-slate-800 mb-2">
            Welcome, {user?.name}!
          </h1>
          <p className="text-slate-600">Manage your subscriptions and orders</p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-4 mb-12">
          <Button
            data-testid="view-orders-btn"
            onClick={() => navigate('/orders')}
            className="h-24 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 justify-start px-6"
            variant="outline"
          >
            <Package className="h-8 w-8 mr-4 text-meanjoy-blue" />
            <div className="text-left">
              <div className="font-nunito font-bold text-lg">My Orders</div>
              <div className="text-sm text-slate-600">View order history</div>
            </div>
          </Button>

          <Button
            data-testid="browse-products-btn"
            onClick={() => navigate('/products')}
            className="h-24 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 justify-start px-6"
            variant="outline"
          >
            <Package className="h-8 w-8 mr-4 text-meanjoy-yellow" />
            <div className="text-left">
              <div className="font-nunito font-bold text-lg">Browse Products</div>
              <div className="text-sm text-slate-600">Shop dairy products</div>
            </div>
          </Button>

          <Button
            data-testid="new-subscription-btn"
            onClick={() => navigate('/subscription')}
            className="h-24 rounded-2xl bg-meanjoy-blue hover:bg-[#3B65A5] text-white justify-start px-6"
          >
            <Package className="h-8 w-8 mr-4" />
            <div className="text-left">
              <div className="font-nunito font-bold text-lg">New Subscription</div>
              <div className="text-sm opacity-90">Start daily delivery</div>
            </div>
          </Button>
        </div>

        {/* Active Subscriptions */}
        <div>
          <h2 className="font-nunito font-bold text-2xl text-slate-800 mb-6">
            My Subscriptions
          </h2>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-slate-600">Loading...</p>
            </div>
          ) : subscriptions.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
              <Package className="h-16 w-16 text-slate-300 mx-auto mb-4" />
              <h3 className="font-nunito font-bold text-xl text-slate-800 mb-2">
                No active subscriptions
              </h3>
              <p className="text-slate-600 mb-6">
                Start a daily milk delivery subscription today!
              </p>
              <Button
                data-testid="start-subscription"
                onClick={() => navigate('/subscription')}
                className="rounded-full bg-meanjoy-yellow hover:bg-[#E0A800] text-slate-900 font-nunito font-bold"
              >
                Start Subscription
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {subscriptions.map(sub => (
                <motion.div
                  key={sub.id}
                  data-testid={`subscription-${sub.id}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-nunito font-bold text-lg text-slate-800">
                        {sub.product_name}
                      </h3>
                      <p className="text-sm text-slate-600">{sub.quantity}L daily</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      sub.status === 'active' ? 'bg-green-100 text-green-700' :
                      sub.status === 'paused' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {sub.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm mb-6">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Delivery Time</span>
                      <span className="font-semibold capitalize">{sub.delivery_time}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Monthly Amount</span>
                      <span className="font-semibold">₹{sub.monthly_amount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Payment Status</span>
                      <span className={`font-semibold ${
                        sub.payment_status === 'paid' ? 'text-green-600' : 'text-yellow-600'
                      }`}>
                        {sub.payment_status}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {sub.status === 'active' && (
                      <Button
                        data-testid={`pause-${sub.id}`}
                        onClick={() => handlePause(sub.id)}
                        variant="outline"
                        size="sm"
                        className="flex-1 rounded-full"
                      >
                        <Pause className="h-4 w-4 mr-2" />
                        Pause
                      </Button>
                    )}
                    {sub.status === 'paused' && (
                      <Button
                        data-testid={`resume-${sub.id}`}
                        onClick={() => handleResume(sub.id)}
                        variant="outline"
                        size="sm"
                        className="flex-1 rounded-full"
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Resume
                      </Button>
                    )}
                    {sub.status !== 'cancelled' && (
                      <Button
                        data-testid={`cancel-${sub.id}`}
                        onClick={() => handleCancel(sub.id)}
                        variant="outline"
                        size="sm"
                        className="flex-1 rounded-full text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}