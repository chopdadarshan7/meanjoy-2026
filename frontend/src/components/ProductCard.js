import React from 'react';
import { ShoppingCart, Package } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { Button } from './ui/button';
import { toast } from 'sonner';

export const ProductCard = ({ product, onSubscribe }) => {
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      toast.error('Out of stock');
      return;
    }
    addToCart(product);
    toast.success(`${product.name} added to cart`);
  };

  return (
    <div data-testid={`product-card-${product.id}`} className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all border border-slate-100 overflow-hidden group">
      <div className="aspect-square overflow-hidden">
        <img
          src={product.image_url || 'https://images.unsplash.com/photo-1523473827533-2a64d0d36748'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <div className="p-6">
        <h3 className="font-nunito font-bold text-xl text-slate-800 mb-2">{product.name}</h3>
        <p className="text-slate-600 text-sm mb-4 line-clamp-2">{product.description}</p>
        
        <div className="flex items-center justify-between mb-4">
          <span className="text-2xl font-nunito font-bold text-meanjoy-blue">
            ₹{product.price}
          </span>
          <span className={`text-sm px-3 py-1 rounded-full ${
            product.stock > 10 ? 'bg-green-100 text-green-700' : 
            product.stock > 0 ? 'bg-yellow-100 text-yellow-700' : 
            'bg-red-100 text-red-700'
          }`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </span>
        </div>

        <div className="flex gap-2">
          <Button
            data-testid={`add-to-cart-${product.id}`}
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="flex-1 rounded-full bg-meanjoy-blue hover:bg-[#3B65A5] text-white shadow-md"
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            Add to Cart
          </Button>
          {product.category === 'milk' && (
            <Button
              data-testid={`subscribe-${product.id}`}
              onClick={() => onSubscribe(product)}
              className="flex-1 rounded-full bg-meanjoy-yellow hover:bg-[#E0A800] text-slate-900 shadow-md"
            >
              <Package className="h-4 w-4 mr-2" />
              Subscribe
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};