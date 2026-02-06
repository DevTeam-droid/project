import { useState } from 'react';
import { X, Calendar, Clock, Loader2, CheckCircle } from 'lucide-react';
import { HandymanProfile } from '../types';

interface AppointmentModalProps {
  handyman: HandymanProfile;
  onClose: () => void;
  onSchedule: (appointmentDate: Date, description: string) => Promise<void>;
}

export const AppointmentModal = ({ handyman, onClose, onSchedule }: AppointmentModalProps) => {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedDate || !selectedTime) {
      setError('Please select both date and time');
      return;
    }

    if (!description.trim()) {
      setError('Please describe your issue');
      return;
    }

    setIsSubmitting(true);
    try {
      const appointmentDateTime = new Date(`${selectedDate}T${selectedTime}`);
      await onSchedule(appointmentDateTime, description);
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      setError('Failed to schedule appointment. Please try again.');
      setIsSubmitting(false);
    }
  };

  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
        <div className="bg-white dark:bg-gray-900 rounded-[32px] p-8 max-w-md w-full text-center animate-in zoom-in duration-300">
          <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={48} className="text-green-500" />
          </div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-3">
            Appointment Scheduled!
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Your appointment with {handyman.full_name} has been confirmed.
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
              Schedule Appointment
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              with <span className="font-bold text-primary">{handyman.full_name}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-3 bg-gray-100 dark:bg-gray-800 rounded-2xl text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all active:scale-90"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-[20px] text-red-600 dark:text-red-400 text-sm font-bold">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
                Date
              </label>
              <div className="relative">
                <Calendar size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={getTomorrowDate()}
                  className="w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] pl-14 pr-6 py-4 outline-none font-medium text-lg border-2 border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900 transition-all dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
                Time
              </label>
              <div className="relative">
                <Clock size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] pl-14 pr-6 py-4 outline-none font-medium text-lg border-2 border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900 transition-all dark:text-white"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
              Describe your issue
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Please describe what needs to be fixed or worked on..."
              rows={4}
              className="w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] px-6 py-4 outline-none font-medium text-lg border-2 border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900 transition-all dark:text-white placeholder-gray-400 resize-none"
            />
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 rounded-[24px] p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Hourly Rate
              </span>
              <span className="text-2xl font-black text-primary">
                ${handyman.hourly_rate}/hr
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Final cost will be calculated based on actual hours worked
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary text-white py-5 rounded-[24px] font-black text-lg shadow-xl hover:shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={24} className="animate-spin" />
                Scheduling...
              </>
            ) : (
              'Schedule Appointment'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
