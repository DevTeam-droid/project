import { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Navigation } from './components/Navigation';
import { Modal } from './components/Modal';
import { AppointmentModal } from './components/AppointmentModal';
import { ChatModal } from './components/ChatModal';
import { LocationTracking } from './components/LocationTracking';
import { WorkSessionModal } from './components/WorkSessionModal';
import { PaymentModal } from './components/PaymentModal';
import { Home } from './views/Home';
import { Registration } from './views/Registration';
import { HandymanRegistration } from './views/HandymanRegistration';
import { Login } from './views/Login';
import { Splash } from './views/Splash';
import { Account } from './views/Account';
import { HandymanList } from './views/HandymanList';
import { HandymanDashboard } from './views/HandymanDashboard';
import { CustomerPayments } from './components/CustomerPayments';
import { supabase } from './lib/supabase';
import { diagnoseProblem } from './services/gemini';
import { fetchHandymenByServiceAndLocation } from './services/handyman';
import { startNotificationService } from './services/notifications';
import { clearAllCachedData } from './utils/cache';
import { View, UserProfile, Booking, ModalState, AppNotification, HandymanProfile } from './types';

type AuthView = 'login' | 'register' | 'handyman-register';

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authView, setAuthView] = useState<AuthView>('login');
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [currentView, setCurrentView] = useState<View>('home');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [handymanProfile, setHandymanProfile] = useState<HandymanProfile | null>(null);
  const [isHandyman, setIsHandyman] = useState(false);
  const [showCustomerPayments, setShowCustomerPayments] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const [isRecording, setIsRecording] = useState(false);
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([
    { id: 'n1', title: 'Welcome to Serviceman!', message: 'Start by describing your first repair task.', time: '1h ago', read: false },
  ]);
  const [handymen, setHandymen] = useState<HandymanProfile[]>([]);
  const [selectedService, setSelectedService] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [selectedHandyman, setSelectedHandyman] = useState<HandymanProfile | null>(null);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null);

  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const [showLocationTracking, setShowLocationTracking] = useState(false);
  const [showWorkSessionModal, setShowWorkSessionModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentData, setPaymentData] = useState<{ hours: number; amount: number } | null>(null);

  const [modalState, setModalState] = useState<ModalState>({
    isOpen: false,
    type: 'error',
    title: '',
    message: ''
  });

  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaChallenge, setCaptchaChallenge] = useState({ q: '', a: 0 });

  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    // Show splash for 30 seconds, then proceed
    if (showSplash) {
      const splashTimeout = setTimeout(() => {
        setShowSplash(false);
      }, 30000);
      return () => clearTimeout(splashTimeout);
    }

    const timeoutId = setTimeout(() => {
      console.warn('Auth check timeout - proceeding without session');
      setIsCheckingAuth(false);
    }, 2000);

    const checkInitialSession = async () => {
      try {
        const sessionPromise = supabase.auth.getSession();
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Session check timeout')), 1500)
        );

        const { data: { session } } = await Promise.race([sessionPromise, timeoutPromise]) as any;

        if (session) {
          setIsAuthenticated(true);
          fetchProfile(session.user.id).catch(err => {
            console.error('Profile fetch failed:', err);
          });
        }
      } catch (error) {
        console.error('Error checking session:', error);
      } finally {
        clearTimeout(timeoutId);
        setIsCheckingAuth(false);
      }
    };

    checkInitialSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        setIsAuthenticated(true);
        fetchProfile(session.user.id).catch(err => {
          console.error('Profile fetch failed:', err);
        });
      } else {
        setIsAuthenticated(false);
        setUserProfile(null);
      }
    });

    return () => {
      clearTimeout(timeoutId);
      subscription.unsubscribe();
    };
  }, [showSplash]);

  const fetchProfile = async (userId: string) => {
    try {
      const [profileResult, bookingsResult, handymanResult] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        supabase.from('bookings').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
        supabase.from('handyman_profiles').select('*').eq('id', userId).maybeSingle()
      ]);

      const { data: profileData, error: profileError } = profileResult;
      const { data: handymanData, error: handymanError } = handymanResult;

      if (handymanData && !handymanError) {
        setHandymanProfile(handymanData);
        setIsHandyman(true);
        startNotificationService(userId, 'handyman');
      }

      if (profileData && !profileError) {
        setUserProfile(profileData);

        if (!handymanData) {
          const userType = profileData.user_type === 'handyman' ? 'handyman' : 'customer';
          startNotificationService(userId, userType);
        }
      } else {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const newProfileData = {
            id: user.id,
            full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
            email: user.email || '',
            phone: user.phone || '',
            city: '',
            address: '',
            country: '',
            avatar_url: user.user_metadata?.avatar_url
          };

          await supabase.from('profiles').upsert(newProfileData);
          setUserProfile(newProfileData);
        }
      }

      const { data: bookingsData, error: bookingsError } = bookingsResult;
      if (bookingsData && !bookingsError) {
        const formattedBookings: Booking[] = bookingsData.map((b) => ({
          id: b.id,
          orderNumber: b.order_number,
          serviceCategory: b.service_category,
          date: new Date(b.service_date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          }),
          time: b.service_time,
          status: b.status as 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled',
          proName: b.pro_name,
          proId: b.pro_id,
          price: b.price,
          lat: b.latitude,
          lng: b.longitude,
          address: b.address,
          rating: b.rating,
          review: b.review
        }));
        setBookings(formattedBookings);
      }
    } catch (err) {
      console.error('Profile fetch error:', err);
    }
  };


  const handleSearch = async (e?: React.FormEvent, overrideQuery?: string) => {
    e?.preventDefault();
    const query = overrideQuery || searchQuery;
    if (!query.trim()) return;

    setSelectedService(query);
    setModalState({
      isOpen: true,
      type: 'city-selection',
      title: 'Select City',
      message: 'Choose the city where you need the service'
    });
  };

  const handleCitySelect = async (city: string) => {
    setSelectedCity(city);
    setModalState((prev) => ({ ...prev, isOpen: false }));
    setLoading(true);

    try {
      setCurrentView('handyman-list');
      const foundHandymen = await fetchHandymenByServiceAndLocation(
        selectedService,
        city,
        2
      );
      setHandymen(foundHandymen);
    } catch (error) {
      console.error('Error fetching handymen:', error);
      setModalState({
        isOpen: true,
        type: 'error',
        title: 'Search Error',
        message: 'Could not find handymen. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const startVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setModalState({
        isOpen: true,
        type: 'error',
        title: 'Not Supported',
        message: 'Voice input is not supported in this browser.'
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setSearchQuery(transcript);
      handleSearch(undefined, transcript);
    };
    recognition.start();
  };

  const handleRateBooking = (booking: Booking, rating: number) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === booking.id ? { ...b, rating } : b))
    );
    setModalState({
      isOpen: true,
      type: 'success',
      title: 'Thanks for rating!',
      message: `You gave ${booking.proName} a ${rating}-star rating.`
    });
  };

  const handleSelectHandyman = (handyman: HandymanProfile) => {
    setSelectedHandyman(handyman);
    setShowAppointmentModal(true);
  };

  const handleCallHandyman = (handyman: HandymanProfile) => {
    window.location.href = `tel:${handyman.phone}`;
  };

  const handleChatHandyman = (handyman: HandymanProfile) => {
    setSelectedHandyman(handyman);
    setShowChatModal(true);
  };

  const handleScheduleAppointment = (handyman: HandymanProfile) => {
    setSelectedHandyman(handyman);
    setShowAppointmentModal(true);
  };

  const handleAppointmentSchedule = async (appointmentDate: Date, description: string) => {
    if (!selectedHandyman || !userProfile) return;

    const { data, error } = await supabase
      .from('appointments')
      .insert({
        customer_id: userProfile.id,
        handyman_id: selectedHandyman.id,
        appointment_date: appointmentDate.toISOString(),
        description,
        status: 'confirmed',
      })
      .select()
      .single();

    if (!error && data) {
      setSelectedAppointmentId(data.id);
      setModalState({
        isOpen: true,
        type: 'success',
        title: 'Success!',
        message: `Appointment scheduled with ${selectedHandyman.full_name}`,
      });
    } else {
      throw new Error('Failed to schedule appointment');
    }
  };

  const handleSessionComplete = (sessionData: { hours: number; amount: number }) => {
    setPaymentData(sessionData);
    setShowWorkSessionModal(false);
    setShowPaymentModal(true);
  };

  const handlePaymentComplete = () => {
    setModalState({
      isOpen: true,
      type: 'success',
      title: 'Payment Complete!',
      message: 'Thank you for your payment. The job has been completed.',
    });
    setPaymentData(null);
    setSelectedHandyman(null);
    setSelectedAppointmentId(null);
  };

  if (showSplash) {
    return <Splash onComplete={() => setShowSplash(false)} />;
  }

  if (isCheckingAuth) {
    return (
      <div className="h-screen flex items-center justify-center bg-white dark:bg-gray-950">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  // Track user type after login
  const [loginUserType, setLoginUserType] = useState<string | null>(null);

  if (!isAuthenticated) {
    if (authView === 'login') {
      return (
        <Login
          onLoginSuccess={() => {
            // Show user type selection after login
            setLoginUserType(null);
          }}
          onSwitchToRegister={() => setAuthView('register')}
          onSwitchToHandymanRegister={() => setAuthView('handyman-register')}
        />
      );
    } else if (authView === 'register') {
      return (
        <Registration
          onBackClick={() => setAuthView('login')}
          onRegistrationSuccess={() => {
            setIsAuthenticated(true);
            setModalState({
              isOpen: true,
              type: 'success',
              title: 'Account Created',
              message: 'Welcome to Serviceman! Your account has been created successfully.'
            });
          }}
          onSwitchToLogin={() => setAuthView('login')}
        />
      );
    } else {
      return (
        <HandymanRegistration
          onBackClick={() => setAuthView('login')}
          onRegistrationSuccess={() => {
            setIsAuthenticated(true);
            setModalState({
              isOpen: true,
              type: 'success',
              title: 'Handyman Account Created',
              message: 'Welcome to Serviceman! Your handyman profile has been created and is pending verification.'
            });
          }}
          onSwitchToLogin={() => setAuthView('login')}
        />
      );
    }
  }

  // After login, ask for user type if not set
  if (isAuthenticated && loginUserType === null) {
    // Show modal to select user type
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-950">
        <div>
          <h2 className="text-2xl font-bold mb-6 text-center">Who are you logging in as?</h2>
          <div className="flex gap-8 justify-center">
            <button
              className="px-8 py-4 rounded-xl bg-blue-600 text-white font-bold text-lg hover:bg-blue-700 transition"
              onClick={() => {
                setLoginUserType('customer');
                setIsHandyman(false);
                setCurrentView('customer-dashboard');
              }}
            >
              Customer
            </button>
            <button
              className="px-8 py-4 rounded-xl bg-orange-500 text-white font-bold text-lg hover:bg-orange-600 transition"
              onClick={() => {
                setLoginUserType('handyman');
                setIsHandyman(true);
                setCurrentView('handyman-dashboard');
              }}
            >
              Handyman
            </button>
          </div>
        </div>
      </div>
    );
  }

  const showNav = !['splash', 'signup', 'registration', 'login', 'confirmation', 'location-picker', 'provider-profile', 'handyman-list'].includes(currentView);

  return (
    <Layout
      showHeader={showNav}
      onBellClick={() => setShowNotificationPanel(true)}
      notificationCount={unreadNotifCount}
      userAvatar={userProfile?.avatar_url}
    >
      <div className="h-full flex flex-col relative bg-white dark:bg-gray-950 transition-colors duration-300">
        <Modal
          modalState={modalState}
          onClose={() => setModalState((prev) => ({ ...prev, isOpen: false }))}
          captchaInput={captchaInput}
          onCaptchaChange={setCaptchaInput}
          captchaChallenge={captchaChallenge}
          onRateBooking={handleRateBooking}
          onCitySelect={handleCitySelect}
        />

        <div className="flex-1 overflow-y-auto hide-scrollbar">


          {/* Handyman Dashboard route */}
          {(currentView === 'handyman-dashboard' || (currentView === 'home' && isHandyman && handymanProfile)) && (
            <HandymanDashboard
              handymanId={handymanProfile?.id}
              hourlyRate={handymanProfile?.hourly_rate || 0}
            />
          )}

          {/* Customer Dashboard route */}
          {(currentView === 'customer-dashboard' || (currentView === 'home' && !isHandyman)) && (
            <Home
              userProfile={userProfile}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              handleSearch={handleSearch}
              startVoiceInput={startVoiceInput}
              isRecording={isRecording}
              loading={loading}
              bookings={bookings}
              setCurrentView={setCurrentView}
              darkMode={darkMode}
              setDarkMode={setDarkMode}
              setShowNotificationPanel={setShowNotificationPanel}
              unreadNotifCount={unreadNotifCount}
              onShowPayments={() => setShowCustomerPayments(true)}
            />
          )}

          {currentView === 'handyman-list' && (
            <HandymanList
              handymen={handymen}
              serviceCategory={selectedService}
              selectedCity={selectedCity}
              onBack={() => setCurrentView('home')}
              onSelectHandyman={handleSelectHandyman}
              onCallHandyman={handleCallHandyman}
              onChatHandyman={handleChatHandyman}
              onScheduleAppointment={handleScheduleAppointment}
              loading={loading}
            />
          )}

          {showAppointmentModal && selectedHandyman && (
            <AppointmentModal
              handyman={selectedHandyman}
              onClose={() => setShowAppointmentModal(false)}
              onSchedule={handleAppointmentSchedule}
            />
          )}

          {showChatModal && selectedHandyman && userProfile && (
            <ChatModal
              handyman={selectedHandyman}
              appointmentId={selectedAppointmentId}
              currentUserId={userProfile.id}
              onClose={() => setShowChatModal(false)}
            />
          )}

          {showLocationTracking && selectedHandyman && selectedAppointmentId && (
            <LocationTracking
              appointmentId={selectedAppointmentId}
              handyman={selectedHandyman}
              onClose={() => setShowLocationTracking(false)}
            />
          )}

          {showWorkSessionModal && selectedHandyman && selectedAppointmentId && (
            <WorkSessionModal
              appointmentId={selectedAppointmentId}
              handymanId={selectedHandyman.id}
              hourlyRate={selectedHandyman.hourly_rate}
              onClose={() => setShowWorkSessionModal(false)}
              onSessionComplete={handleSessionComplete}
            />
          )}

          {showPaymentModal && selectedHandyman && paymentData && (
            <PaymentModal
              handyman={selectedHandyman}
              hoursWorked={paymentData.hours}
              totalAmount={paymentData.amount}
              onClose={() => setShowPaymentModal(false)}
              onPaymentComplete={handlePaymentComplete}
            />
          )}

          {showCustomerPayments && userProfile && (
            <CustomerPayments
              customerId={userProfile.id}
              onClose={() => setShowCustomerPayments(false)}
            />
          )}

          {currentView === 'messages' && (
            <div className="max-w-4xl mx-auto px-6 py-10 pb-32">
              <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter mb-10">
                Messages
              </h1>
              <p className="text-gray-500 dark:text-gray-400">Coming soon...</p>
            </div>
          )}

          {currentView === 'activity' && (
            <div className="max-w-4xl mx-auto px-6 py-10 pb-32">
              <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter mb-10">
                Activity
              </h1>
              {bookings.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400">No bookings yet.</p>
              ) : (
                <div className="space-y-6">
                  {bookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="bg-white dark:bg-gray-900 p-8 rounded-[40px] border border-gray-50 dark:border-gray-800 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-2xl font-black text-gray-900 dark:text-white">
                            {booking.serviceCategory}
                          </h3>
                          <p className="text-gray-500 dark:text-gray-400 mt-2">
                            {booking.date} at {booking.time}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-black text-primary italic">{booking.price}</p>
                          <span
                            className={`inline-block px-4 py-1 rounded-full text-xs font-bold mt-2 ${
                              booking.status === 'Completed'
                                ? 'bg-green-100 text-green-600'
                                : booking.status === 'Confirmed'
                                ? 'bg-blue-100 text-blue-600'
                                : 'bg-yellow-100 text-yellow-600'
                            }`}
                          >
                            {booking.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentView === 'account' && (
            <Account userProfile={userProfile} />
          )}

          {currentView === 'old-account' && (
            <div className="max-w-4xl mx-auto px-6 py-10 pb-32">
              <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter mb-10">
                Account
              </h1>
              {userProfile ? (
                <div className="bg-white dark:bg-gray-900 rounded-[40px] border border-gray-100 dark:border-gray-800 p-10 space-y-6">
                  <div className="flex items-center gap-6">
                    <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary text-4xl font-black">
                      {userProfile.full_name[0]}
                    </div>
                    <div>
                      <h2 className="text-3xl font-black text-gray-900 dark:text-white">
                        {userProfile.full_name}
                      </h2>
                      <p className="text-gray-500 dark:text-gray-400">{userProfile.email}</p>
                    </div>
                  </div>
                  <div className="pt-6 border-t border-gray-100 dark:border-gray-800">
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <p className="text-xs font-bold uppercase text-gray-400 mb-2">Phone</p>
                        <p className="text-gray-900 dark:text-white font-bold">
                          {userProfile.phone || 'Not provided'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase text-gray-400 mb-2">City</p>
                        <p className="text-gray-900 dark:text-white font-bold">
                          {userProfile.city || 'Not provided'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase text-gray-400 mb-2">Country</p>
                        <p className="text-gray-900 dark:text-white font-bold">
                          {userProfile.country || 'Not provided'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase text-gray-400 mb-2">Address</p>
                        <p className="text-gray-900 dark:text-white font-bold">
                          {userProfile.address || 'Not provided'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      clearAllCachedData();
                      supabase.auth.signOut();
                    }}
                    className="w-full mt-6 py-4 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-[24px] font-black"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="text-center py-20">
                  <p className="text-gray-500 dark:text-gray-400 mb-6">
                    Please sign in to view your account.
                  </p>
                  <button
                    onClick={() => setCurrentView('login')}
                    className="px-8 py-4 bg-primary text-white rounded-[24px] font-black"
                  >
                    Sign In
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {showNav && (
          <Navigation
            currentView={currentView}
            onNavigate={(view) => setCurrentView(view as View)}
          />
        )}
      </div>
    </Layout>
  );
}

export default App;
