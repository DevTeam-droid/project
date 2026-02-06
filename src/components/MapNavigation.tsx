import { X, Navigation, MapPin, ExternalLink } from 'lucide-react';

interface MapNavigationProps {
  destination: {
    lat: number;
    lng: number;
    address: string;
  };
  customerName: string;
  onClose: () => void;
}

export const MapNavigation = ({ destination, customerName, onClose }: MapNavigationProps) => {
  const openGoogleMaps = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${destination.lat},${destination.lng}`;
    window.open(url, '_blank');
  };

  const openAppleMaps = () => {
    const url = `http://maps.apple.com/?daddr=${destination.lat},${destination.lng}`;
    window.open(url, '_blank');
  };

  const openWaze = () => {
    const url = `https://www.waze.com/ul?ll=${destination.lat},${destination.lng}&navigate=yes`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-6 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-900 rounded-[32px] w-full max-w-2xl shadow-2xl border border-gray-200 dark:border-gray-800 animate-in zoom-in duration-200">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
          <div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight mb-1">
              Navigate to Customer
            </h2>
            <p className="text-gray-500 dark:text-gray-400 font-medium">
              Choose your preferred navigation app
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-[12px] transition-all"
          >
            <X size={24} className="text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        <div className="p-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-[24px] p-6 mb-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 bg-blue-600 rounded-[18px] flex items-center justify-center flex-shrink-0">
                <MapPin size={28} className="text-white" strokeWidth={2.5} />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-1">
                  {customerName}
                </h3>
                <p className="text-gray-700 dark:text-gray-300 font-medium leading-relaxed">
                  {destination.address || `${destination.lat}, ${destination.lng}`}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <button
              onClick={openGoogleMaps}
              className="w-full bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-blue-600 dark:hover:border-blue-500 rounded-[20px] p-5 transition-all active:scale-95 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-[16px] flex items-center justify-center">
                    <Navigation size={24} className="text-red-600 dark:text-red-400" />
                  </div>
                  <div className="text-left">
                    <p className="font-black text-lg text-gray-900 dark:text-white">Google Maps</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Open in Google Maps</p>
                  </div>
                </div>
                <ExternalLink size={20} className="text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
              </div>
            </button>

            <button
              onClick={openAppleMaps}
              className="w-full bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-blue-600 dark:hover:border-blue-500 rounded-[20px] p-5 transition-all active:scale-95 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-[16px] flex items-center justify-center">
                    <Navigation size={24} className="text-gray-600 dark:text-gray-300" />
                  </div>
                  <div className="text-left">
                    <p className="font-black text-lg text-gray-900 dark:text-white">Apple Maps</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Open in Apple Maps</p>
                  </div>
                </div>
                <ExternalLink size={20} className="text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
              </div>
            </button>

            <button
              onClick={openWaze}
              className="w-full bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-blue-600 dark:hover:border-blue-500 rounded-[20px] p-5 transition-all active:scale-95 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-[16px] flex items-center justify-center">
                    <Navigation size={24} className="text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="text-left">
                    <p className="font-black text-lg text-gray-900 dark:text-white">Waze</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Open in Waze</p>
                  </div>
                </div>
                <ExternalLink size={20} className="text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
              </div>
            </button>
          </div>

          <button
            onClick={onClose}
            className="w-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white py-4 rounded-[20px] font-bold text-lg transition-all active:scale-95"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
