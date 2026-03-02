import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { Button } from '../components/ui/button';

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  if (cartItems.length === 0) {
    return (
      <div data-testid="cart-page" className="min-h-screen pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <ShoppingBag className="h-24 w-24 text-slate-300 mx-auto mb-6" />
            <h2 className="font-nunito font-bold text-3xl text-slate-800 mb-4">
              Your cart is empty
            </h2>
            <p className="text-slate-600 mb-8">Add some delicious dairy products to get started!</p>
            <Button
              data-testid="continue-shopping"
              onClick={() => navigate('/products')}
              className="rounded-full bg-meanjoy-blue hover:bg-[#3B65A5] text-white px-8 py-6 font-nunito font-bold"
            >
              Continue Shopping
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div data-testid="cart-page" className="min-h-screen pt-32 pb-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-nunito font-bold text-4xl text-slate-800">
            Shopping Cart
          </h1>
          <Button
            data-testid="clear-cart"
            onClick={clearCart}
            variant="outline"
            className="rounded-full"
          >
            Clear Cart
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <motion.div
                key={item.id}
                data-testid={`cart-item-${item.id}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
              >
                <div className="flex gap-4">
                  <img
                    src={item.image_url || 'https://images.unsplash.com/photo-1523473827533-2a64d0d36748'}
                    alt={item.name}
                    className="w-24 h-24 object-cover rounded-xl"
                  />
                  <div className="flex-1">
                    <h3 className="font-nunito font-bold text-lg text-slate-800 mb-1">
                      {item.name}
                    </h3>
                    <p className="text-slate-600 text-sm mb-3">{item.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Button
                          data-testid={`decrease-${item.id}`}
                          size="icon"
                          variant="outline"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="h-8 w-8 rounded-full"
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="font-semibold w-8 text-center">{item.quantity}</span>
                        <Button
                          data-testid={`increase-${item.id}`}
                          size="icon"
                          variant="outline"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="h-8 w-8 rounded-full"
                          disabled={item.quantity >= item.stock}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-nunito font-bold text-xl text-meanjoy-blue">
                          ₹{(item.price * item.quantity).toFixed(2)}
                        </span>
                        <Button
                          data-testid={`remove-${item.id}`}
                          size="icon"
                          variant="ghost"
                          onClick={() => removeFromCart(item.id)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 sticky top-24">
              <h3 className="font-nunito font-bold text-xl text-slate-800 mb-6">
                Order Summary
              </h3>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>₹{cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery</span>
                  <span className="text-green-600">FREE</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="font-nunito font-bold text-lg">Total</span>
                    <span className="font-nunito font-bold text-2xl text-meanjoy-blue">
                      ₹{cartTotal.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
              <Button
                data-testid="proceed-to-checkout"
                onClick={() => navigate('/checkout')}
                className="w-full rounded-full bg-meanjoy-yellow hover:bg-[#E0A800] text-slate-900 h-12 font-nunito font-bold shadow-md"
              >
                Proceed to Checkout
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}