import { User, Wrench, X } from 'lucide-react';

interface UserTypeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCustomer: () => void;
  onSelectHandyman: () => void;
}

export const UserTypeModal = ({
  isOpen,
  onClose,
  onSelectCustomer,
  onSelectHandyman
}: UserTypeModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="bg-white dark:bg-gray-900 rounded-[40px] p-10 max-w-2xl w-full shadow-2xl border border-gray-200 dark:border-gray-800 animate-in zoom-in duration-300">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter">
            Choose <span className="text-primary italic">Account Type</span>
          </h2>
          <button
            onClick={onClose}
            className="p-3 bg-gray-100 dark:bg-gray-800 rounded-2xl text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all active:scale-90"
          >
            <X size={24} />
          </button>
        </div>

        <p className="text-gray-600 dark:text-gray-400 font-medium mb-8 text-lg">
          Select the type of account you want to create
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button
            onClick={onSelectCustomer}
            className="group p-8 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-[32px] border-2 border-transparent hover:border-primary transition-all active:scale-95 text-left"
          >
            <div className="w-16 h-16 bg-primary rounded-[24px] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
              <User size={32} className="text-white" strokeWidth={2.5} />
            </div>
            <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-3">
              Customer
            </h3>
            <p className="text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
              Book handyman services for your home repairs and maintenance needs
            </p>
          </button>

          <button
            onClick={onSelectHandyman}
            className="group p-8 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-[32px] border-2 border-transparent hover:border-primary transition-all active:scale-95 text-left"
          >
            <div className="w-16 h-16 bg-orange-500 rounded-[24px] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
              <Wrench size={32} className="text-white" strokeWidth={2.5} />
            </div>
            <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-3">
              Handyman
            </h3>
            <p className="text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
              Offer your professional handyman services and connect with customers
            </p>
          </button>
        </div>
      </div>
    </div>
  );
};
