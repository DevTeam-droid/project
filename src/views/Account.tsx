import { User, Mail, Phone, MapPin, LogOut, Shield, X, AlertTriangle, Trash2 } from 'lucide-react';
import { UserProfile } from '../types';
import { supabase } from '../lib/supabase';
import { useState } from 'react';
import { clearAllCachedData } from '../utils/cache';

interface AccountProps {
  userProfile: UserProfile | null;
}

export const Account = ({ userProfile }: AccountProps) => {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOutClick = () => {
    setShowConfirmModal(true);
  };

  const confirmSignOut = async () => {
    setIsSigningOut(true);
    try {
      clearAllCachedData();
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Error signing out:', error);
      setIsSigningOut(false);
      setShowConfirmModal(false);
    }
  };

  const handleClearCache = () => {
    clearAllCachedData();
    alert('Cache cleared successfully!');
  };

  const cancelSignOut = () => {
    setShowConfirmModal(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 animate-in fade-in duration-500 pb-32">
      <div className="mb-12">
        <h1 className="text-5xl font-black text-gray-900 dark:text-white tracking-tighter mb-2">
          My <span className="text-primary italic">Account</span>
        </h1>
        <p className="text-gray-500 dark:text-gray-400 font-medium text-lg">
          Manage your profile and account settings
        </p>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-[32px] p-8 shadow-xl border border-gray-200 dark:border-gray-800 mb-6">
        <div className="flex items-center gap-6 mb-8">
          <div className="w-24 h-24 bg-gradient-to-br from-primary to-blue-600 rounded-[28px] flex items-center justify-center shadow-xl">
            {userProfile?.avatar_url ? (
              <img
                src={userProfile.avatar_url}
                alt={`${userProfile.first_name} ${userProfile.last_name}`}
                className="w-full h-full rounded-[28px] object-cover"
              />
            ) : (
              <User size={48} className="text-white" strokeWidth={2.5} />
            )}
          </div>
          <div>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight mb-1">
              {userProfile?.first_name} {userProfile?.last_name}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 font-medium">
              Member since {new Date(userProfile?.created_at || Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-4 p-5 bg-gray-50 dark:bg-gray-800 rounded-[24px]">
            <div className="w-12 h-12 bg-primary/10 rounded-[18px] flex items-center justify-center">
              <Mail size={24} className="text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-black uppercase text-gray-500 dark:text-gray-400 tracking-widest mb-1">
                Email
              </p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {userProfile?.email || 'Not provided'}
              </p>
            </div>
          </div>

          {userProfile?.phone && (
            <div className="flex items-center gap-4 p-5 bg-gray-50 dark:bg-gray-800 rounded-[24px]">
              <div className="w-12 h-12 bg-primary/10 rounded-[18px] flex items-center justify-center">
                <Phone size={24} className="text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-black uppercase text-gray-500 dark:text-gray-400 tracking-widest mb-1">
                  Phone
                </p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {userProfile.phone}
                </p>
              </div>
            </div>
          )}

          {(userProfile?.city || userProfile?.country) && (
            <div className="flex items-center gap-4 p-5 bg-gray-50 dark:bg-gray-800 rounded-[24px]">
              <div className="w-12 h-12 bg-primary/10 rounded-[18px] flex items-center justify-center">
                <MapPin size={24} className="text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-black uppercase text-gray-500 dark:text-gray-400 tracking-widest mb-1">
                  Location
                </p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {[userProfile.city, userProfile.country].filter(Boolean).join(', ')}
                </p>
              </div>
            </div>
          )}

          {userProfile?.address && (
            <div className="flex items-center gap-4 p-5 bg-gray-50 dark:bg-gray-800 rounded-[24px]">
              <div className="w-12 h-12 bg-primary/10 rounded-[18px] flex items-center justify-center">
                <Shield size={24} className="text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-black uppercase text-gray-500 dark:text-gray-400 tracking-widest mb-1">
                  Address
                </p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {userProfile.address}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <button
          onClick={handleClearCache}
          className="w-full bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 text-gray-900 dark:text-white py-6 rounded-[28px] font-black text-xl shadow-xl hover:shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-3"
        >
          <Trash2 size={24} />
          Clear Cache
        </button>

        <button
          onClick={handleSignOutClick}
          disabled={isSigningOut}
          className="w-full bg-red-500 hover:bg-red-600 text-white py-6 rounded-[28px] font-black text-xl shadow-xl hover:shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
        >
          <LogOut size={24} />
          {isSigningOut ? 'Signing Out...' : 'Sign Out'}
        </button>
      </div>

      <p className="text-xs text-gray-400 dark:text-gray-500 text-center mt-6 font-medium">
        Need help? Contact support at support@serviceman.com
      </p>

      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-6 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-900 rounded-[32px] p-8 max-w-md w-full shadow-2xl border border-gray-200 dark:border-gray-800 animate-in zoom-in duration-200">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-14 h-14 bg-red-100 dark:bg-red-900/30 rounded-[20px] flex items-center justify-center flex-shrink-0">
                <AlertTriangle size={28} className="text-red-600 dark:text-red-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight mb-2">
                  Sign Out?
                </h3>
                <p className="text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                  Are you sure you want to sign out? You'll need to log in again to access your account.
                </p>
              </div>
              <button
                onClick={cancelSignOut}
                disabled={isSigningOut}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-[12px] transition-all disabled:opacity-50"
              >
                <X size={24} className="text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            <div className="flex gap-3">
              <button
                onClick={cancelSignOut}
                disabled={isSigningOut}
                className="flex-1 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white py-4 rounded-[20px] font-black text-lg hover:bg-gray-200 dark:hover:bg-gray-700 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
              >
                Cancel
              </button>
              <button
                onClick={confirmSignOut}
                disabled={isSigningOut}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-4 rounded-[20px] font-black text-lg active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
              >
                {isSigningOut ? (
                  <>
                    <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" />
                    Signing Out...
                  </>
                ) : (
                  <>
                    <LogOut size={20} />
                    Sign Out
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
