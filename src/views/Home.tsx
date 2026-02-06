import { Search, Mic, Sparkles, ChevronRight, Sun, Moon, Bell, Loader2, CreditCard } from 'lucide-react';
import { CATEGORIES } from '../constants';
import { Booking, UserProfile } from '../types';

interface HomeProps {
  userProfile: UserProfile | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  handleSearch: (e?: React.FormEvent, overrideQuery?: string) => void;
  startVoiceInput: () => void;
  isRecording: boolean;
  loading: boolean;
  bookings: Booking[];
  setCurrentView: (view: string) => void;
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
  setShowNotificationPanel: (value: boolean) => void;
  unreadNotifCount: number;
  onShowPayments?: () => void;
}

export const Home = ({
  userProfile,
  searchQuery,
  setSearchQuery,
  handleSearch,
  startVoiceInput,
  isRecording,
  loading,
  bookings,
  setCurrentView,
  darkMode,
  setDarkMode,
  setShowNotificationPanel,
  unreadNotifCount,
  onShowPayments
}: HomeProps) => {
  const timeBasedGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Good Morning';
    if (hours < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 animate-in fade-in duration-500 pb-32">
      <div className="flex items-start justify-between mb-10">
        <div>
          <p className="text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.25em] text-[10px] mb-2">
            {timeBasedGreeting()}
          </p>
          <h1 className="text-5xl font-black text-gray-900 dark:text-white leading-tight tracking-tighter">
            {userProfile?.first_name} {userProfile?.last_name || 'User'}!<br />
            <span className="text-primary italic">Anything to fix?</span>
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-4 bg-gray-100 dark:bg-gray-800 rounded-2xl text-gray-600 dark:text-gray-400 transition-all hover:bg-primary/10 hover:text-primary active:scale-90"
          >
            {darkMode ? <Sun size={24} /> : <Moon size={24} />}
          </button>
          <button
            onClick={() => setShowNotificationPanel(true)}
            className="relative p-4 bg-gray-100 dark:bg-gray-800 rounded-2xl text-gray-600 dark:text-gray-400 transition-all hover:bg-primary/10 hover:text-primary active:scale-90"
          >
            <Bell size={24} />
            {unreadNotifCount > 0 && (
              <span className="absolute top-3 right-3 w-3 h-3 bg-red-500 border-2 border-white dark:border-gray-800 rounded-full" />
            )}
          </button>
        </div>
      </div>

      <form onSubmit={handleSearch} className="relative mb-12 max-w-3xl">
        <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-[32px] px-8 py-6 shadow-sm border border-transparent focus-within:border-primary/20 transition-all">
          <Search className="text-gray-400 dark:text-gray-500 mr-5" size={28} />
          <input
            type="text"
            placeholder="Explain the fault..."
            className="bg-transparent border-none outline-none w-full font-medium text-xl dark:text-white placeholder-gray-400"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button
            type="button"
            onClick={startVoiceInput}
            className={`p-4 rounded-2xl transition-all ${
              isRecording ? 'bg-red-500 text-white animate-pulse' : 'text-gray-400'
            }`}
          >
            <Mic size={24} />
          </button>
          <button
            type="submit"
            className="p-4 bg-primary text-white rounded-2xl ml-4 active:scale-90 shadow-lg shadow-primary/20"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={24} />}
          </button>
        </div>
      </form>

      {onShowPayments && (
        <button
          onClick={onShowPayments}
          className="w-full mb-8 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-6 rounded-[32px] font-black text-lg shadow-xl hover:shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-3 animate-in slide-in-from-bottom duration-500"
        >
          <CreditCard size={24} />
          View Pending Payments
        </button>
      )}

      {bookings.length > 0 && (
        <div className="mb-12 animate-in slide-in-from-left duration-500">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-black uppercase text-gray-400 tracking-[0.2em]">
              Recent Activity
            </h3>
            <button
              onClick={() => setCurrentView('activity')}
              className="text-primary font-black text-xs uppercase tracking-widest flex items-center gap-1 hover:gap-2 transition-all"
            >
              View All <ChevronRight size={14} />
            </button>
          </div>
          <div className="bg-white dark:bg-gray-900 p-6 rounded-[32px] border border-gray-100 dark:border-gray-800 flex items-center justify-between shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary italic font-black text-xl">
                {bookings[0].serviceCategory[0]}
              </div>
              <div>
                <p className="font-black text-gray-900 dark:text-white leading-tight">
                  {bookings[0].serviceCategory}
                </p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">
                  {bookings[0].status} • {bookings[0].date}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-black text-gray-900 dark:text-white italic text-lg">
                {bookings[0].price}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              setSearchQuery(cat.name);
              handleSearch(undefined, cat.name);
            }}
            className={`p-10 rounded-[40px] border-2 border-transparent hover:border-primary/10 transition-all ${cat.color} text-left group`}
          >
            <span className="text-5xl block mb-6 group-hover:scale-110 transition-transform">
              {cat.icon}
            </span>
            <span className="font-black text-2xl text-gray-900 dark:text-white block mb-2">
              {cat.name}
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 font-medium leading-relaxed">
              {cat.desc}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
