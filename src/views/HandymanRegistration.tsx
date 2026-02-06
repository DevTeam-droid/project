import { useState, useEffect } from 'react';
import { ChevronLeft, AlertCircle, Loader2, Lock, DollarSign, Briefcase } from 'lucide-react';
import { COUNTRIES_DATA, Country, detectCountryByCoordinates, getCountryByCode } from '../data/locations';
import { CATEGORIES } from '../constants';
import { supabase } from '../lib/supabase';

interface HandymanFormData {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
  address: string;
  city: string;
  country: string;
  specialties: string[];
  yearsExperience: string;
  hourlyRate: string;
  bio: string;
}

interface HandymanRegistrationProps {
  onBackClick?: () => void;
  onRegistrationSuccess: () => void;
  onSwitchToLogin: () => void;
}

export const HandymanRegistration = ({ onBackClick, onRegistrationSuccess, onSwitchToLogin }: HandymanRegistrationProps) => {
  const [formData, setFormData] = useState<HandymanFormData>({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    address: '',
    city: '',
    country: '',
    specialties: [],
    yearsExperience: '',
    hourlyRate: '',
    bio: ''
  });

  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [detectedCountry, setDetectedCountry] = useState<Country | null>(null);
  const [availableCities, setAvailableCities] = useState<string[]>([]);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState('');

  useEffect(() => {
    detectUserLocation();
  }, []);

  const detectUserLocation = async () => {
    setIsLoadingLocation(true);
    try {
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            const country = await detectCountryByCoordinates(latitude, longitude);

            if (country) {
              setDetectedCountry(country);
              setSelectedCountry(country);
              setFormData((prev) => ({
                ...prev,
                country: country.code
              }));
              setAvailableCities(country.cities);
            } else {
              setAvailableCities(COUNTRIES_DATA[0]?.cities || []);
            }
            setIsLoadingLocation(false);
          },
          () => {
            setAvailableCities(COUNTRIES_DATA[0]?.cities || []);
            setIsLoadingLocation(false);
          }
        );
      } else {
        setAvailableCities(COUNTRIES_DATA[0]?.cities || []);
        setIsLoadingLocation(false);
      }
    } catch (error) {
      console.error('Location detection error:', error);
      setAvailableCities(COUNTRIES_DATA[0]?.cities || []);
      setIsLoadingLocation(false);
    }
  };

  const handleCountryChange = (countryCode: string) => {
    const country = getCountryByCode(countryCode);
    if (country) {
      setSelectedCountry(country);
      setFormData((prev) => ({
        ...prev,
        country: countryCode,
        city: ''
      }));
      setAvailableCities(country.cities);
    }
  };

  const formatPhoneNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{0,3})(\d{0,3})(\d{0,4})$/);
    if (!match) return value;
    let formatted = match[1];
    if (match[2]) formatted += ` ${match[2]}`;
    if (match[3]) formatted += `-${match[3]}`;
    return formatted;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    if (formatted.length <= 13) {
      setFormData({ ...formData, phone: formatted });
    }
  };

  const handleSpecialtyToggle = (specialty: string) => {
    setFormData((prev) => {
      const newSpecialties = prev.specialties.includes(specialty)
        ? prev.specialties.filter((s) => s !== specialty)
        : [...prev.specialties, specialty];
      return { ...prev, specialties: newSpecialties };
    });
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.city) newErrors.city = 'City is required';
    if (!formData.country) newErrors.country = 'Country is required';
    if (formData.specialties.length === 0) newErrors.specialties = 'Select at least one specialty';
    if (!formData.yearsExperience) {
      newErrors.yearsExperience = 'Years of experience is required';
    } else if (parseInt(formData.yearsExperience) < 0) {
      newErrors.yearsExperience = 'Must be a positive number';
    }
    if (!formData.hourlyRate) {
      newErrors.hourlyRate = 'Hourly rate is required';
    } else if (parseFloat(formData.hourlyRate) <= 0) {
      newErrors.hourlyRate = 'Must be greater than 0';
    }
    if (!formData.bio.trim()) {
      newErrors.bio = 'Bio is required';
    } else if (formData.bio.trim().length < 50) {
      newErrors.bio = 'Bio must be at least 50 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email.trim(),
        password: formData.password,
      });

      if (authError) {
        setGeneralError(authError.message);
        setIsSubmitting(false);
        return;
      }

      if (authData.user) {
        const { error: profileError } = await supabase.from('profiles').insert({
          id: authData.user.id,
          first_name: formData.firstName.trim(),
          last_name: formData.lastName.trim(),
          email: formData.email.trim(),
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          country: selectedCountry?.name || formData.country,
          user_type: 'handyman',
        });

        if (profileError) {
          setGeneralError('Account created but profile setup failed. Please contact support.');
          setIsSubmitting(false);
          return;
        }

        const { error: handymanError } = await supabase.from('handyman_profiles').insert({
          id: authData.user.id,
          first_name: formData.firstName.trim(),
          last_name: formData.lastName.trim(),
          full_name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
          email: formData.email.trim(),
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          country: selectedCountry?.name || formData.country,
          specialties: formData.specialties,
          years_experience: parseInt(formData.yearsExperience),
          hourly_rate: parseFloat(formData.hourlyRate),
          bio: formData.bio.trim(),
          is_verified: false,
          is_available: true,
        });

        if (handymanError) {
          setGeneralError('Account created but handyman profile setup failed. Please contact support.');
          setIsSubmitting(false);
          return;
        }

        onRegistrationSuccess();
      }
    } catch (error) {
      setGeneralError('An unexpected error occurred. Please try again.');
      setIsSubmitting(false);
    }
  };

  const phoneDialCode = selectedCountry?.dialCode || '+1';
  const countryFlag = selectedCountry?.flag || '🌍';

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col p-8 animate-in slide-in-from-right duration-500 overflow-y-auto">
      <div className="max-w-2xl mx-auto w-full pb-20">
        <button
          onClick={onBackClick}
          className="mb-10 p-4 bg-gray-50 dark:bg-gray-800 rounded-full dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 transition-all active:scale-90"
        >
          <ChevronLeft size={28} />
        </button>

        <div className="mb-12">
          <h1 className="text-5xl font-black text-gray-900 dark:text-white tracking-tighter mb-2">
            Join as a <span className="text-primary italic">Handyman</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 font-medium">
            Create your professional profile and start connecting with customers
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {generalError && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-[20px] flex items-start gap-3">
              <AlertCircle size={20} className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-600 dark:text-red-400 text-sm font-bold">{generalError}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
                First Name
              </label>
              <input
                type="text"
                placeholder="John"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className={`w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] px-6 py-4 outline-none font-medium text-lg border-2 transition-all dark:text-white placeholder-gray-400 ${
                  errors.firstName
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900'
                }`}
              />
              {errors.firstName && (
                <p className="text-red-500 text-xs font-bold mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.firstName}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
                Last Name
              </label>
              <input
                type="text"
                placeholder="Doe"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className={`w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] px-6 py-4 outline-none font-medium text-lg border-2 transition-all dark:text-white placeholder-gray-400 ${
                  errors.lastName
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900'
                }`}
              />
              {errors.lastName && (
                <p className="text-red-500 text-xs font-bold mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.lastName}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
              Email Address
            </label>
            <input
              type="email"
              placeholder="john@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={`w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] px-6 py-4 outline-none font-medium text-lg border-2 transition-all dark:text-white placeholder-gray-400 ${
                errors.email
                  ? 'border-red-500 focus:border-red-600'
                  : 'border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900'
              }`}
            />
            {errors.email && (
              <p className="text-red-500 text-xs font-bold mt-1 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.email}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={20}
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  disabled={isSubmitting}
                  className={`w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] pl-14 pr-6 py-4 outline-none font-medium text-lg border-2 transition-all dark:text-white placeholder-gray-400 ${
                    errors.password
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900'
                  } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs font-bold mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.password}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <Lock
                  size={20}
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  disabled={isSubmitting}
                  className={`w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] pl-14 pr-6 py-4 outline-none font-medium text-lg border-2 transition-all dark:text-white placeholder-gray-400 ${
                    errors.confirmPassword
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900'
                  } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
              </div>
              {errors.confirmPassword && (
                <p className="text-red-500 text-xs font-bold mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
              Phone Number
            </label>
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 px-5 py-4 bg-gray-50 dark:bg-gray-800 rounded-[24px] flex items-center gap-2 border-2 border-transparent">
                <span className="text-2xl">{countryFlag}</span>
                <span className="font-black text-gray-700 dark:text-gray-300">{phoneDialCode}</span>
              </div>
              <input
                type="tel"
                placeholder="123 456-7890"
                value={formData.phone}
                onChange={handlePhoneChange}
                className={`flex-1 bg-gray-50 dark:bg-gray-800 rounded-[24px] px-6 py-4 outline-none font-medium text-lg border-2 transition-all dark:text-white placeholder-gray-400 ${
                  errors.phone
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900'
                }`}
              />
            </div>
            {errors.phone && (
              <p className="text-red-500 text-xs font-bold mt-1 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.phone}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
              Address
            </label>
            <input
              type="text"
              placeholder="123 Main Street"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className={`w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] px-6 py-4 outline-none font-medium text-lg border-2 transition-all dark:text-white placeholder-gray-400 ${
                errors.address
                  ? 'border-red-500 focus:border-red-600'
                  : 'border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900'
              }`}
            />
            {errors.address && (
              <p className="text-red-500 text-xs font-bold mt-1 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.address}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
                Country
              </label>
              <div className="relative">
                <select
                  value={formData.country}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className={`w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] px-6 py-4 outline-none font-medium text-lg border-2 transition-all dark:text-white appearance-none cursor-pointer ${
                    errors.country
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900'
                  }`}
                >
                  <option value="">Select a country</option>
                  {COUNTRIES_DATA.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.flag} {country.name}
                    </option>
                  ))}
                </select>
                <span className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  ▼
                </span>
              </div>
              {isLoadingLocation && (
                <p className="text-xs text-primary font-bold mt-2">
                  Detecting your location...
                </p>
              )}
              {detectedCountry && !isLoadingLocation && (
                <p className="text-xs text-green-600 dark:text-green-400 font-bold mt-2">
                  Location detected: {detectedCountry.flag} {detectedCountry.name}
                </p>
              )}
              {errors.country && (
                <p className="text-red-500 text-xs font-bold mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.country}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
                City
              </label>
              <div className="relative">
                <select
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  disabled={!selectedCountry}
                  className={`w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] px-6 py-4 outline-none font-medium text-lg border-2 transition-all dark:text-white appearance-none cursor-pointer ${
                    !selectedCountry ? 'opacity-50 cursor-not-allowed' : ''
                  } ${
                    errors.city
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900'
                  }`}
                >
                  <option value="">Select a city</option>
                  {availableCities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                <span className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  ▼
                </span>
              </div>
              {errors.city && (
                <p className="text-red-500 text-xs font-bold mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.city}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-3">
              Specialties (Select at least one)
            </label>
            <div className="grid grid-cols-2 gap-3">
              {CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleSpecialtyToggle(category.name)}
                  className={`p-4 rounded-[20px] border-2 transition-all text-left ${
                    formData.specialties.includes(category.name)
                      ? 'border-primary bg-primary/10'
                      : 'border-gray-200 dark:border-gray-700 hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{category.icon}</span>
                    <span className="font-black text-gray-900 dark:text-white">
                      {category.name}
                    </span>
                  </div>
                </button>
              ))}
            </div>
            {errors.specialties && (
              <p className="text-red-500 text-xs font-bold mt-2 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.specialties}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
                Years of Experience
              </label>
              <div className="relative">
                <Briefcase
                  size={20}
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="number"
                  placeholder="5"
                  min="0"
                  value={formData.yearsExperience}
                  onChange={(e) => setFormData({ ...formData, yearsExperience: e.target.value })}
                  className={`w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] pl-14 pr-6 py-4 outline-none font-medium text-lg border-2 transition-all dark:text-white placeholder-gray-400 ${
                    errors.yearsExperience
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900'
                  }`}
                />
              </div>
              {errors.yearsExperience && (
                <p className="text-red-500 text-xs font-bold mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.yearsExperience}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
                Hourly Rate
              </label>
              <div className="relative">
                <DollarSign
                  size={20}
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="number"
                  placeholder="50"
                  min="0"
                  step="0.01"
                  value={formData.hourlyRate}
                  onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })}
                  className={`w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] pl-14 pr-6 py-4 outline-none font-medium text-lg border-2 transition-all dark:text-white placeholder-gray-400 ${
                    errors.hourlyRate
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900'
                  }`}
                />
              </div>
              {errors.hourlyRate && (
                <p className="text-red-500 text-xs font-bold mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.hourlyRate}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-widest mb-2">
              Professional Bio (minimum 50 characters)
            </label>
            <textarea
              placeholder="Tell customers about your experience, skills, and what makes you a great handyman..."
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              rows={4}
              className={`w-full bg-gray-50 dark:bg-gray-800 rounded-[24px] px-6 py-4 outline-none font-medium text-lg border-2 transition-all dark:text-white placeholder-gray-400 resize-none ${
                errors.bio
                  ? 'border-red-500 focus:border-red-600'
                  : 'border-transparent focus:border-primary focus:bg-white dark:focus:bg-gray-900'
              }`}
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {formData.bio.length} / 50 characters minimum
            </p>
            {errors.bio && (
              <p className="text-red-500 text-xs font-bold mt-1 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.bio}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary text-white py-6 rounded-[28px] font-black text-xl shadow-xl hover:shadow-2xl active:scale-95 transition-all mt-8 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={24} className="animate-spin" />
                Creating Account...
              </>
            ) : (
              'Create Handyman Account'
            )}
          </button>

          <p className="text-xs text-gray-500 dark:text-gray-400 text-center font-medium">
            Your profile will be reviewed by our team before going live
          </p>
        </form>

        <div className="mt-8 text-center">
          <p className="text-gray-600 dark:text-gray-400 font-medium">
            Already have an account?{' '}
            <button
              onClick={onSwitchToLogin}
              disabled={isSubmitting}
              className="text-primary font-black hover:underline transition-all disabled:opacity-50"
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
