import { User, Bell } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  showHeader?: boolean;
  onBellClick?: () => void;
  notificationCount?: number;
  userAvatar?: string;
}

export const Layout = ({
  children,
  showHeader = true,
  onBellClick,
  notificationCount = 0,
  userAvatar
}: LayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-950 relative overflow-hidden transition-colors duration-300">
      <div className="flex-1 flex flex-col bg-white dark:bg-gray-950 overflow-hidden relative">
        {showHeader && (
          <header className="flex-shrink-0 bg-white dark:bg-gray-900 px-6 py-6 flex items-center justify-between z-50 border-b border-gray-50 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-[16px] flex items-center justify-center shadow-lg shadow-primary/30">
                <span className="text-white font-black text-2xl italic tracking-tighter transform -skew-x-6">S</span>
              </div>
              <span className="font-black text-2xl tracking-tighter text-gray-900 dark:text-white">Serviceman</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onBellClick}
                className="relative w-11 h-11 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-800 rounded-2xl text-gray-600 dark:text-gray-400 transition-all active:scale-90"
              >
                <Bell size={22} />
                {notificationCount > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-4 h-4 bg-red-500 rounded-full border-2 border-white dark:border-gray-900 text-[8px] font-black text-white flex items-center justify-center">
                    {notificationCount}
                  </span>
                )}
              </button>
              <div className="w-11 h-11 rounded-2xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center overflow-hidden border border-gray-100 dark:border-gray-700 shadow-sm">
                {userAvatar ? (
                  <img src={userAvatar} className="w-full h-full object-cover" alt="User avatar" />
                ) : (
                  <User size={20} className="text-gray-400 dark:text-gray-500" />
                )}
              </div>
            </div>
          </header>
        )}

        <main className="flex-1 overflow-hidden relative">
          {children}
        </main>
      </div>
    </div>
  );
};
