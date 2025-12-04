import React, { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

const ComparisonSlider = ({ original, result }) => {
  const [sliderPosition, setSliderPosition] = useState(50);

  const handleSliderChange = (e) => {
    setSliderPosition(e.target.value);
  };

  return (
    // WADAH UTAMA:
    // Mobile: w-full h-auto (biar tingginya ngikut gambar)
    // Desktop: h-full (biar ngikut parent)
    <div className="relative w-full h-full select-none group flex items-center justify-center overflow-hidden">
      
      {/* WRAPPER GAMBAR:
          Kita gunakan 'inline-block' atau 'relative' agar div ini ukurannya pas sebesar gambar di dalamnya.
          Ini mencegah slider 'mentok' karena div lebarnya 0.
      */}
      <div className="relative max-w-full max-h-full">
          
          {/* === LAYER 1 (BAWAH): RESULT === */}
          {/* Gambar ini menjadi patokan ukuran wadah (position relative) */}
          <div className="relative bg-checkerboard">
              <img 
                  src={result} 
                  alt="Result" 
                  // Penting: max-h biar gak kegedean di HP
                  className="block w-auto h-auto max-h-[300px] md:max-h-[450px] object-contain pointer-events-none select-none"
              />
          </div>

          {/* === LAYER 2 (ATAS): ORIGINAL === */}
          {/* Absolute menumpuk di atas Layer 1 */}
          <div 
              className="absolute inset-0 w-full h-full z-10"
              style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
          >
              <img 
                  src={original} 
                  alt="Original" 
                  className="block w-full h-full object-contain pointer-events-none select-none"
              />
          </div>

          {/* === SLIDER HANDLE === */}
          <div 
              className="absolute inset-y-0 z-20 w-0.5 bg-white/50 cursor-ew-resize pointer-events-none drop-shadow-[0_0_2px_rgba(0,0,0,0.5)]"
              style={{ left: `${sliderPosition}%` }}
          >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 md:w-10 md:h-10 bg-white rounded-full flex items-center justify-center shadow-lg text-indigo-600 transition-transform group-hover:scale-110 backdrop-blur-sm bg-white/90 border-2 border-indigo-500">
                  <MoveHorizontal size={16} className="md:w-5 md:h-5"/>
              </div>
          </div>

          {/* INPUT CONTROL */}
          <input
              type="range"
              min="0"
              max="100"
              value={sliderPosition}
              onChange={handleSliderChange}
              className="absolute inset-0 z-30 w-full h-full opacity-0 cursor-ew-resize m-0 p-0"
              // Fix scroll mobile saat geser slider
              onTouchStart={(e) => e.stopPropagation()} 
          />
      </div>
    </div>
  );
};

export default ComparisonSlider;