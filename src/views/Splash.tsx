import { useEffect, useState } from 'react';
import { Wrench, Hammer, Drill, Sparkles } from 'lucide-react';

interface SplashProps {
  onComplete: () => void;
}

export const Splash = ({ onComplete }: SplashProps) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 100);
          return 100;
        }
        return prev + 5;
      });
    }, 20);

    return () => clearInterval(interval);
  }, [onComplete]);

  const icons = [
    { Icon: Wrench, delay: 0 },
    { Icon: Hammer, delay: 200 },
    { Icon: Drill, delay: 400 },
  ];

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-primary via-primary/90 to-blue-600 flex flex-col items-center justify-center z-50">
      <div className="text-center animate-in fade-in zoom-in duration-700">
        <div className="flex items-center justify-center gap-3 mb-8">
          {icons.map(({ Icon, delay }, index) => (
            <div
              key={index}
              className="animate-bounce"
              style={{
                animationDelay: `${delay}ms`,
                animationDuration: '1.5s',
              }}
            >
              <Icon size={48} className="text-white drop-shadow-2xl" strokeWidth={2.5} />
            </div>
          ))}
        </div>

        <h1 className="text-6xl font-black text-white mb-3 tracking-tighter drop-shadow-lg">
          Serviceman
        </h1>

        <div className="flex items-center justify-center gap-2 mb-12">
          <Sparkles size={20} className="text-yellow-300 animate-pulse" />
          <p className="text-xl text-white/90 font-bold tracking-wide">
            Your Home Repair Expert
          </p>
          <Sparkles size={20} className="text-yellow-300 animate-pulse" />
        </div>

        <div className="w-64 h-2 bg-white/20 rounded-full overflow-hidden backdrop-blur-sm">
          <div
            className="h-full bg-white rounded-full transition-all duration-300 ease-out shadow-lg"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="text-white/70 font-medium mt-6 text-sm">
          Loading your experience...
        </p>
      </div>

      <div className="absolute bottom-10 text-white/50 text-xs font-medium">
        © 2026 Serviceman. All rights reserved.
      </div>
    </div>
  );
};
