import { useState, useEffect } from 'react';
import { X, Clock, Play, Square, DollarSign } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface JobControlProps {
  appointmentId: string;
  handymanId: string;
  customerId: string;
  hourlyRate: number;
  onComplete: () => void;
  onClose: () => void;
}

interface JobSession {
  id: string;
  start_time: string;
  end_time?: string;
  hours_worked?: number;
  total_amount?: number;
  payment_status: string;
}

export const JobControl = ({
  appointmentId,
  handymanId,
  customerId,
  hourlyRate,
  onComplete,
  onClose,
}: JobControlProps) => {
  const [session, setSession] = useState<JobSession | null>(null);
  const [loading, setLoading] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    checkExistingSession();
  }, [appointmentId]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isActive && session?.start_time) {
      interval = setInterval(() => {
        const start = new Date(session.start_time).getTime();
        const now = Date.now();
        const elapsed = Math.floor((now - start) / 1000);
        setElapsedTime(elapsed);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, session]);

  const checkExistingSession = async () => {
    const { data, error } = await supabase
      .from('job_sessions')
      .select('*')
      .eq('appointment_id', appointmentId)
      .maybeSingle();

    if (!error && data) {
      setSession(data);
      if (data.start_time && !data.end_time) {
        setIsActive(true);
        const start = new Date(data.start_time).getTime();
        const now = Date.now();
        const elapsed = Math.floor((now - start) / 1000);
        setElapsedTime(elapsed);
      }
    }
  };

  const handleStartWork = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from('job_sessions')
      .insert({
        appointment_id: appointmentId,
        handyman_id: handymanId,
        customer_id: customerId,
        start_time: new Date().toISOString(),
        hourly_rate: hourlyRate,
        payment_status: 'pending',
      })
      .select()
      .single();

    if (!error && data) {
      setSession(data);
      setIsActive(true);

      await supabase
        .from('appointments')
        .update({ status: 'in_progress' })
        .eq('id', appointmentId);
    }

    setLoading(false);
  };

  const handleEndWork = async () => {
    if (!session) return;

    setLoading(true);
    const endTime = new Date();
    const startTime = new Date(session.start_time);
    const hoursWorked = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
    const totalAmount = hoursWorked * hourlyRate;

    const { error } = await supabase
      .from('job_sessions')
      .update({
        end_time: endTime.toISOString(),
        hours_worked: hoursWorked,
        total_amount: totalAmount,
      })
      .eq('id', session.id);

    if (!error) {
      await supabase
        .from('appointments')
        .update({ status: 'completed' })
        .eq('id', appointmentId);

      setIsActive(false);
      onComplete();
    }

    setLoading(false);
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const calculateCurrentAmount = () => {
    const hours = elapsedTime / 3600;
    return (hours * hourlyRate).toFixed(2);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-6 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-900 rounded-[32px] w-full max-w-lg shadow-2xl border border-gray-200 dark:border-gray-800 animate-in zoom-in duration-200">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
          <div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight mb-1">
              Work Session
            </h2>
            <p className="text-gray-500 dark:text-gray-400 font-medium">
              Track your work time
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-[12px] transition-all"
          >
            <X size={24} className="text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-[24px] p-8 text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Clock size={32} className="text-blue-600 dark:text-blue-400" />
              <h3 className="text-xl font-black text-gray-900 dark:text-white">
                {isActive ? 'Work in Progress' : 'Ready to Start'}
              </h3>
            </div>

            <div className="mb-6">
              <div className="text-6xl font-black text-gray-900 dark:text-white tracking-tight mb-2">
                {formatTime(elapsedTime)}
              </div>
              {isActive && (
                <p className="text-gray-600 dark:text-gray-400 font-medium">
                  Started at {new Date(session!.start_time).toLocaleTimeString()}
                </p>
              )}
            </div>

            {isActive && (
              <div className="bg-white dark:bg-gray-800 rounded-[20px] p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-gray-400 font-bold text-sm uppercase tracking-wider mb-1">
                      Current Amount
                    </p>
                    <p className="text-3xl font-black text-gray-900 dark:text-white">
                      ${calculateCurrentAmount()}
                    </p>
                  </div>
                  <div className="w-14 h-14 bg-green-100 dark:bg-green-900/30 rounded-[18px] flex items-center justify-center">
                    <DollarSign size={28} className="text-green-600 dark:text-green-400" />
                  </div>
                </div>
                <p className="text-gray-500 dark:text-gray-400 font-medium text-sm mt-2">
                  Rate: ${hourlyRate}/hour
                </p>
              </div>
            )}
          </div>

          {!isActive ? (
            <button
              onClick={handleStartWork}
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-6 rounded-[24px] font-black text-xl shadow-xl hover:shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              {loading ? (
                <>
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                  Starting...
                </>
              ) : (
                <>
                  <Play size={28} />
                  Start Work
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleEndWork}
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 text-white py-6 rounded-[24px] font-black text-xl shadow-xl hover:shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              {loading ? (
                <>
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                  Ending Work...
                </>
              ) : (
                <>
                  <Square size={28} />
                  End Work
                </>
              )}
            </button>
          )}

          <button
            onClick={onClose}
            disabled={loading}
            className="w-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white py-4 rounded-[20px] font-bold text-lg transition-all active:scale-95 disabled:opacity-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
