import React, { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { api } from '../../utils/api';
import { Button } from '../../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function AdminSubscriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const loadSubscriptions = async () => {
    try {
      const response = await api.adminGetSubscriptions();
      setSubscriptions(response.data);
    } catch (error) {
      console.error('Error loading subscriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (subscriptionId, newStatus) => {
    try {
      await api.adminUpdateSubscriptionStatus(subscriptionId, newStatus);
      toast.success('Subscription status updated');
      loadSubscriptions();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleDeleteSubscription = async (subscriptionId) => {
    if (!window.confirm('Are you sure you want to delete this subscription?')) return;
    
    try {
      await api.adminDeleteSubscription(subscriptionId);
      toast.success('Subscription deleted');
      loadSubscriptions();
    } catch (error) {
      toast.error('Failed to delete subscription');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700';
      case 'paused': return 'bg-yellow-100 text-yellow-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div data-testid="admin-subscriptions">
      <h2 className="font-nunito font-bold text-2xl text-slate-800 mb-6">Subscriptions Management</h2>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-slate-600">Loading subscriptions...</p>
        </div>
      ) : subscriptions.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <p className="text-slate-600">No subscriptions yet</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {subscriptions.map(sub => (
            <div key={sub.id} data-testid={`subscription-${sub.id}`} className="bg-white rounded-2xl p-6 border border-slate-200">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-nunito font-bold text-lg text-slate-800">{sub.product_name}</h3>
                  <p className="text-sm text-slate-600">Customer: {sub.user_email}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(sub.status)}`}>
                  {sub.status}
                </span>
              </div>

              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-slate-600">Daily Quantity</span>
                  <span className="font-semibold">{sub.quantity}L</span>
                </div>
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
                <div className="flex justify-between">
                  <span className="text-slate-600">Next Billing</span>
                  <span className="font-semibold">{format(new Date(sub.next_billing_date), 'PPP p')}</span>
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="text-xs text-slate-600 mb-1">Delivery Address:</p>
                <p className="text-sm text-slate-700 mb-3">{sub.delivery_address}</p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">Update Status:</span>
                    <Select value={sub.status} onValueChange={(value) => handleStatusChange(sub.id, value)}>
                      <SelectTrigger className="w-36 rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="paused">Paused</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteSubscription(sub.id)}
                    className="rounded-xl"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
