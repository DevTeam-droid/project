import { useState, useEffect } from 'react';
import { Calendar, DollarSign, MapPin, MessageSquare, Clock, CheckCircle, Navigation } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { InstantChat } from '../components/InstantChat';
import { JobControl } from '../components/JobControl';
import { MapNavigation } from '../components/MapNavigation';

interface Appointment {
  id: string;
  customer_id: string;
  appointment_date: string;
  description: string;
  status: string;
  customer: {
    first_name: string;
    last_name: string;
    phone: string;
    latitude: number;
    longitude: number;
    address: string;
  };
  job_session?: {
    id: string;
    start_time: string;
    end_time?: string;
    hours_worked?: number;
    total_amount?: number;
    payment_status: string;
  };
}

interface Payment {
  id: string;
  amount: number;
  paid_at: string;
  status: string;
  appointment: {
    description: string;
  };
  customer: {
    first_name: string;
    last_name: string;
  };
}

interface HandymanDashboardProps {
  handymanId: string;
  hourlyRate: number;
}

type TabView = 'appointments' | 'work-records' | 'payments';

export const HandymanDashboard = ({ handymanId, hourlyRate }: HandymanDashboardProps) => {
  const [activeTab, setActiveTab] = useState<TabView>('appointments');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [showJobControl, setShowJobControl] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [loading, setLoading] = useState(true);
  const [todaysEarnings, setTodaysEarnings] = useState(0);

  useEffect(() => {
    fetchAppointments();
    fetchPayments();
    const interval = setInterval(() => {
      fetchAppointments();
      fetchPayments();
    }, 30000);
    return () => clearInterval(interval);
  }, [handymanId]);

  const fetchAppointments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('appointments')
      .select(`
        *,
        customer:customer_id (
          first_name,
          last_name,
          phone,
          latitude,
          longitude,
          address
        ),
        job_session:job_sessions (
          id,
          start_time,
          end_time,
          hours_worked,
          total_amount,
          payment_status
        )
      `)
      .eq('handyman_id', handymanId)
      .in('status', ['confirmed', 'in_progress'])
      .order('appointment_date', { ascending: true });

    if (!error && data) {
      setAppointments(data as any);
    }
    setLoading(false);
  };

  const fetchPayments = async () => {
    const today = new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('payments')
      .select(`
        *,
        appointment:appointment_id (
          description
        ),
        customer:customer_id (
          first_name,
          last_name
        )
      `)
      .eq('handyman_id', handymanId)
      .eq('status', 'completed')
      .order('paid_at', { ascending: false });

    if (!error && data) {
      setPayments(data as any);

      const todayPayments = data.filter(p =>
        p.paid_at && p.paid_at.startsWith(today)
      );
      const todayTotal = todayPayments.reduce((sum, p) => sum + Number(p.amount), 0);
      setTodaysEarnings(todayTotal);
    }
  };

  const handleStartWork = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setShowJobControl(true);
  };

  const handleNavigate = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setShowMap(true);
  };

  const handleChat = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setShowChat(true);
  };

  const handleJobComplete = () => {
    setShowJobControl(false);
    fetchAppointments();
    fetchPayments();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
      case 'in_progress': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300';
      case 'completed': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 pb-32">
      <div className="mb-8">
        <h1 className="text-5xl font-black text-gray-900 dark:text-white tracking-tighter mb-2">
          Handyman <span className="text-blue-600 italic">Dashboard</span>
        </h1>
        <p className="text-gray-500 dark:text-gray-400 font-medium text-lg">
          Manage your appointments and track your earnings
        </p>
      </div>

      <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-[32px] p-8 mb-8 shadow-xl">
        <div className="flex items-center justify-between text-white">
          <div>
            <p className="text-blue-100 font-bold text-sm uppercase tracking-wider mb-2">Today's Earnings</p>
            <p className="text-5xl font-black">${todaysEarnings.toFixed(2)}</p>
          </div>
          <div className="w-20 h-20 bg-white/20 rounded-[24px] flex items-center justify-center backdrop-blur-sm">
            <DollarSign size={40} strokeWidth={2.5} />
          </div>
        </div>
      </div>

      <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab('appointments')}
          className={`px-8 py-4 rounded-[20px] font-black text-lg transition-all flex-shrink-0 ${
            activeTab === 'appointments'
              ? 'bg-blue-600 text-white shadow-xl'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          Appointments
        </button>
        <button
          onClick={() => setActiveTab('work-records')}
          className={`px-8 py-4 rounded-[20px] font-black text-lg transition-all flex-shrink-0 ${
            activeTab === 'work-records'
              ? 'bg-blue-600 text-white shadow-xl'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          Work Records
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`px-8 py-4 rounded-[20px] font-black text-lg transition-all flex-shrink-0 ${
            activeTab === 'payments'
              ? 'bg-blue-600 text-white shadow-xl'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          Payments
        </button>
      </div>

      {activeTab === 'appointments' && (
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 font-medium">Loading appointments...</p>
            </div>
          ) : appointments.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-[28px] p-12 text-center shadow-xl">
              <Calendar size={64} className="mx-auto mb-4 text-gray-300 dark:text-gray-700" />
              <p className="text-gray-600 dark:text-gray-400 font-bold text-lg">No upcoming appointments</p>
            </div>
          ) : (
            appointments.map((appointment) => (
              <div
                key={appointment.id}
                className="bg-white dark:bg-gray-900 rounded-[28px] p-6 shadow-xl border border-gray-200 dark:border-gray-800"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-1">
                      {appointment.customer.first_name} {appointment.customer.last_name}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 font-medium">
                      {new Date(appointment.appointment_date).toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <span className={`px-4 py-2 rounded-[14px] font-bold text-sm ${getStatusColor(appointment.status)}`}>
                    {appointment.status === 'in_progress' ? 'In Progress' : 'Confirmed'}
                  </span>
                </div>

                <p className="text-gray-700 dark:text-gray-300 font-medium mb-4 leading-relaxed">
                  {appointment.description}
                </p>

                {appointment.customer.address && (
                  <div className="flex items-start gap-2 mb-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-[18px]">
                    <MapPin size={20} className="text-blue-600 mt-0.5 flex-shrink-0" />
                    <p className="text-gray-700 dark:text-gray-300 font-medium text-sm">
                      {appointment.customer.address}
                    </p>
                  </div>
                )}

                {appointment.job_session && appointment.job_session.start_time && (
                  <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-[18px]">
                    <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                      <Clock size={20} />
                      <span className="font-bold">
                        Work started at {new Date(appointment.job_session.start_time).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex gap-3 flex-wrap">
                  <button
                    onClick={() => handleNavigate(appointment)}
                    className="flex-1 min-w-[140px] bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-[18px] font-bold text-base shadow-lg hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    <Navigation size={20} />
                    Navigate
                  </button>
                  <button
                    onClick={() => handleChat(appointment)}
                    className="flex-1 min-w-[140px] bg-green-600 hover:bg-green-700 text-white py-4 rounded-[18px] font-bold text-base shadow-lg hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    <MessageSquare size={20} />
                    Chat
                  </button>
                  <button
                    onClick={() => handleStartWork(appointment)}
                    className="flex-1 min-w-[140px] bg-orange-600 hover:bg-orange-700 text-white py-4 rounded-[18px] font-bold text-base shadow-lg hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    <Clock size={20} />
                    {appointment.status === 'in_progress' ? 'End Work' : 'Start Work'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="space-y-4">
          {payments.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-[28px] p-12 text-center shadow-xl">
              <DollarSign size={64} className="mx-auto mb-4 text-gray-300 dark:text-gray-700" />
              <p className="text-gray-600 dark:text-gray-400 font-bold text-lg">No payment history yet</p>
            </div>
          ) : (
            payments.map((payment) => (
              <div
                key={payment.id}
                className="bg-white dark:bg-gray-900 rounded-[28px] p-6 shadow-xl border border-gray-200 dark:border-gray-800"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-[16px] flex items-center justify-center">
                        <CheckCircle size={24} className="text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-gray-900 dark:text-white">
                          {payment.customer.first_name} {payment.customer.last_name}
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">
                          {new Date(payment.paid_at).toLocaleDateString('en-US', {
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 font-medium ml-15">
                      {payment.appointment.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-black text-green-600 dark:text-green-400">
                      ${Number(payment.amount).toFixed(2)}
                    </p>
                    <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Completed
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {showChat && selectedAppointment && (
        <InstantChat
          appointmentId={selectedAppointment.id}
          customerId={selectedAppointment.customer_id}
          customerName={`${selectedAppointment.customer.first_name} ${selectedAppointment.customer.last_name}`}
          onClose={() => setShowChat(false)}
          userType="handyman"
        />
      )}

      {showJobControl && selectedAppointment && (
        <JobControl
          appointmentId={selectedAppointment.id}
          handymanId={handymanId}
          customerId={selectedAppointment.customer_id}
          hourlyRate={hourlyRate}
          onComplete={handleJobComplete}
          onClose={() => setShowJobControl(false)}
        />
      )}

      {showMap && selectedAppointment && (
        <MapNavigation
          destination={{
            lat: selectedAppointment.customer.latitude,
            lng: selectedAppointment.customer.longitude,
            address: selectedAppointment.customer.address,
          }}
          customerName={`${selectedAppointment.customer.first_name} ${selectedAppointment.customer.last_name}`}
          onClose={() => setShowMap(false)}
        />
      )}
    </div>
  );
};
