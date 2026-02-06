import { supabase } from '../lib/supabase';
import { HandymanProfile } from '../types';

export async function fetchHandymenByServiceAndLocation(
  serviceCategory: string,
  city: string,
  radiusKm: number = 2
): Promise<HandymanProfile[]> {
  try {
    const { data, error } = await supabase
      .from('handyman_profiles')
      .select('*')
      .eq('is_available', true)
      .eq('city', city);

    if (error) {
      console.error('Error fetching handymen:', error);
      return [];
    }

    if (!data) return [];

    const filteredHandymen = data
      .filter((handyman) => {
        if (!handyman.specialties || !Array.isArray(handyman.specialties)) return false;

        const searchCategory = serviceCategory.toLowerCase().trim();

        return handyman.specialties.some((specialty: string) =>
          specialty.toLowerCase().includes(searchCategory) ||
          searchCategory.includes(specialty.toLowerCase())
        );
      })
      .map((handyman) => ({
        id: handyman.id,
        full_name: handyman.full_name,
        email: handyman.email,
        phone: handyman.phone,
        address: handyman.address || '',
        city: handyman.city,
        country: handyman.country || '',
        specialties: handyman.specialties || [],
        years_experience: handyman.years_experience || 0,
        hourly_rate: handyman.hourly_rate || 0,
        bio: handyman.bio || '',
        is_verified: handyman.is_verified,
        is_available: handyman.is_available,
        rating: handyman.rating || 0,
        total_jobs: handyman.total_jobs || 0,
        avatar_url: handyman.avatar_url || '',
        latitude: handyman.latitude,
        longitude: handyman.longitude,
        distance: 0
      } as HandymanProfile))
      .sort((a, b) => (b.rating || 0) - (a.rating || 0));

    return filteredHandymen;
  } catch (err) {
    console.error('Error in fetchHandymenByServiceAndLocation:', err);
    return [];
  }
}

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return distance;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}
