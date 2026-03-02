import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Filter } from 'lucide-react';
import { api } from '../utils/api';
import { ProductCard } from '../components/ProductCard';
import { Button } from '../components/ui/button';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const categories = [
    { value: 'all', label: 'All Products' },
    { value: 'milk', label: 'Milk' },
    { value: 'curd', label: 'Curd' },
    { value: 'paneer', label: 'Paneer' },
    { value: 'butter', label: 'Butter' },
    { value: 'cheese', label: 'Cheese' },
    { value: 'ice_cream', label: 'Ice Cream' },
    { value: 'flavored_milk', label: 'Flavored Milk' },
  ];

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (selectedCategory === 'all') {
      setFilteredProducts(products);
    } else {
      setFilteredProducts(products.filter(p => p.category === selectedCategory));
    }
  }, [selectedCategory, products]);

  const loadProducts = async () => {
    try {
      const response = await api.getProducts();
      setProducts(response.data);
      setFilteredProducts(response.data);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="products-page" className="min-h-screen pt-32 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="font-nunito font-bold text-4xl sm:text-5xl text-slate-800 mb-4">
            Our Products
          </h1>
          <p className="text-lg text-slate-600">
            Fresh dairy products for your daily needs
          </p>
        </motion.div>

        {/* Category Filter */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="h-5 w-5 text-slate-600" />
            <span className="font-semibold text-slate-700">Filter by Category</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <Button
                key={cat.value}
                data-testid={`category-${cat.value}`}
                onClick={() => setSelectedCategory(cat.value)}
                variant={selectedCategory === cat.value ? 'default' : 'outline'}
                className={`rounded-full ${
                  selectedCategory === cat.value
                    ? 'bg-meanjoy-blue hover:bg-[#3B65A5] text-white'
                    : ''
                }`}
              >
                {cat.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-20">
            <p className="text-slate-600">Loading products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-slate-600">No products found</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map(product => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <ProductCard
                  product={product}
                  onSubscribe={(prod) => navigate('/subscription', { state: { product: prod } })}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}