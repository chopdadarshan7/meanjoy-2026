import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Simulate form submission
    setTimeout(() => {
      toast.success('Thank you for contacting us! We will get back to you soon.');
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
      setLoading(false);
    }, 1500);
  };

  const contactInfo = [
    {
      icon: MapPin,
      title: 'Visit Us',
      details: ['Meanjoy Dairy Products', 'Main Market, Khambhalia', 'Khambhalia 361305, India'],
      color: 'bg-blue-100 text-meanjoy-blue'
    },
    {
      icon: Phone,
      title: 'Call Us',
      details: ['+91 98765 43210', '+91 98765 43211', 'Mon-Sat: 8AM - 8PM'],
      color: 'bg-green-100 text-green-600'
    },
    {
      icon: Mail,
      title: 'Email Us',
      details: ['support@meanjoy.com', 'orders@meanjoy.com', 'We reply within 24 hours'],
      color: 'bg-purple-100 text-purple-600'
    },
    {
      icon: Clock,
      title: 'Working Hours',
      details: ['Monday - Saturday', '8:00 AM - 8:00 PM', 'Sunday: 9:00 AM - 2:00 PM'],
      color: 'bg-yellow-100 text-yellow-600'
    },
  ];

  return (
    <div data-testid="contact-page" className="min-h-screen bg-white">
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 bg-gradient-to-br from-meanjoy-blue to-[#3B65A5]">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="font-nunito font-bold text-5xl lg:text-7xl text-white mb-6">
              Get In Touch
            </h1>
            <p className="text-xl lg:text-2xl text-white/90 max-w-3xl mx-auto leading-relaxed">
              Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {contactInfo.map((info, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                className="bg-white rounded-3xl p-8 shadow-lg border border-slate-100 hover:shadow-xl transition-shadow"
              >
                <div className={`${info.color} w-16 h-16 rounded-2xl flex items-center justify-center mb-6`}>
                  <info.icon className="h-8 w-8" />
                </div>
                <h3 className="font-nunito font-bold text-xl mb-4 text-slate-900">{info.title}</h3>
                <div className="space-y-2">
                  {info.details.map((detail, i) => (
                    <p key={i} className="text-slate-600 text-sm leading-relaxed">
                      {detail}
                    </p>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form & Map */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12">
            
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="bg-slate-50 rounded-3xl p-8 lg:p-10">
                <h2 className="font-nunito font-bold text-3xl lg:text-4xl text-slate-900 mb-6">
                  Send Us a Message
                </h2>
                <p className="text-slate-600 mb-8">
                  Fill out the form below and our team will get back to you within 24 hours.
                </p>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Full Name *
                    </label>
                    <Input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter your name"
                      className="h-12 rounded-xl"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Email Address *
                    </label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="your@email.com"
                      className="h-12 rounded-xl"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Phone Number
                    </label>
                    <Input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="h-12 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Subject *
                    </label>
                    <Input
                      type="text"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="What is this regarding?"
                      className="h-12 rounded-xl"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Message *
                    </label>
                    <Textarea
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell us more about your query..."
                      className="min-h-32 rounded-xl"
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-full bg-meanjoy-blue hover:bg-[#3B65A5] text-white font-nunito font-bold shadow-lg"
                  >
                    {loading ? 'Sending...' : (
                      <>
                        Send Message <Send className="ml-2 h-5 w-5" />
                      </>
                    )}
                  </Button>
                </form>
              </div>
            </motion.div>

            {/* Map & Additional Info */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              {/* Google Map */}
              <div className="bg-slate-100 rounded-3xl overflow-hidden h-96 shadow-lg">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3672.5!2d69.6!3d23.0!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sKhambhalia%2C%20Khambhalia%20361305!5e0!3m2!1sen!2sin!4v1642582145789!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  title="Meanjoy Location"
                ></iframe>
              </div>

              {/* FAQ Quick Links */}
              <div className="bg-gradient-to-br from-meanjoy-blue to-[#3B65A5] rounded-3xl p-8 text-white">
                <h3 className="font-nunito font-bold text-2xl mb-4">Quick Help</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">For Orders & Subscriptions:</h4>
                    <p className="text-white/90">Call: +91 98765 43210</p>
                    <p className="text-white/90">Email: orders@meanjoy.com</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">For Complaints & Feedback:</h4>
                    <p className="text-white/90">Call: +91 98765 43211</p>
                    <p className="text-white/90">Email: support@meanjoy.com</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Bulk Orders:</h4>
                    <p className="text-white/90">Call: +91 98765 43212</p>
                    <p className="text-white/90">Email: bulk@meanjoy.com</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-nunito font-bold text-4xl text-slate-900 mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-lg text-slate-600">
              Quick answers to common questions
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                q: 'What are your delivery timings?',
                a: 'We deliver fresh milk between 6:00 AM - 8:00 AM for morning delivery and 5:00 PM - 7:00 PM for evening delivery.'
              },
              {
                q: 'How can I modify my subscription?',
                a: 'You can easily modify your subscription through your dashboard or call our customer support at +91 98765 43210.'
              },
              {
                q: 'Do you deliver on Sundays?',
                a: 'Yes, we deliver 7 days a week including Sundays and public holidays.'
              },
              {
                q: 'What payment methods do you accept?',
                a: 'We accept UPI, Credit/Debit Cards, Net Banking, and Cash on Delivery for orders above ₹500.'
              },
              {
                q: 'Is there a minimum order value?',
                a: 'No minimum order value for subscription customers. For one-time orders, minimum order value is ₹200.'
              },
            ].map((faq, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
              >
                <h3 className="font-nunito font-bold text-lg text-slate-900 mb-2">{faq.q}</h3>
                <p className="text-slate-600">{faq.a}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
