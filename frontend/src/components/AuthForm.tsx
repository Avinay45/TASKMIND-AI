import React, { useState } from 'react';
import { Link } from 'react-router-dom';

interface AuthFormProps {
  type: 'login' | 'signup';
  onSubmit: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
}

export const AuthForm: React.FC<AuthFormProps> = ({ type, onSubmit }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [validationError, setValidationError] = useState('');
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const isLogin = type === 'login';

  const validateForm = () => {
    setValidationError('');
    setApiError('');
    setSuccessMsg('');

    if (!email) {
      setValidationError('Email is required');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setValidationError('Please enter a valid email address');
      return false;
    }

    if (!password) {
      setValidationError('Password is required');
      return false;
    }
    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters');
      return false;
    }

    if (!isLogin && password !== confirmPassword) {
      setValidationError('Passwords do not match');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const result = await onSubmit(email, password);
      if (result.success) {
        if (!isLogin) {
          setSuccessMsg('Account created successfully! Check your email to confirm registration or log in.');
          setEmail('');
          setPassword('');
          setConfirmPassword('');
        }
      } else {
        setApiError(result.message || 'An error occurred. Please try again.');
      }
    } catch (err) {
      setApiError('Network connection failed. Please check your setup.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl transition-all duration-300 hover:border-brand-500/20">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-brand-400 to-violet-500 bg-clip-text text-transparent">
          {isLogin ? 'Welcome Back' : 'Get Started'}
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          {isLogin ? 'Access your intelligence workspace' : 'Create your productivity engine'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all duration-200"
            placeholder="name@domain.com"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all duration-200"
            placeholder="••••••••"
          />
        </div>

        {!isLogin && (
          <div>
            <label htmlFor="confirmPassword" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isLoading}
              className="w-full px-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all duration-200"
              placeholder="••••••••"
            />
          </div>
        )}

        {validationError && (
          <div className="p-3 bg-red-950/50 border border-red-800/60 rounded-xl text-xs text-red-400 animate-pulse">
            {validationError}
          </div>
        )}

        {apiError && (
          <div className="p-3 bg-red-950/50 border border-red-800/60 rounded-xl text-xs text-red-400">
            {apiError}
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-emerald-950/50 border border-emerald-800/60 rounded-xl text-xs text-emerald-400">
            {successMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="relative w-full py-3.5 px-4 bg-gradient-to-r from-brand-600 to-violet-600 hover:from-brand-500 hover:to-violet-500 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-brand-950/40 hover:shadow-brand-500/25 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none overflow-hidden"
        >
          {isLoading ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              <span>Processing...</span>
            </div>
          ) : (
            <span>{isLogin ? 'Sign In' : 'Register Account'}</span>
          )}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-slate-400">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <Link
            to={isLogin ? '/signup' : '/login'}
            className="font-medium text-brand-400 hover:text-brand-300 transition-colors duration-150 underline decoration-brand-500/30 underline-offset-4"
          >
            {isLogin ? 'Sign Up' : 'Log In'}
          </Link>
        </p>
      </div>
    </div>
  );
};
