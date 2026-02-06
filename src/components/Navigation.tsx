import { Search, MessageSquare, Clock, User as UserIcon } from 'lucide-react';
import { View } from '../types';

interface NavigationProps {
  currentView: View;
  onNavigate: (view: View) => void;
}

interface NavTabProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

const NavTab = ({ icon, label, active, onClick }: NavTabProps) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-3 transition-all ${active ? 'text-primary' : 'text-gray-400 dark:text-gray-500'}`}>
    <div className={`p-4 transition-all duration-300 ${active ? 'bg-primary/10 rounded-[22px] scale-110 shadow-inner' : 'p-2'}`}>{icon}</div>
    <span className="text-[10px] font-black uppercase tracking-[0.2em]">{label}</span>
  </button>
);

export const Navigation = ({ currentView, onNavigate }: NavigationProps) => {
  return (
    <nav className="fixed bottom-0 w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-3xl border-t border-gray-100 dark:border-gray-800 px-8 py-8 flex justify-center items-center z-50">
      <div className="flex justify-between items-center w-full max-w-xl">
        <NavTab
          icon={<Search size={28} />}
          label="Explore"
          active={currentView === 'home' || currentView === 'diagnostics'}
          onClick={() => onNavigate('home')}
        />
        <NavTab
          icon={<MessageSquare size={28} />}
          label="Messages"
          active={currentView === 'messages'}
          onClick={() => onNavigate('messages')}
        />
        <NavTab
          icon={<Clock size={28} />}
          label="Activity"
          active={currentView === 'activity'}
          onClick={() => onNavigate('activity')}
        />
        <NavTab
          icon={<UserIcon size={28} />}
          label="Account"
          active={currentView === 'account'}
          onClick={() => onNavigate('account')}
        />
      </div>
    </nav>
  );
};
