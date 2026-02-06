import { ArrowLeft, MapPin, Star, Clock, DollarSign, Briefcase, Award, Phone, MessageCircle, Calendar } from 'lucide-react';
import { HandymanProfile } from '../types';

interface HandymanListProps {
  handymen: HandymanProfile[];
  serviceCategory: string;
  selectedCity: string;
  onBack: () => void;
  onSelectHandyman: (handyman: HandymanProfile) => void;
  onCallHandyman: (handyman: HandymanProfile) => void;
  onChatHandyman: (handyman: HandymanProfile) => void;
  onScheduleAppointment: (handyman: HandymanProfile) => void;
  loading: boolean;
}

export const HandymanList = ({
  handymen,
  serviceCategory,
  selectedCity,
  onBack,
  onSelectHandyman,
  onCallHandyman,
  onChatHandyman,
  onScheduleAppointment,
  loading
}: HandymanListProps) => {
  return (
    <div className="max-w-7xl mx-auto px-6 py-10 animate-in fade-in duration-500 pb-32">
      <div className="flex items-center gap-4 mb-10">
        <button
          onClick={onBack}
          className="p-4 bg-gray-100 dark:bg-gray-800 rounded-2xl text-gray-600 dark:text-gray-400 transition-all hover:bg-primary/10 hover:text-primary active:scale-90"
        >
          <ArrowLeft size={24} />
        </button>
        <div>
          <p className="text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.25em] text-[10px] mb-2">
            Available Handymen
          </p>
          <h1 className="text-5xl font-black text-gray-900 dark:text-white leading-tight tracking-tighter">
            <span className="text-primary italic">{serviceCategory}</span> Experts
          </h1>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 font-medium">Finding handymen near you...</p>
          </div>
        </div>
      ) : handymen.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <MapPin size={40} className="text-gray-400" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-3">
            No Handymen Available
          </h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
            We couldn't find any verified handymen specializing in {serviceCategory} in {selectedCity}. Try selecting a different city or check back later.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {handymen.map((handyman) => (
            <div
              key={handyman.id}
              className="bg-white dark:bg-gray-900 rounded-[32px] border-2 border-gray-100 dark:border-gray-800 p-8 text-left transition-all hover:border-primary/30 hover:shadow-lg group"
            >
              <div className="flex items-start gap-6 mb-6">
                <div className="relative">
                  {handyman.avatar_url ? (
                    <img
                      src={handyman.avatar_url}
                      alt={handyman.full_name}
                      className="w-20 h-20 rounded-2xl object-cover"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center text-primary text-3xl font-black">
                      {handyman.full_name[0]}
                    </div>
                  )}
                  {handyman.is_verified && (
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <Award size={16} className="text-white" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-1 group-hover:text-primary transition-colors">
                    {handyman.full_name}
                  </h3>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1 text-amber-500 font-bold">
                      <Star size={16} fill="currentColor" />
                      <span>{handyman.rating.toFixed(1)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400 font-medium">
                      <MapPin size={16} />
                      <span>{handyman.city}</span>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-6 line-clamp-2">
                {handyman.bio || 'Professional handyman ready to help with your needs.'}
              </p>

              <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-primary font-bold text-lg mb-1">
                    <DollarSign size={18} />
                    <span>${handyman.hourly_rate}</span>
                  </div>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wider font-bold">
                    Per Hour
                  </p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-primary font-bold text-lg mb-1">
                    <Briefcase size={18} />
                    <span>{handyman.total_jobs}</span>
                  </div>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wider font-bold">
                    Jobs Done
                  </p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-primary font-bold text-lg mb-1">
                    <Clock size={18} />
                    <span>{handyman.years_experience}y</span>
                  </div>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wider font-bold">
                    Experience
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {handyman.specialties.map((specialty) => (
                  <span
                    key={specialty}
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      specialty === serviceCategory
                        ? 'bg-primary/10 text-primary'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {specialty}
                  </span>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCallHandyman(handyman);
                  }}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-green-500 hover:bg-green-600 text-white rounded-2xl font-bold text-sm transition-all active:scale-95"
                >
                  <Phone size={18} />
                  Call
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onChatHandyman(handyman);
                  }}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-2xl font-bold text-sm transition-all active:scale-95"
                >
                  <MessageCircle size={18} />
                  Chat
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onScheduleAppointment(handyman);
                  }}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-primary hover:bg-primary/90 text-white rounded-2xl font-bold text-sm transition-all active:scale-95"
                >
                  <Calendar size={18} />
                  Book
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
