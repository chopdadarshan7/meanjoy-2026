import React from 'react';
import { motion } from 'framer-motion';
import { Award, Users, TrendingUp, Heart, Shield, Target, Clock, MapPin } from 'lucide-react';

export default function AboutPage() {
  const stats = [
    { value: '1944', label: 'Established' },
    { value: '10K+', label: 'Happy Customers' },
    { value: '50+', label: 'Products' },
    { value: '100%', label: 'Pure & Natural' },
  ];

  const values = [
    {
      icon: Shield,
      title: 'Quality First',
      desc: 'We never compromise on quality. Every product goes through rigorous quality checks before reaching you.',
      color: 'bg-blue-100 text-meanjoy-blue'
    },
    {
      icon: Heart,
      title: 'Customer Love',
      desc: 'Our customers are at the heart of everything we do. Your satisfaction is our success.',
      color: 'bg-red-100 text-red-600'
    },
    {
      icon: Target,
      title: 'Innovation',
      desc: 'We continuously innovate to bring you the best dairy products and services.',
      color: 'bg-purple-100 text-purple-600'
    },
    {
      icon: Users,
      title: 'Community',
      desc: 'We believe in giving back to the community and supporting local dairy farmers.',
      color: 'bg-green-100 text-green-600'
    },
  ];

  const milestones = [
    { year: '1944', title: 'Foundation', desc: 'Meanjoy was established with a vision to deliver pure dairy products' },
    { year: '1980', title: 'Expansion', desc: 'Expanded operations across Khambhalia and surrounding areas' },
    { year: '2000', title: 'Modernization', desc: 'Upgraded to state-of-the-art dairy processing facilities' },
    { year: '2015', title: 'Digital Transformation', desc: 'Launched online ordering and subscription services' },
    { year: '2024', title: 'Market Leader', desc: 'Became one of the most trusted dairy brands in the region' },
  ];

  return (
    <div data-testid="about-page" className="min-h-screen bg-white">
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 bg-gradient-to-br from-meanjoy-blue to-[#3B65A5]">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="font-nunito font-bold text-5xl lg:text-7xl text-white mb-6">
              About Meanjoy
            </h1>
            <p className="text-xl lg:text-2xl text-white/90 max-w-3xl mx-auto leading-relaxed">
              Delivering the real taste of happiness since 1944. Pure dairy products made with love and care.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                className="text-center"
              >
                <p className="font-nunito font-bold text-5xl text-meanjoy-blue mb-2">{stat.value}</p>
                <p className="text-slate-600 font-medium text-lg">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="font-nunito font-bold text-4xl lg:text-5xl text-slate-900 mb-6">
                Our Story
              </h2>
              <div className="space-y-4 text-lg text-slate-600 leading-relaxed">
                <p>
                  Meanjoy began in 1944 with a simple mission: to provide pure, fresh dairy products 
                  to every household. What started as a small dairy farm has grown into one of the most 
                  trusted names in the dairy industry.
                </p>
                <p>
                  Over the decades, we've maintained our commitment to quality while embracing modern 
                  technology and sustainable practices. From farm to table, we ensure that every product 
                  meets our stringent quality standards.
                </p>
                <p>
                Today, we serve thousands of families across Khambhalia and surrounding areas, delivering fresh milk, curd, paneer,
                  butter, and more. Our daily subscription service has made life easier for busy families 
                  who trust us to never let them run out of fresh dairy products.
                </p>
                <p>
                  We're not just a dairy brand; we're a part of your family's daily routine, your morning 
                  tea, your children's breakfast, and your celebration desserts. That's the real taste of happiness.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <img
                src="https://images.unsplash.com/photo-1563636619-e9143da7973b?w=800"
                alt="Meanjoy Dairy Farm"
                className="rounded-3xl shadow-2xl"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-nunito font-bold text-4xl lg:text-5xl text-slate-900 mb-4">
              Our Values
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              The principles that guide everything we do
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                className="bg-white rounded-3xl p-8 shadow-lg border border-slate-100 hover:shadow-xl transition-shadow"
              >
                <div className={`${value.color} w-16 h-16 rounded-2xl flex items-center justify-center mb-6`}>
                  <value.icon className="h-8 w-8" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-3 text-slate-900">{value.title}</h3>
                <p className="text-slate-600 leading-relaxed">{value.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Journey Timeline */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-nunito font-bold text-4xl lg:text-5xl text-slate-900 mb-4">
              Our Journey
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Eight decades of excellence and innovation
            </p>
          </div>

          <div className="relative">
            {/* Timeline Line */}
            <div className="hidden md:block absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-meanjoy-blue/20"></div>

            <div className="space-y-12">
              {milestones.map((milestone, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: idx % 2 === 0 ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className={`flex items-center ${idx % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}
                >
                  <div className={`w-full md:w-5/12 ${idx % 2 === 0 ? 'md:text-right md:pr-12' : 'md:pl-12'}`}>
                    <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                      <span className="inline-block bg-meanjoy-blue text-white font-nunito font-bold text-sm px-4 py-1 rounded-full mb-3">
                        {milestone.year}
                      </span>
                      <h3 className="font-nunito font-bold text-2xl text-slate-900 mb-2">{milestone.title}</h3>
                      <p className="text-slate-600">{milestone.desc}</p>
                    </div>
                  </div>
                  
                  {/* Center Dot */}
                  <div className="hidden md:flex w-2/12 justify-center">
                    <div className="w-6 h-6 bg-meanjoy-blue rounded-full border-4 border-white shadow-lg"></div>
                  </div>

                  <div className="hidden md:block w-5/12"></div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-nunito font-bold text-4xl lg:text-5xl text-slate-900 mb-4">
              Why Choose Meanjoy?
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Clock,
                title: 'Fresh Daily',
                desc: 'Products delivered fresh every morning directly from our processing facility'
              },
              {
                icon: Shield,
                title: 'Quality Assured',
                desc: 'Rigorous quality checks at every step to ensure you get only the best'
              },
              {
                icon: MapPin,
                title: 'Wide Coverage',
                desc: 'Serving customers across Khambhalia with reliable delivery network'
              },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                className="text-center"
              >
                <div className="inline-flex items-center justify-center w-20 h-20 bg-meanjoy-blue/10 rounded-full mb-6">
                  <item.icon className="h-10 w-10 text-meanjoy-blue" />
                </div>
                <h3 className="font-nunito font-bold text-2xl mb-3 text-slate-900">{item.title}</h3>
                <p className="text-slate-600 text-lg">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-meanjoy-blue to-[#3B65A5]">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-nunito font-bold text-4xl lg:text-5xl text-white mb-6">
              Join the Meanjoy Family
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Experience the difference of pure, fresh dairy products delivered to your doorstep
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href="/products">
                <button className="rounded-full bg-white text-meanjoy-blue hover:bg-slate-100 px-8 py-4 text-lg font-nunito font-bold shadow-xl transition-all">
                  Shop Now
                </button>
              </a>
              <a href="/subscription">
                <button className="rounded-full bg-meanjoy-yellow hover:bg-[#E0A800] text-slate-900 px-8 py-4 text-lg font-nunito font-bold shadow-xl transition-all">
                  Start Subscription
                </button>
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
