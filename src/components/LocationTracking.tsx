import { useState, useEffect } from 'react';
import { MapPin, Navigation, X, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { HandymanProfile } from '../types';

interface LocationTrackingProps {
  appointmentId: string;
  handyman: HandymanProfile;
  onClose: () => void;
}

interface LocationData {
  latitude: number;
  longitude: number;
  updated_at: string;
}

export const LocationTracking = ({ appointmentId, handyman, onClose }: LocationTrackingProps) => {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasArrived, setHasArrived] = useState(false);

  useEffect(() => {
    loadLocation();
    const subscription = subscribeToLocationUpdates();

    return () => {
      subscription.unsubscribe();
    };
  }, [appointmentId]);

  const loadLocation = async () => {
    const { data, error } = await supabase
      .from('location_tracking')
      .select('latitude, longitude, updated_at')
      .eq('appointment_id', appointmentId)
      .eq('is_active', true)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      setLocation(data);
    }
    setIsLoading(false);
  };

  const subscribeToLocationUpdates = () => {
    const channel = supabase
      .channel(`location:${appointmentId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'location_tracking',
          filter: `appointment_id=eq.${appointmentId}`,
        },
        (payload) => {
          if (payload.new && 'latitude' in payload.new) {
            setLocation({
              latitude: payload.new.latitude as number,
              longitude: payload.new.longitude as number,
              updated_at: payload.new.updated_at as string,
            });
          }
        }
      )
      .subscribe();

    return channel;
  };

  const getMapUrl = () => {
    if (!location) return '';
    return `https://www.google.com/maps?q=${location.latitude},${location.longitude}&output=embed`;
  };

  const openInMaps = () => {
    if (!location) return;
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${location.latitude},${location.longitude}`,
      '_blank'
    );
  };

  const formatTimeAgo = (timestamp: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(timestamp).getTime()) / 1000);
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    return `${Math.floor(seconds / 3600)} hours ago`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-gray-900 rounded-[32px] p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-in zoom-in duration-300">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">
              Live Location Tracking
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {handyman.full_name} is on the way
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-3 bg-gray-100 dark:bg-gray-800 rounded-2xl text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all active:scale-90"
          >
            <X size={24} />
          </button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={40} className="animate-spin text-primary" />
          </div>
        ) : !location ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <MapPin size={40} className="text-gray-400" />
            </div>
            <h3 className="text-xl font-black text-gray-900 dark:text-white mb-3">
              Location Not Available
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              The handyman hasn't started tracking their location yet.
            </p>
          </div>
        ) : (
          <>
            {hasArrived && (
              <div className="mb-6 p-6 bg-green-50 dark:bg-green-900/20 border-2 border-green-500 rounded-[24px] flex items-center gap-4">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                  <MapPin size={24} className="text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-green-700 dark:text-green-300">
                    Handyman Has Arrived!
                  </h3>
                  <p className="text-sm text-green-600 dark:text-green-400">
                    {handyman.full_name} is now at your location
                  </p>
                </div>
              </div>
            )}

            <div className="relative rounded-[24px] overflow-hidden border-4 border-gray-200 dark:border-gray-800 mb-6" style={{ height: '400px' }}>
              <iframe
                src={getMapUrl()}
                className="w-full h-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="absolute top-4 left-4 bg-white dark:bg-gray-900 px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm font-bold text-gray-900 dark:text-white">
                  Live
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-50 dark:bg-gray-800 rounded-[24px] p-6">
                <p className="text-xs font-black uppercase text-gray-500 dark:text-gray-400 tracking-wider mb-2">
                  Handyman
                </p>
                <p className="text-lg font-black text-gray-900 dark:text-white">
                  {handyman.full_name}
                </p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-[24px] p-6">
                <p className="text-xs font-black uppercase text-gray-500 dark:text-gray-400 tracking-wider mb-2">
                  Last Updated
                </p>
                <p className="text-lg font-black text-gray-900 dark:text-white">
                  {formatTimeAgo(location.updated_at)}
                </p>
              </div>
            </div>

            <button
              onClick={openInMaps}
              className="w-full bg-primary text-white py-5 rounded-[24px] font-black text-lg shadow-xl hover:shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-3"
            >
              <Navigation size={24} />
              Open in Google Maps
            </button>

            {!hasArrived && (
              <button
                onClick={() => setHasArrived(true)}
                className="w-full mt-3 bg-green-500 text-white py-5 rounded-[24px] font-black text-lg shadow-xl hover:shadow-2xl active:scale-95 transition-all"
              >
                Mark as Arrived
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
