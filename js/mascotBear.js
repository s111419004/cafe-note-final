import { useEffect, useState } from 'react';
import { MASCOT_BEAR_IMAGE } from './cafeHelpers.js';

export function MascotBear({
  alt = 'Café Note 小熊吉祥物',
  className = 'w-44 h-44 sm:w-48 sm:h-48',
  flipped = false,
}) {
  const [hopCount, setHopCount] = useState(0);
  const [isHopping, setIsHopping] = useState(false);

  useEffect(() => {
    if (!isHopping) return;
    const timer = setTimeout(() => setIsHopping(false), 520);
    return () => clearTimeout(timer);
  }, [isHopping]);

  const handleBoop = () => {
    setHopCount((prev) => prev + 1);
    setIsHopping(true);
  };

  return (
    <button
      type="button"
      onClick={handleBoop}
      title="點一下跟小熊打招呼"
      aria-label={alt}
      className={`group relative flex items-center justify-center cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-[#76383B] rounded-full ${className}`}
    >
      {hopCount > 0 && (
        <span
          key={hopCount}
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 right-3 text-[#76383B] text-base font-bold animate-mascot-heart"
        >
          ♥
        </span>
      )}

      <div
        className={`w-full h-full flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ${
          isHopping ? 'animate-mascot-hop' : ''
        }`}
      >
        <img
          src={MASCOT_BEAR_IMAGE}
          alt={alt}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-contain drop-shadow-[0_2px_4px_rgba(35,31,32,0.08)] ${
            flipped ? '-scale-x-100' : ''
          }`}
        />
      </div>
    </button>
  );
}
