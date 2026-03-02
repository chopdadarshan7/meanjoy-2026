import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Package, TrendingUp, Shield, Truck, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../utils/api';
import { ProductCard } from '../components/ProductCard';
import { Button } from '../components/ui/button';

const heroSlides = [
  {
    title: "Pure Dairy Excellence",
    subtitle: "Fresh milk delivered to your doorstep every morning",
    cta: "Explore Products",
    link: "/products",
    bg: "linear-gradient(135deg, #4A7DC8 0%, #3B65A5 100%)"
  },
  {
    title: "Daily Milk Subscription",
    subtitle: "Never run out of fresh milk. Subscribe today and save!",
    cta: "Subscribe Now",
    link: "/subscription",
    bg: "linear-gradient(135deg, #FFC107 0%, #E0A800 100%)"
  },
  {
    title: "Premium Dairy Range",
    subtitle: "From fresh paneer to creamy butter - pure goodness in every bite",
    cta: "View All Products",
    link: "/products",
    bg: "linear-gradient(135deg, #34A853 0%, #2D8C47 100%)"
  }
];

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();

  const loadProducts = useCallback(async () => {
    try {
      const response = await api.getProducts();
      setFeaturedProducts(response.data.slice(0, 8));
    } catch (error) {
      console.error('Error loading products:', error);
    }
  }, []);

  useEffect(() => {
    loadProducts();
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [loadProducts]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);

  return (
    <div data-testid="home-page" className="min-h-screen bg-white">
      
      {/* Hero Carousel */}
      <section className="relative h-[600px] overflow-hidden">
        {heroSlides.map((slide, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: currentSlide === index ? 1 : 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 flex items-center justify-center"
            style={{ background: slide.bg, pointerEvents: currentSlide === index ? 'auto' : 'none' }}
          >
            <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center">
              <motion.h1
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: currentSlide === index ? 0 : 30, opacity: currentSlide === index ? 1 : 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="font-nunito font-bold text-5xl sm:text-6xl lg:text-7xl text-white mb-6"
              >
                {slide.title}
              </motion.h1>
              <motion.p
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: currentSlide === index ? 0 : 30, opacity: currentSlide === index ? 1 : 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="text-xl sm:text-2xl text-white/90 mb-8 max-w-2xl mx-auto"
              >
                {slide.subtitle}
              </motion.p>
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: currentSlide === index ? 0 : 30, opacity: currentSlide === index ? 1 : 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
              >
                <Link to={slide.link}>
                  <Button 
                    size="lg"
                    className="rounded-full bg-white text-meanjoy-blue hover:bg-slate-100 px-8 py-6 text-lg font-nunito font-bold shadow-xl"
                  >
                    {slide.cta} <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </motion.div>
            </div>
          </motion.div>
        ))}

        {/* Carousel Controls */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/30 hover:bg-white/50 backdrop-blur-sm flex items-center justify-center transition-all"
        >
          <ChevronLeft className="h-6 w-6 text-white" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/30 hover:bg-white/50 backdrop-blur-sm flex items-center justify-center transition-all"
        >
          <ChevronRight className="h-6 w-6 text-white" />
        </button>

        {/* Carousel Indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`h-2 rounded-full transition-all ${
                currentSlide === index ? 'w-8 bg-white' : 'w-2 bg-white/50'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Why Choose Meanjoy */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-nunito font-bold text-4xl lg:text-5xl text-slate-900 mb-4">
              Why Choose Meanjoy?
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Experience the real taste of happiness with our premium dairy products
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { 
                icon: Package, 
                title: 'Daily Fresh Delivery', 
                desc: 'Fresh milk at your doorstep every morning',
                color: 'bg-blue-100 text-meanjoy-blue'
              },
              { 
                icon: Shield, 
                title: '100% Pure & Natural', 
                desc: 'No preservatives, just pure dairy goodness',
                color: 'bg-green-100 text-green-600'
              },
              { 
                icon: TrendingUp, 
                title: 'Flexible Subscriptions', 
                desc: 'Pause, modify or cancel anytime',
                color: 'bg-yellow-100 text-yellow-600'
              },
              { 
                icon: Truck, 
                title: 'Wide Delivery Network', 
                desc: 'Serving customers across Khambhalia and surrounding areas',
                color: 'bg-purple-100 text-purple-600'
              },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                className="bg-white rounded-3xl p-8 shadow-sm hover:shadow-md transition-shadow border border-slate-100"
              >
                <div className={`${feature.color} w-16 h-16 rounded-2xl flex items-center justify-center mb-6`}>
                  <feature.icon className="h-8 w-8" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-3 text-slate-900">{feature.title}</h3>
                <p className="text-slate-600">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>



      {/* Subscription CTA Banner */}
      <section className="py-20 px-4 bg-gradient-to-r from-meanjoy-blue to-[#3B65A5]">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-nunito font-bold text-4xl lg:text-5xl text-white mb-6">
              Subscribe & Save More!
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Get fresh milk delivered daily. Flexible plans, pause anytime, and enjoy exclusive subscriber benefits.
            </p>
            <Link to="/subscription">
              <Button 
                size="lg"
                className="rounded-full bg-meanjoy-yellow hover:bg-[#E0A800] text-slate-900 px-10 py-6 text-lg font-nunito font-bold shadow-xl"
              >
                Start Your Subscription <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="font-nunito font-bold text-4xl lg:text-5xl text-slate-900 mb-6">
                Know Us Better
              </h2>
              <p className="text-lg text-slate-600 mb-6 leading-relaxed">
                Established with a vision to bring pure, fresh dairy products to every household, 
                Meanjoy has become a trusted name in the dairy industry. We pride ourselves on 
                maintaining the highest quality standards and ensuring that every product reaches 
                you fresh and nutritious.
              </p>
              <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                From farm to table, we maintain complete control over our supply chain to ensure 
                you get the real taste of happiness in every sip and every bite.
              </p>
              <Link to="/about">
                <Button 
                  className="rounded-full bg-meanjoy-blue hover:bg-[#3B65A5] text-white px-8 py-6 font-nunito font-bold"
                >
                  Learn More About Us <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <img
                src="https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=800"
                alt="Fresh Dairy Products"
                className="rounded-3xl shadow-2xl"
              />
              <div className="absolute -bottom-6 -left-6 bg-meanjoy-yellow rounded-2xl p-6 shadow-xl">
                <div className="flex items-center space-x-3">
                  <Star className="h-8 w-8 text-slate-900 fill-slate-900" />
                  <div>
                    <p className="font-nunito font-bold text-2xl text-slate-900">4.8/5</p>
                    <p className="text-sm text-slate-700">Customer Rating</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-12 px-4 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '10K+', label: 'Happy Customers' },
              { value: '50+', label: 'Products' },
              { value: '100%', label: 'Pure & Natural' },
              { value: '24/7', label: 'Customer Support' },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
              >
                <p className="font-nunito font-bold text-4xl text-meanjoy-blue mb-2">{stat.value}</p>
                <p className="text-slate-600 font-medium">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}