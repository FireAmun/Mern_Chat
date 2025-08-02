import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  ChatBubbleLeftRightIcon, 
  EyeIcon, 
  EyeSlashIcon,
  SparklesIcon,
  HeartIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login, isAuthenticated, error, clearError } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/chat');
    }
  }, [isAuthenticated, navigate]);

  // Show error toast
  useEffect(() => {
    if (error) {
      toast.error(error, {
        style: {
          background: '#ef4444',
          color: 'white',
        },
      });
      clearError();
    }
  }, [error, clearError]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields', {
        style: {
          background: '#f59e0b',
          color: 'white',
        },
      });
      setIsLoading(false);
      return;
    }

    const result = await login(formData);
    
    if (result.success) {
      toast.success('Welcome back! 🎉', {
        style: {
          background: '#10b981',
          color: 'white',
        },
      });
      navigate('/chat');
    } else {
      toast.error(result.error, {
        style: {
          background: '#ef4444',
          color: 'white',
        },
      });
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-success-50 via-white to-secondary-50 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-success-200/30 to-secondary-200/30 rounded-full blur-3xl animate-pulse-subtle"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-secondary-200/30 to-success-200/30 rounded-full blur-3xl animate-pulse-subtle" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-success-100/20 to-secondary-100/20 rounded-full blur-3xl animate-pulse-subtle" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="max-w-md w-full space-y-8 relative z-10">
        {/* Header */}
        <div className="text-center animate-fade-in">
          {/* Logo */}
          <div className="relative mx-auto mb-8">
            <div className="h-20 w-20 bg-gradient-to-r from-success-500 to-success-600 rounded-3xl flex items-center justify-center mx-auto shadow-soft-lg animate-bounce-subtle">
              <ChatBubbleLeftRightIcon className="h-10 w-10 text-white" />
            </div>
            <div className="absolute -top-1 -right-1 h-6 w-6 bg-gradient-to-r from-success-400 to-success-500 rounded-full flex items-center justify-center shadow-soft animate-bounce-subtle" style={{ animationDelay: '0.5s' }}>
              <HeartIcon className="h-3 w-3 text-white" />
            </div>
            <div className="absolute -bottom-1 -left-1 h-5 w-5 bg-gradient-to-r from-warning-400 to-warning-500 rounded-full flex items-center justify-center shadow-soft animate-bounce-subtle" style={{ animationDelay: '1s' }}>
              <SparklesIcon className="h-3 w-3 text-white" />
            </div>
          </div>

          <h2 className="text-4xl font-bold bg-gradient-to-r from-secondary-800 via-primary-600 to-secondary-800 bg-clip-text text-transparent mb-2">
            Welcome Back
          </h2>
          <p className="text-secondary-600 mb-2">
            Sign in to continue your conversations
          </p>
          <p className="text-sm text-secondary-500">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-success-600 hover:text-success-700 transition-colors duration-200 hover:underline"
            >
              Create one here
            </Link>
          </p>
        </div>

        {/* Form */}
        <div className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              {/* Email Input */}
              <div className="group">
                <label htmlFor="email" className="block text-sm font-medium text-secondary-700 mb-2">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="w-full px-4 py-3 bg-white/80 backdrop-blur-sm border border-secondary-200/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-success-500/50 focus:border-success-300 transition-all duration-200 text-secondary-800 placeholder-secondary-400 shadow-inner-soft"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              {/* Password Input */}
              <div className="group">
                <label htmlFor="password" className="block text-sm font-medium text-secondary-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    className="w-full px-4 py-3 pr-12 bg-white/80 backdrop-blur-sm border border-secondary-200/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-success-500/50 focus:border-success-300 transition-all duration-200 text-secondary-800 placeholder-secondary-400 shadow-inner-soft"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-secondary-500 hover:text-secondary-700 transition-colors duration-200"
                  >
                    {showPassword ? (
                      <EyeSlashIcon className="h-5 w-5" />
                    ) : (
                      <EyeIcon className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isLoading}
                className={`group relative w-full flex justify-center items-center py-3 px-4 rounded-2xl text-sm font-semibold transition-all duration-200 shadow-soft ${
                  isLoading
                    ? 'bg-secondary-300 text-secondary-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-success-500 to-success-600 text-white hover:from-success-600 hover:to-success-700 hover:shadow-soft-lg hover:scale-[1.02] active:scale-[0.98]'
                }`}
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-secondary-500 border-t-transparent rounded-full animate-spin mr-3"></div>
                    Signing you in...
                  </>
                ) : (
                  <>
                    Sign In
                    <div className="ml-2 transform group-hover:translate-x-1 transition-transform duration-200">
                      →
                    </div>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="text-center animate-fade-in" style={{ animationDelay: '0.6s' }}>
          <p className="text-xs text-secondary-500">
            By signing in, you agree to our{' '}
            <span className="text-success-600 hover:underline cursor-pointer">Terms of Service</span>
            {' '}and{' '}
            <span className="text-success-600 hover:underline cursor-pointer">Privacy Policy</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
