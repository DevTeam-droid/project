import { useState } from 'react';
import { LogIn, AlertCircle, Loader2, Mail, Lock, Wrench } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { UserTypeModal } from '../components/UserTypeModal';

interface LoginProps {
  onLoginSuccess: () => void;
  onSwitchToRegister: () => void;
  onSwitchToHandymanRegister: () => void;
}

export const Login = ({ onLoginSuccess, onSwitchToRegister, onSwitchToHandymanRegister }: LoginProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');
  const [showUserTypeModal, setShowUserTypeModal] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          setGeneralError('Email or password does not exist. Please check your credentials or create a new account.');
        } else if (error.message.includes('Email not confirmed')) {
          setGeneralError('Please verify your email address before logging in.');
        } else {
          setGeneralError(error.message);
        }
        setIsLoading(false);
        return;
      }

      if (data.user) {
        onLoginSuccess();
      }
    } catch (error) {
      setGeneralError('An unexpected error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <>
      <UserTypeModal
        isOpen={showUserTypeModal}
        onClose={() => setShowUserTypeModal(false)}
        onSelectCustomer={() => {
          setShowUserTypeModal(false);
          onSwitchToRegister();
        }}
        onSelectHandyman={() => {
          setShowUserTypeModal(false);
          onSwitchToHandymanRegister();
        }}
      />
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 flex items-center justify-center p-6 animate-in fade-in duration-500">
        <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary rounded-[28px] mb-6 shadow-xl">
            <Wrench size={40} className="text-white" strokeWidth={2.5} />
          </div>
          <h1 className="text-5xl font-black text-gray-900 dark:text-white tracking-tighter mb-2">
            Welcome <span className="text-primary italic">Back</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 font-medium text-lg">
            Sign in to continue to Serviceman
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-[32px] p-8 shadow-xl border border-gray-200 dark:border-gray-800">
          {generalError && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-[20px] flex items-start gap-3">
              <AlertCircle size={20} className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-600 dark:text-red-400 text-sm font-bold">{generalError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={20}
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  className={`w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] pl-14 pr-6 py-4 outline-none font-medium text-lg border-2 transition-all dark:text-white placeholder-gray-400 ${
                    errors.email
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900'
                  } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
              </div>
              {errors.email && (
                <p className="text-red-500 text-xs font-bold mt-2 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.email}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={20}
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  className={`w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] pl-14 pr-6 py-4 outline-none font-medium text-lg border-2 transition-all dark:text-white placeholder-gray-400 ${
                    errors.password
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900'
                  } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs font-bold mt-2 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary text-white py-5 rounded-[26px] font-black text-xl shadow-xl hover:shadow-2xl active:scale-95 transition-all mt-6 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              {isLoading ? (
                <>
                  <Loader2 size={24} className="animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  <LogIn size={24} />
                  Sign In
                </>
              )}
            </button>
          </form>
        </div>

        <div className="mt-8 text-center">
          <p className="text-gray-600 dark:text-gray-400 font-medium">
            Don't have an account?{' '}
            <button
              onClick={() => setShowUserTypeModal(true)}
              disabled={isLoading}
              className="text-primary font-black hover:underline transition-all disabled:opacity-50"
            >
              Create Account
            </button>
          </p>
        </div>

        <p className="text-xs text-gray-400 dark:text-gray-500 text-center mt-8 font-medium">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
        </div>
      </div>
    </>
  );
};
