import { ServiceCategory } from '../types';

export const CATEGORIES = [
  { id: ServiceCategory.PLUMBING, name: 'Plumbing', icon: '🚰', color: 'bg-blue-50 dark:bg-blue-900/20', desc: 'Leaky pipes, faucet repairs, and drain cleaning.' },
  { id: ServiceCategory.ELECTRICAL, name: 'Electrical', icon: '⚡', color: 'bg-yellow-50 dark:bg-yellow-900/20', desc: 'Wiring, outlet installation, and lighting fixes.' },
  { id: ServiceCategory.CLEANING, name: 'Cleaning', icon: '🧹', color: 'bg-green-50 dark:bg-green-900/20', desc: 'Deep home cleaning and specialized sanitization.' },
  { id: ServiceCategory.PAINTING, name: 'Painting', icon: '🎨', color: 'bg-pink-50 dark:bg-pink-900/20', desc: 'Interior walls, trim, and professional finishes.' },
  { id: ServiceCategory.ASSEMBLY, name: 'Assembly', icon: '🪑', color: 'bg-purple-50 dark:bg-purple-900/20', desc: 'Furniture assembly and equipment setup.' },
  { id: ServiceCategory.REPAIR, name: 'General Repair', icon: '🛠️', color: 'bg-gray-50 dark:bg-gray-800/40', desc: 'Everything else from drywall to door hinges.' },
];

export const COUNTRIES = [
  { name: 'United States', code: 'US', flag: '🇺🇸', dialCode: '+1' },
  { name: 'United Kingdom', code: 'GB', flag: '🇬🇧', dialCode: '+44' },
  { name: 'Nigeria', code: 'NG', flag: '🇳🇬', dialCode: '+234' },
  { name: 'Estonia', code: 'EE', flag: '🇪🇪', dialCode: '+372' },
  { name: 'Germany', code: 'DE', flag: '🇩🇪', dialCode: '+49' },
  { name: 'France', code: 'FR', flag: '🇫🇷', dialCode: '+33' },
  { name: 'Canada', code: 'CA', flag: '🇨🇦', dialCode: '+1' },
  { name: 'Australia', code: 'AU', flag: '🇦🇺', dialCode: '+61' },
  { name: 'India', code: 'IN', flag: '🇮🇳', dialCode: '+91' },
  { name: 'South Africa', code: 'ZA', flag: '🇿🇦', dialCode: '+27' },
  { name: 'Kenya', code: 'KE', flag: '🇰🇪', dialCode: '+254' },
  { name: 'United Arab Emirates', code: 'AE', flag: '🇦🇪', dialCode: '+971' },
];

export const MOCK_PROVIDERS = [
  {
    id: 'pro-1',
    name: 'Marcus Rodriguez',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    rating: 4.9,
    reviewCount: 128,
    skills: ['Plumbing', 'Drain Cleaning', 'Heating'],
    bio: 'Professional plumber with over 10 years of experience. Certified in residential and commercial maintenance.',
    hourlyRate: '$65',
    availability: 'Available today'
  },
  {
    id: 'pro-2',
    name: 'Sarah Chen',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
    rating: 5.0,
    reviewCount: 45,
    skills: ['Electrical', 'Lighting', 'Smart Home'],
    bio: 'Electrical engineer turned smart home specialist. Expert in lighting design and safe wiring.',
    hourlyRate: '$80',
    availability: 'Next available: tomorrow'
  }
];
