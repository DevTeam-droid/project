import { supabase } from '../lib/supabase';

export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    console.log('This browser does not support notifications');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};

export const showNotification = (title: string, options?: NotificationOptions) => {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      icon: '/icon.png',
      badge: '/icon.png',
      ...options,
    });
  }
};

export const checkAppointmentReminders = async (userId: string, userType: 'customer' | 'handyman') => {
  const now = new Date();
  const today = now.toISOString().split('T')[0];

  const column = userType === 'customer' ? 'customer_id' : 'handyman_id';

  const { data: appointments, error } = await supabase
    .from('appointments')
    .select(`
      *,
      handyman:handyman_id (
        full_name
      ),
      customer:customer_id (
        first_name,
        last_name
      )
    `)
    .eq(column, userId)
    .eq('status', 'confirmed')
    .gte('appointment_date', `${today}T00:00:00`)
    .lte('appointment_date', `${today}T23:59:59`);

  if (!error && appointments && appointments.length > 0) {
    appointments.forEach((appointment) => {
      const appointmentTime = new Date(appointment.appointment_date);
      const timeDiff = appointmentTime.getTime() - now.getTime();
      const hoursUntil = timeDiff / (1000 * 60 * 60);

      if (hoursUntil > 0 && hoursUntil <= 2) {
        const otherParty = userType === 'customer'
          ? appointment.handyman?.full_name
          : `${appointment.customer?.first_name} ${appointment.customer?.last_name}`.trim();

        showNotification('Appointment Reminder', {
          body: `You have an appointment with ${otherParty} in ${Math.round(hoursUntil)} hour(s)`,
          tag: `appointment-${appointment.id}`,
        });
      }
    });
  }
};

export const startNotificationService = (userId: string, userType: 'customer' | 'handyman') => {
  requestNotificationPermission();

  checkAppointmentReminders(userId, userType);

  const intervalId = setInterval(() => {
    checkAppointmentReminders(userId, userType);
  }, 30 * 60 * 1000);

  return () => clearInterval(intervalId);
};
