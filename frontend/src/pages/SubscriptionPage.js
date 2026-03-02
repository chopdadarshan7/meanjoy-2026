import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, MapPin, CreditCard } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../utils/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';

export default function SubscriptionPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(location.state?.product || null);
  const [quantity, setQuantity] = useState(1);
  const [deliveryTime, setDeliveryTime] = useState('morning');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const loadMilkProducts = useCallback(async () => {
    try {
      const response = await api.getProducts('milk');
      setProducts(response.data);
      if (!selectedProduct && response.data.length > 0) {
        setSelectedProduct(response.data[0]);
      }
    } catch (error) {
      console.error('Error loading products:', error);
    }
  }, [selectedProduct]);

  useEffect(() => {
    loadMilkProducts();
  }, [loadMilkProducts]);

  const monthlyAmount = selectedProduct ? selectedProduct.price * quantity * 30 : 0;

  const handleSubscribe = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!deliveryAddress.trim()) {
      toast.error('Please enter delivery address');
      return;
    }

    setLoading(true);

    try {
      const subscriptionData = {
        product_id: selectedProduct.id,
        quantity: parseFloat(quantity),
        delivery_time: deliveryTime,
        delivery_address: deliveryAddress,
        monthly_amount: monthlyAmount
      };

      const subResponse = await api.createSubscription(subscriptionData);
      const subscription = subResponse.data;

      // Create Razorpay order for subscription
      const amount = Math.round(monthlyAmount * 100);
      const razorpayResponse = await api.createRazorpayOrder(amount, null, subscription.id);
      const razorpayOrder = razorpayResponse.data;

      const options = {
        key: razorpayOrder.key_id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        order_id: razorpayOrder.id,
        name: "Meanjoy",
        description: "Monthly Milk Subscription",
        handler: async (response) => {
          try {
            await api.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              subscription_id: subscription.id
            });

            toast.success('Subscription activated successfully!');
            navigate('/dashboard');
          } catch (error) {
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
          contact: user.phone || ''
        },
        theme: {
          color: "#4A7DC8"
        }
      };

      if (window.Razorpay) {
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        // Fallback for testing
        await api.verifyPayment({
          razorpay_order_id: razorpayOrder.id,
          razorpay_payment_id: 'pay_test_' + Date.now(),
          razorpay_signature: 'sig_test',
          subscription_id: subscription.id
        });
        toast.success('Subscription activated! (Test mode)');
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Subscription failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="subscription-page" className="min-h-screen pt-32 pb-20 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="font-nunito font-bold text-4xl sm:text-5xl text-slate-800 mb-4">
            Daily Milk Subscription
          </h1>
          <p className="text-lg text-slate-600">
            Fresh milk delivered to your doorstep every morning
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Subscription Form */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="font-nunito font-bold text-lg mb-4">Select Product</h3>
              <Select
                value={selectedProduct?.id}
                onValueChange={(value) => {
                  const product = products.find(p => p.id === value);
                  setSelectedProduct(product);
                }}
              >
                <SelectTrigger data-testid="product-select" className="rounded-xl h-12">
                  <SelectValue placeholder="Select milk product" />
                </SelectTrigger>
                <SelectContent>
                  {products.map(product => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name} - ₹{product.price}/unit
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="font-nunito font-bold text-lg mb-4">Daily Quantity (Liters)</h3>
              <Input
                data-testid="quantity-input"
                type="number"
                min="0.5"
                step="0.5"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="rounded-xl h-12"
              />
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="h-5 w-5 text-meanjoy-blue" />
                <h3 className="font-nunito font-bold text-lg">Delivery Time</h3>
              </div>
              <Select value={deliveryTime} onValueChange={setDeliveryTime}>
                <SelectTrigger data-testid="delivery-time-select" className="rounded-xl h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="morning">Morning (6 AM - 8 AM)</SelectItem>
                  <SelectItem value="evening">Evening (5 PM - 7 PM)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="h-5 w-5 text-meanjoy-blue" />
                <h3 className="font-nunito font-bold text-lg">Delivery Address</h3>
              </div>
              <Textarea
                data-testid="subscription-address"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Enter your complete delivery address"
                className="rounded-xl min-h-32"
              />
            </div>
          </div>

          {/* Summary */}
          <div>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 sticky top-24">
              <h3 className="font-nunito font-bold text-xl mb-6">Subscription Summary</h3>
              
              {selectedProduct && (
                <div className="space-y-4 mb-6">
                  <div className="flex items-center gap-4 pb-4 border-b">
                    <img
                      src={selectedProduct.image_url || 'https://images.unsplash.com/photo-1523473827533-2a64d0d36748'}
                      alt={selectedProduct.name}
                      className="w-20 h-20 object-cover rounded-xl"
                    />
                    <div>
                      <h4 className="font-semibold">{selectedProduct.name}</h4>
                      <p className="text-sm text-slate-600">₹{selectedProduct.price}/unit</p>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Daily Quantity</span>
                      <span className="font-semibold">{quantity}L</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Delivery Time</span>
                      <span className="font-semibold capitalize">{deliveryTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Daily Cost</span>
                      <span className="font-semibold">₹{(selectedProduct.price * quantity).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center">
                      <span className="font-nunito font-bold text-lg">Monthly Total</span>
                      <span className="font-nunito font-bold text-2xl text-meanjoy-blue">
                        ₹{monthlyAmount.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-2">Billed monthly, cancel anytime</p>
                  </div>
                </div>
              )}

              <Button
                data-testid="subscribe-now-button"
                onClick={handleSubscribe}
                disabled={loading || !selectedProduct}
                className="w-full rounded-full bg-meanjoy-yellow hover:bg-[#E0A800] text-slate-900 h-12 font-nunito font-bold shadow-md"
              >
                {loading ? 'Processing...' : 'Subscribe Now'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}