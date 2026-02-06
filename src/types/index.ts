export enum ServiceCategory {
  PLUMBING = 'Plumbing',
  ELECTRICAL = 'Electrical',
  CLEANING = 'Cleaning',
  PAINTING = 'Painting',
  ASSEMBLY = 'Assembly',
  REPAIR = 'General Repair'
}

export interface ServiceProvider {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  reviewCount: number;
  skills: string[];
  bio: string;
  hourlyRate: string;
  availability: string;
}

export interface Service {
  id: string;
  name: string;
  category: ServiceCategory;
  priceEstimate: string;
  icon: string;
  description: string;
}

export interface UserLocation {
  lat: number;
  lng: number;
  address?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface Booking {
  id: string;
  orderNumber: string;
  serviceCategory: string;
  date: string;
  time: string;
  status: 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';
  proName: string;
  proId?: string;
  price: string;
  lat?: number;
  lng?: number;
  address?: string;
  rating?: number;
  review?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export interface UserProfile {
  id: string;
  first_name: string;
  last_name: string;
  full_name?: string;
  phone: string;
  city: string;
  address: string;
  country: string;
  email: string;
  avatar_url?: string;
  latitude?: number;
  longitude?: number;
  user_type?: 'customer' | 'handyman';
}

export interface HandymanProfile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  specialties: string[];
  years_experience: number;
  hourly_rate: number;
  bio: string;
  avatar_url?: string;
  is_verified: boolean;
  is_available: boolean;
  rating: number;
  total_jobs: number;
  latitude?: number;
  longitude?: number;
  distance?: number;
}

export interface ModalState {
  isOpen: boolean;
  type: 'error' | 'success' | 'captcha' | 'rating' | 'city-selection';
  title: string;
  message: string;
  data?: unknown;
}

export type View = 'splash' | 'signup' | 'registration' | 'login' | 'home' | 'activity' | 'account' | 'diagnostics' | 'location-picker' | 'confirmation' | 'messages' | 'provider-profile' | 'handyman-list';
