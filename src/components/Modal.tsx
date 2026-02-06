import { AlertCircle, CheckCircle2, UserCheck, Star, MapPin, Search } from 'lucide-react';
import { useState } from 'react';
import { ModalState, Booking } from '../types';
import { MOCK_PROVIDERS } from '../constants';
import { COUNTRIES_DATA } from '../data/locations';

interface ModalProps {
  modalState: ModalState;
  onClose: () => void;
  onVerifyCaptcha?: () => void;
  onRateBooking?: (booking: Booking, rating: number) => void;
  onCitySelect?: (city: string) => void;
  captchaInput?: string;
  onCaptchaChange?: (value: string) => void;
  captchaChallenge?: { q: string; a: number };
}

export const Modal = ({
  modalState,
  onClose,
  onVerifyCaptcha,
  onRateBooking,
  onCitySelect,
  captchaInput = '',
  onCaptchaChange,
  captchaChallenge
}: ModalProps) => {
  const [searchTerm, setSearchTerm] = useState('');

  if (!modalState.isOpen) return null;

  if (modalState.type === 'city-selection') {
    const allCities = COUNTRIES_DATA.flatMap(country =>
      country.cities.map(city => ({ city, country: country.name, flag: country.flag }))
    ).sort((a, b) => a.city.localeCompare(b.city));

    const filteredCities = searchTerm
      ? allCities.filter(item =>
          item.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.country.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : allCities;

    return (
      <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
        <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-[40px] p-8 shadow-2xl flex flex-col max-h-[80vh]">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <MapPin size={32} />
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tighter">
                {modalState.title}
              </h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">
                {modalState.message}
              </p>
            </div>
          </div>

          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search cities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-800 border-2 border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900 rounded-[20px] py-4 pl-12 pr-6 outline-none font-bold text-gray-900 dark:text-white"
            />
          </div>

          <div className="flex-1 overflow-y-auto hide-scrollbar space-y-2">
            {filteredCities.map((item) => (
              <button
                key={`${item.city}-${item.country}`}
                onClick={() => {
                  onCitySelect?.(item.city);
                  setSearchTerm('');
                }}
                className="w-full text-left px-6 py-4 rounded-[20px] bg-gray-50 dark:bg-gray-800 hover:bg-primary/10 transition-all font-bold text-gray-900 dark:text-white hover:text-primary active:scale-[0.98] flex items-center gap-3"
              >
                <span className="text-2xl">{item.flag}</span>
                <div className="flex-1">
                  <div className="font-black">{item.city}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">{item.country}</div>
                </div>
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              onClose();
              setSearchTerm('');
            }}
            className="w-full mt-6 py-4 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-black text-lg rounded-[24px]"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (modalState.type === 'captcha' && captchaChallenge) {
    return (
      <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
        <div className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-[40px] p-10 shadow-2xl flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-3xl bg-primary/10 text-primary flex items-center justify-center mb-8">
            <UserCheck size={40} />
          </div>
          <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-3 tracking-tighter">
            {modalState.title}
          </h3>
          <div className="bg-gray-100 dark:bg-gray-800 py-6 rounded-2xl mb-4 w-full">
            <span className="text-4xl font-black text-primary tracking-widest">
              {captchaChallenge.q} = ?
            </span>
          </div>
          <input
            type="number"
            className="w-full bg-gray-50 dark:bg-gray-800 border-2 border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900 rounded-[24px] py-5 px-8 outline-none font-black text-2xl text-center text-gray-900 dark:text-white"
            value={captchaInput}
            onChange={(e) => onCaptchaChange?.(e.target.value)}
          />
          <button
            onClick={onVerifyCaptcha}
            className="w-full py-5 bg-primary text-white font-black text-lg rounded-[24px] mt-8"
          >
            Verify
          </button>
        </div>
      </div>
    );
  }

  if (modalState.type === 'rating' && modalState.data) {
    const booking = modalState.data as Booking;
    return (
      <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
        <div className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-[40px] p-10 shadow-2xl flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white dark:border-gray-800 shadow-xl mb-6">
            <img
              src={MOCK_PROVIDERS.find((p) => p.name === booking.proName)?.avatar}
              className="w-full h-full object-cover"
              alt={booking.proName}
            />
          </div>
          <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2 tracking-tighter">
            Rate {booking.proName}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 font-medium mb-8 text-sm">
            How was the {booking.serviceCategory} service?
          </p>
          <div className="flex gap-2 mb-10">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => onRateBooking?.(booking, star)}
                className="w-12 h-12 flex items-center justify-center text-gray-200 hover:text-yellow-400 transition-colors"
              >
                <Star
                  size={32}
                  fill={booking.rating && booking.rating >= star ? 'currentColor' : 'none'}
                  className={booking.rating && booking.rating >= star ? 'text-yellow-400' : ''}
                />
              </button>
            ))}
          </div>
          <button
            onClick={onClose}
            className="w-full py-5 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-black text-lg rounded-[24px]"
          >
            Skip
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-[40px] p-10 shadow-2xl flex flex-col items-center text-center">
        <div
          className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-8 ${
            modalState.type === 'error'
              ? 'bg-red-50 dark:bg-red-900/20 text-red-500'
              : 'bg-green-50 dark:bg-green-900/20 text-green-500'
          }`}
        >
          {modalState.type === 'error' ? <AlertCircle size={40} /> : <CheckCircle2 size={40} />}
        </div>
        <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-3 tracking-tighter">
          {modalState.title}
        </h3>
        <p className="text-gray-500 dark:text-gray-400 font-medium mb-10">{modalState.message}</p>
        <button
          onClick={onClose}
          className="w-full py-5 bg-primary text-white font-black text-lg rounded-[24px]"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
};
