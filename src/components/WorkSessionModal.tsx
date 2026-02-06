import { useState, useEffect } from 'react';
import { X, Play, Square, Clock, DollarSign, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface WorkSessionModalProps {
  appointmentId: string;
  handymanId: string;
  hourlyRate: number;
  onClose: () => void;
  onSessionComplete: (sessionData: { hours: number; amount: number }) => void;
}

interface JobSession {
  id: string;
  start_time: string;
  end_time: string | null;
  hours_worked: number | null;
  total_amount: number | null;
}

export const WorkSessionModal = ({
  appointmentId,
  handymanId,
  hourlyRate,
  onClose,
  onSessionComplete,
}: WorkSessionModalProps) => {
  const [currentSession, setCurrentSession] = useState<JobSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    loadCurrentSession();
  }, [appointmentId]);

  useEffect(() => {
    if (currentSession && !currentSession.end_time) {
      const interval = setInterval(() => {
        const startTime = new Date(currentSession.start_time).getTime();
        const now = Date.now();
        const elapsed = Math.floor((now - startTime) / 1000);
        setElapsedTime(elapsed);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [currentSession]);

  const loadCurrentSession = async () => {
    const { data, error } = await supabase
      .from('job_sessions')
      .select('*')
      .eq('appointment_id', appointmentId)
      .eq('handyman_id', handymanId)
      .is('end_time', null)
      .maybeSingle();

    if (!error && data) {
      setCurrentSession(data);
      const startTime = new Date(data.start_time).getTime();
      const now = Date.now();
      const elapsed = Math.floor((now - startTime) / 1000);
      setElapsedTime(elapsed);
    }
    setIsLoading(false);
  };

  const handleStartWork = async () => {
    setIsProcessing(true);
    const { data, error } = await supabase
      .from('job_sessions')
      .insert({
        appointment_id: appointmentId,
        handyman_id: handymanId,
        start_time: new Date().toISOString(),
      })
      .select()
      .single();

    if (!error && data) {
      setCurrentSession(data);
      await supabase
        .from('appointments')
        .update({ status: 'in_progress' })
        .eq('id', appointmentId);
    }
    setIsProcessing(false);
  };

  const handleEndWork = async () => {
    if (!currentSession) return;

    setIsProcessing(true);
    const endTime = new Date();
    const startTime = new Date(currentSession.start_time);
    const hoursWorked = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
    const totalAmount = hoursWorked * hourlyRate;

    const { error } = await supabase
      .from('job_sessions')
      .update({
        end_time: endTime.toISOString(),
        hours_worked: hoursWorked,
        total_amount: totalAmount,
      })
      .eq('id', currentSession.id);

    if (!error) {
      await supabase
        .from('appointments')
        .update({ status: 'completed' })
        .eq('id', appointmentId);

      onSessionComplete({ hours: hoursWorked, amount: totalAmount });
    }
    setIsProcessing(false);
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const calculateCurrentCost = () => {
    const hours = elapsedTime / 3600;
    return (hours * hourlyRate).toFixed(2);
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
        <div className="bg-white dark:bg-gray-900 rounded-[32px] p-12">
          <Loader2 size={48} className="animate-spin text-primary mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-gray-900 rounded-[32px] p-8 max-w-md w-full animate-in zoom-in duration-300">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">
              Work Session
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {currentSession ? 'Session in progress' : 'Ready to start'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-3 bg-gray-100 dark:bg-gray-800 rounded-2xl text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all active:scale-90"
          >
            <X size={24} />
          </button>
        </div>

        {currentSession && !currentSession.end_time ? (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-primary/10 to-blue-500/10 rounded-[24px] p-8 text-center">
              <div className="mb-4">
                <Clock size={48} className="text-primary mx-auto mb-3" />
                <p className="text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Time Elapsed
                </p>
                <div className="text-5xl font-black text-gray-900 dark:text-white font-mono">
                  {formatTime(elapsedTime)}
                </div>
              </div>
              <div className="pt-4 border-t-2 border-gray-200 dark:border-gray-700">
                <p className="text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Current Cost
                </p>
                <div className="text-3xl font-black text-primary flex items-center justify-center gap-1">
                  <DollarSign size={28} />
                  {calculateCurrentCost()}
                </div>
              </div>
            </div>

            <button
              onClick={handleEndWork}
              disabled={isProcessing}
              className="w-full bg-red-500 hover:bg-red-600 text-white py-5 rounded-[24px] font-black text-lg shadow-xl hover:shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              {isProcessing ? (
                <>
                  <Loader2 size={24} className="animate-spin" />
                  Ending Work...
                </>
              ) : (
                <>
                  <Square size={24} />
                  End Work
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-[24px] p-6 text-center">
              <p className="text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">
                Hourly Rate
              </p>
              <div className="text-4xl font-black text-primary flex items-center justify-center gap-1">
                <DollarSign size={32} />
                {hourlyRate}
                <span className="text-lg text-gray-500">/hr</span>
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-[24px] p-4">
              <p className="text-sm text-blue-700 dark:text-blue-300 font-medium leading-relaxed">
                Click "Start Work" when you arrive and begin working. The timer will track your hours automatically.
              </p>
            </div>

            <button
              onClick={handleStartWork}
              disabled={isProcessing}
              className="w-full bg-green-500 hover:bg-green-600 text-white py-5 rounded-[24px] font-black text-lg shadow-xl hover:shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              {isProcessing ? (
                <>
                  <Loader2 size={24} className="animate-spin" />
                  Starting...
                </>
              ) : (
                <>
                  <Play size={24} />
                  Start Work
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
