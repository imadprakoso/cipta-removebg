import React from 'react';
import { CookingPot, Flame, Cloud, Sparkles } from 'lucide-react';

const CookingLoader = ({ imageSrc }) => {
  return (
    // Overlay Transparan Putih (Glassmorphism)
    <div className="absolute inset-0 z-30 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center transition-all animate-in fade-in duration-300 rounded-2xl">
      
      <div className="relative flex flex-col items-center scale-90">
        
        {/* UAP */}
        <div className="absolute -top-16 flex gap-2 opacity-60">
            <Cloud size={24} className="text-indigo-300 animate-steam delay-75" />
            <Cloud size={32} className="text-indigo-200 animate-steam delay-300" />
        </div>

        {/* BAHAN (GAMBAR) */}
        <div className="absolute -top-8 z-20 animate-ingredient-jump">
            <div className="w-14 h-14 rounded-full border-4 border-white bg-indigo-50 overflow-hidden shadow-lg transform rotate-12">
                {imageSrc && (
                    <img src={imageSrc} alt="Ing" className="w-full h-full object-cover"/>
                )}
            </div>
        </div>

        {/* PANCI (Warna Modern) */}
        <div className="z-10 animate-boil origin-bottom">
            <CookingPot 
                size={120} 
                className="text-gray-800 drop-shadow-xl" 
                strokeWidth={1.5}
            />
        </div>

        {/* API */}
        <div className="flex items-center justify-center -mt-4 gap-1 z-0 opacity-90">
            <Flame size={32} className="text-orange-500 animate-fire-fast" fill="#f97316" />
            <Flame size={48} className="text-red-500 animate-fire-slow -mt-4" fill="#ef4444" />
            <Flame size={32} className="text-yellow-500 animate-fire-fast" fill="#eab308" />
        </div>

      </div>

      <div className="mt-8 text-center">
        <h2 className="text-xl font-bold text-gray-800 tracking-wide animate-pulse">
            COOKING PIXELS...
        </h2>
        <p className="text-indigo-500 text-xs font-medium mt-1">
            Please wait while AI removes the background
        </p>
      </div>

    </div>
  );
};

export default CookingLoader;