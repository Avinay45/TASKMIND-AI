import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { AuthForm } from '../components/AuthForm';

export const LoginPage: React.FC = () => {
  const { signIn, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Get landing destination (default: '/dashboard')
  const from = (location.state as any)?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  const handleLogin = async (email: string, password: string) => {
    const { error } = await signIn({ email, password });
    if (error) {
      return { success: false, message: error.message };
    }
    return { success: true };
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative bg-slate-950 overflow-hidden">
      {/* Decorative background grid and gradients */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-[128px] -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-[128px] translate-y-1/2"></div>

      <div className="relative z-10 w-full flex flex-col items-center">
        {/* Brand Header */}
        <div className="flex items-center space-x-2.5 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-violet-500 flex items-center justify-center shadow-lg shadow-brand-500/20">
            <span className="font-extrabold text-xl text-white tracking-wider">T</span>
          </div>
          <span className="text-2xl font-black tracking-tight text-white">TaskMind <span className="text-brand-400">AI</span></span>
        </div>

        <AuthForm type="login" onSubmit={handleLogin} />
      </div>
    </div>
  );
};
