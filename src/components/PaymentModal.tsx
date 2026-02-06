import { useState } from 'react';
import { X, CreditCard, DollarSign, Clock, CheckCircle, Loader2 } from 'lucide-react';
import { HandymanProfile } from '../types';

interface PaymentModalProps {
  handyman: HandymanProfile;
  hoursWorked: number;
  totalAmount: number;
  onClose: () => void;
  onPaymentComplete: () => void;
}

export const PaymentModal = ({
  handyman,
  hoursWorked,
  totalAmount,
  onClose,
  onPaymentComplete,
}: PaymentModalProps) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardName, setCardName] = useState('');

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    const groups = cleaned.match(/.{1,4}/g);
    return groups ? groups.join(' ') : cleaned;
  };

  const formatExpiry = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
    }
    return cleaned;
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\s/g, '');
    if (value.length <= 16 && /^\d*$/.test(value)) {
      setCardNumber(value);
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 4) {
      setExpiry(value);
    }
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length <= 3 && /^\d*$/.test(value)) {
      setCvv(value);
    }
  };

  const validateForm = () => {
    if (cardNumber.length !== 16) {
      setError('Please enter a valid card number');
      return false;
    }
    if (expiry.length !== 4) {
      setError('Please enter a valid expiry date');
      return false;
    }
    if (cvv.length !== 3) {
      setError('Please enter a valid CVV');
      return false;
    }
    if (!cardName.trim()) {
      setError('Please enter cardholder name');
      return false;
    }
    return true;
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) return;

    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      setTimeout(() => {
        onPaymentComplete();
        onClose();
      }, 2000);
    }, 2000);
  };

  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
        <div className="bg-white dark:bg-gray-900 rounded-[32px] p-8 max-w-md w-full text-center animate-in zoom-in duration-300">
          <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={48} className="text-green-500" />
          </div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-3">
            Payment Successful!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-2">
            ${totalAmount.toFixed(2)} has been charged to your card.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Thank you for using our service!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-gray-900 rounded-[32px] p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in zoom-in duration-300">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">
              Payment
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Complete your payment for the service
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-3 bg-gray-100 dark:bg-gray-800 rounded-2xl text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all active:scale-90"
          >
            <X size={24} />
          </button>
        </div>

        <div className="bg-gradient-to-br from-primary/10 to-blue-500/10 rounded-[24px] p-6 mb-8">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1">
                Service Provider
              </p>
              <p className="text-xl font-black text-gray-900 dark:text-white">
                {handyman.full_name}
              </p>
            </div>
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary text-2xl font-black">
              {handyman.full_name[0]}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t-2 border-gray-200 dark:border-gray-700">
            <div>
              <p className="text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1">
                Hours Worked
              </p>
              <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                <Clock size={20} className="text-primary" />
                <span className="text-2xl font-black">{hoursWorked.toFixed(2)}h</span>
              </div>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1">
                Total Amount
              </p>
              <div className="flex items-center gap-1 text-gray-900 dark:text-white">
                <DollarSign size={20} className="text-primary" />
                <span className="text-2xl font-black">{totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handlePayment} className="space-y-6">
          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-[20px] text-red-600 dark:text-red-400 text-sm font-bold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
              Card Number
            </label>
            <div className="relative">
              <CreditCard
                size={20}
                className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={formatCardNumber(cardNumber)}
                onChange={handleCardNumberChange}
                placeholder="1234 5678 9012 3456"
                className="w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] pl-14 pr-6 py-4 outline-none font-medium text-lg border-2 border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900 transition-all dark:text-white placeholder-gray-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
              Cardholder Name
            </label>
            <input
              type="text"
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
              placeholder="John Doe"
              className="w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] px-6 py-4 outline-none font-medium text-lg border-2 border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900 transition-all dark:text-white placeholder-gray-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
                Expiry Date
              </label>
              <input
                type="text"
                value={formatExpiry(expiry)}
                onChange={handleExpiryChange}
                placeholder="MM/YY"
                className="w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] px-6 py-4 outline-none font-medium text-lg border-2 border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900 transition-all dark:text-white placeholder-gray-400"
              />
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
                CVV
              </label>
              <input
                type="text"
                value={cvv}
                onChange={handleCvvChange}
                placeholder="123"
                className="w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] px-6 py-4 outline-none font-medium text-lg border-2 border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900 transition-all dark:text-white placeholder-gray-400"
              />
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-[24px] p-4">
            <p className="text-sm text-blue-700 dark:text-blue-300 font-medium leading-relaxed">
              Your payment is processed securely. We never store your card details.
            </p>
          </div>

          <button
            type="submit"
            disabled={isProcessing}
            className="w-full bg-primary text-white py-5 rounded-[24px] font-black text-lg shadow-xl hover:shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
          >
            {isProcessing ? (
              <>
                <Loader2 size={24} className="animate-spin" />
                Processing Payment...
              </>
            ) : (
              <>
                <CreditCard size={24} />
                Pay ${totalAmount.toFixed(2)}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
