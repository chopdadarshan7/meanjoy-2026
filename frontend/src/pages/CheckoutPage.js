import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, CreditCard } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../utils/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [loading, setLoading] = useState(false);

  if (!user) {
    navigate('/login');
    return null;
  }

  if (cartItems.length === 0) {
    navigate('/cart');
    return null;
  }

  const handlePayment = async () => {
    if (!deliveryAddress.trim()) {
      toast.error('Please enter delivery address');
      return;
    }

    setLoading(true);

    try {
      // Create order
      const orderData = {
        items: cartItems.map(item => ({
          product_id: item.id,
          product_name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
        total_amount: cartTotal,
        delivery_address: deliveryAddress
      };

      const orderResponse = await api.createOrder(orderData);
      const order = orderResponse.data;

      // Create Razorpay order
      const amount = Math.round(cartTotal * 100); // Convert to paise
      const razorpayResponse = await api.createRazorpayOrder(amount, order.id);
      const razorpayOrder = razorpayResponse.data;

      // Razorpay payment
      const options = {
        key: razorpayOrder.key_id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        order_id: razorpayOrder.id,
        name: "Meanjoy",
        description: "Dairy Products Order",
        handler: async (response) => {
          try {
            // Verify payment
            await api.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              order_id: order.id
            });

            toast.success('Order placed successfully!');
            clearCart();
            navigate('/orders');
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
        // Fallback for testing without Razorpay script
        await api.verifyPayment({
          razorpay_order_id: razorpayOrder.id,
          razorpay_payment_id: 'pay_test_' + Date.now(),
          razorpay_signature: 'sig_test',
          order_id: order.id
        });
        toast.success('Order placed successfully! (Test mode)');
        clearCart();
        navigate('/orders');
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Order failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="checkout-page" className="min-h-screen pt-32 pb-20 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="font-nunito font-bold text-4xl text-slate-800 mb-8">
          Checkout
        </h1>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Delivery Details */}
          <div>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mb-6">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="h-5 w-5 text-meanjoy-blue" />
                <h3 className="font-nunito font-bold text-lg">Delivery Address</h3>
              </div>
              <Textarea
                data-testid="delivery-address"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Enter your complete delivery address"
                className="rounded-xl min-h-32"
              />
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center gap-2 mb-4">
                <CreditCard className="h-5 w-5 text-meanjoy-blue" />
                <h3 className="font-nunito font-bold text-lg">Payment Method</h3>
              </div>
              <p className="text-slate-600 text-sm">
                Secure payment via Razorpay (UPI, Cards, Net Banking)
              </p>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="font-nunito font-bold text-lg mb-4">Order Summary</h3>
              
              <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
                {cartItems.map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-slate-600">
                      {item.name} x {item.quantity}
                    </span>
                    <span className="font-semibold">₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2 mb-6">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>₹{cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery</span>
                  <span className="text-green-600">FREE</span>
                </div>
                <div className="flex justify-between font-nunito font-bold text-xl pt-2">
                  <span>Total</span>
                  <span className="text-meanjoy-blue">₹{cartTotal.toFixed(2)}</span>
                </div>
              </div>

              <Button
                data-testid="place-order-button"
                onClick={handlePayment}
                disabled={loading}
                className="w-full rounded-full bg-meanjoy-yellow hover:bg-[#E0A800] text-slate-900 h-12 font-nunito font-bold shadow-md"
              >
                {loading ? 'Processing...' : 'Place Order'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}