import { useState, useEffect } from 'react';
import { DollarSign, Clock, User, CreditCard, CheckCircle, Loader2, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface JobSession {
  id: string;
  appointment_id: string;
  handyman_id: string;
  start_time: string;
  end_time: string;
  hours_worked: number;
  total_amount: number;
  hourly_rate: number;
  payment_status: string;
  appointment: {
    description: string;
  };
  handyman: {
    full_name: string;
  };
}

interface CustomerPaymentsProps {
  customerId: string;
  onClose: () => void;
}

export const CustomerPayments = ({ customerId, onClose }: CustomerPaymentsProps) => {
  const [sessions, setSessions] = useState<JobSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<JobSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchPendingPayments();
  }, [customerId]);

  const fetchPendingPayments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('job_sessions')
      .select(`
        *,
        appointment:appointment_id (
          description
        ),
        handyman:handyman_id (
          full_name
        )
      `)
      .eq('customer_id', customerId)
      .eq('payment_status', 'pending')
      .not('end_time', 'is', null)
      .order('end_time', { ascending: false });

    if (!error && data) {
      setSessions(data as any);
    }
    setLoading(false);
  };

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
    if (!selectedSession || !validateForm()) return;

    setPaying(true);
    setError('');

    setTimeout(async () => {
      const { error: paymentError } = await supabase
        .from('payments')
        .insert({
          job_session_id: selectedSession.id,
          appointment_id: selectedSession.appointment_id,
          customer_id: customerId,
          handyman_id: selectedSession.handyman_id,
          amount: selectedSession.total_amount,
          currency: 'USD',
          payment_method: 'card',
          stripe_payment_id: `sim_${Date.now()}`,
          status: 'completed',
          paid_at: new Date().toISOString(),
        });

      if (!paymentError) {
        await supabase
          .from('job_sessions')
          .update({ payment_status: 'paid' })
          .eq('id', selectedSession.id);

        setSuccess(true);
        setTimeout(() => {
          setPaying(false);
          setSelectedSession(null);
          setSuccess(false);
          setCardNumber('');
          setExpiry('');
          setCvv('');
          setCardName('');
          fetchPendingPayments();
        }, 2000);
      } else {
        setError('Payment failed. Please try again.');
        setPaying(false);
      }
    }, 2000);
  };

  if (success) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-6 animate-in fade-in duration-200">
        <div className="bg-white dark:bg-gray-900 rounded-[32px] p-8 max-w-md w-full text-center shadow-2xl animate-in zoom-in duration-200">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={48} className="text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-3">
            Payment Successful!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 font-medium">
            ${selectedSession?.total_amount.toFixed(2)} has been paid
          </p>
        </div>
      </div>
    );
  }

  if (selectedSession) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-6 animate-in fade-in duration-200">
        <div className="bg-white dark:bg-gray-900 rounded-[32px] p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-800 animate-in zoom-in duration-200">
          <div className="flex items-start justify-between mb-8">
            <div>
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">
                Complete Payment
              </h2>
              <p className="text-gray-600 dark:text-gray-400 font-medium">
                Pay for completed service
              </p>
            </div>
            <button
              onClick={() => setSelectedSession(null)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-[12px] transition-all"
            >
              <X size={24} className="text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-[24px] p-6 mb-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-xs font-black uppercase text-gray-600 dark:text-gray-400 tracking-wider mb-1">
                  Service Provider
                </p>
                <p className="text-xl font-black text-gray-900 dark:text-white">
                  {selectedSession.handyman.full_name}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-600 rounded-[16px] flex items-center justify-center">
                <User size={24} className="text-white" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t-2 border-gray-200 dark:border-gray-700">
              <div>
                <p className="text-xs font-black uppercase text-gray-600 dark:text-gray-400 tracking-wider mb-1">
                  Hours Worked
                </p>
                <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <Clock size={20} className="text-blue-600" />
                  <span className="text-2xl font-black">{selectedSession.hours_worked.toFixed(2)}h</span>
                </div>
              </div>
              <div>
                <p className="text-xs font-black uppercase text-gray-600 dark:text-gray-400 tracking-wider mb-1">
                  Total Amount
                </p>
                <div className="flex items-center gap-1 text-gray-900 dark:text-white">
                  <DollarSign size={20} className="text-blue-600" />
                  <span className="text-2xl font-black">{selectedSession.total_amount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handlePayment} className="space-y-6">
            {error && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-[20px] text-red-600 dark:text-red-400 font-bold">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
                Card Number
              </label>
              <div className="relative">
                <CreditCard size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={formatCardNumber(cardNumber)}
                  onChange={handleCardNumberChange}
                  placeholder="1234 5678 9012 3456"
                  className="w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] pl-14 pr-6 py-4 outline-none font-medium text-lg border-2 border-transparent focus:border-blue-600 focus:bg-white dark:focus:bg-gray-900 transition-all dark:text-white placeholder-gray-400"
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
                className="w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] px-6 py-4 outline-none font-medium text-lg border-2 border-transparent focus:border-blue-600 focus:bg-white dark:focus:bg-gray-900 transition-all dark:text-white placeholder-gray-400"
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
                  className="w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] px-6 py-4 outline-none font-medium text-lg border-2 border-transparent focus:border-blue-600 focus:bg-white dark:focus:bg-gray-900 transition-all dark:text-white placeholder-gray-400"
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
                  className="w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] px-6 py-4 outline-none font-medium text-lg border-2 border-transparent focus:border-blue-600 focus:bg-white dark:focus:bg-gray-900 transition-all dark:text-white placeholder-gray-400"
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
              disabled={paying}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-5 rounded-[24px] font-black text-lg shadow-xl hover:shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              {paying ? (
                <>
                  <Loader2 size={24} className="animate-spin" />
                  Processing Payment...
                </>
              ) : (
                <>
                  <CreditCard size={24} />
                  Pay ${selectedSession.total_amount.toFixed(2)}
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-6 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-900 rounded-[32px] w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-800 animate-in zoom-in duration-200">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800 sticky top-0 bg-white dark:bg-gray-900 z-10">
          <div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              Pending Payments
            </h2>
            <p className="text-gray-500 dark:text-gray-400 font-medium">
              Complete payments for completed services
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-[12px] transition-all"
          >
            <X size={24} className="text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 font-medium">Loading...</p>
            </div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle size={64} className="mx-auto mb-4 text-gray-300 dark:text-gray-700" />
              <p className="text-gray-600 dark:text-gray-400 font-bold text-lg">All caught up!</p>
              <p className="text-gray-500 dark:text-gray-500 font-medium">No pending payments</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="bg-gray-50 dark:bg-gray-800 rounded-[24px] p-6 border-2 border-gray-200 dark:border-gray-700"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-black text-gray-900 dark:text-white mb-1">
                        {session.handyman.full_name}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 font-medium">
                        {session.appointment.description}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-500 font-medium mt-2">
                        Completed {new Date(session.end_time).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-black text-gray-900 dark:text-white">
                        ${session.total_amount.toFixed(2)}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                        {session.hours_worked.toFixed(2)} hours @ ${session.hourly_rate}/hr
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedSession(session)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-[18px] font-bold transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <CreditCard size={20} />
                    Pay Now
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
