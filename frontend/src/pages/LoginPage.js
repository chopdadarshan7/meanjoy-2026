import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate that email is provided and not empty
      const emailValue = formData.email?.trim();
      if (!emailValue) {
        throw new Error('Email or phone number is required');
      }

      const user = await login({ email: emailValue }, formData.password);
      toast.success('Login successful!');
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (error) {
      // Extract error message properly
      let errorMessage = 'Login failed';
      const data = error.response?.data;
      
      if (data) {
        if (data.detail) {
          if (Array.isArray(data.detail)) {
            // FastAPI validation error array
            const firstError = data.detail[0];
            errorMessage = firstError?.msg || firstError?.message || JSON.stringify(firstError);
          } else if (typeof data.detail === 'string') {
            errorMessage = data.detail;
          } else {
            errorMessage = data.detail.message || data.detail.error || 'Validation error';
          }
        } else if (data.message) {
          errorMessage = data.message;
        } else if (data.error) {
          errorMessage = data.error;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="login-page" className="min-h-screen pt-32 pb-20 px-4">
      <div className="max-w-md mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100"
        >
          <div className="text-center mb-8">
            <img
              src="https://customer-assets.emergentagent.com/job_474bf908-4135-4ab4-9e86-a5442f8323d7/artifacts/svtrhkqa_meanjoy%20original%20logo%20White.png"
              alt="Meanjoy"
              className="h-24 mx-auto mb-4 object-contain"
              style={{ background: 'transparent', border: 'none', boxShadow: 'none' }}
            />
            <h2 className="font-nunito font-bold text-3xl text-slate-800 mb-2">
              Welcome Back
            </h2>
            <p className="text-slate-600">
              Login to your account
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  data-testid="email-input"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="pl-10 rounded-xl h-12"
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  data-testid="password-input"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="pl-10 pr-10 rounded-xl h-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <Button
              data-testid="login-submit-button"
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-meanjoy-blue hover:bg-[#3B65A5] text-white h-12 font-nunito font-bold shadow-lg shadow-blue-500/20"
            >
              {loading ? 'Please wait...' : 'Login'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/register"
              className="text-meanjoy-blue hover:underline font-medium"
            >
              Don't have an account? Sign up
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
