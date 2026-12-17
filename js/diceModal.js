import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  Clock,
  ExternalLink,
  MapPin,
  Plug,
  X,
} from 'lucide-react';
import { REGIONS, getCafeRealtimeStatus } from './cafeHelpers.js';

function pickRandomCafe(pool, excludeId) {
  if (pool.length === 0) return null;
  const candidates =
    excludeId && pool.length > 1 ? pool.filter((c) => c.id !== excludeId) : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function DiceModal({
  isOpen,
  onClose,
  cafes,
  favorites,
  onToggleFavorite,
  onSelectCafeOnMap,
}) {
  const [region, setRegion] = useState('全部地區');
  const [onlyOpen, setOnlyOpen] = useState(true);
  const [isBrewing, setIsBrewing] = useState(false);
  const [brewedCafe, setBrewedCafe] = useState(null);
  const [brewCount, setBrewCount] = useState(0);
  const brewTimerRef = useRef(null);

  const matchingPool = useMemo(() => {
    return cafes.filter((cafe) => {
      if (cafe.isClosedPermanent || cafe.isClosedTemp) return false;
      if (region !== '全部地區' && cafe.region !== region) return false;
      if (onlyOpen && !getCafeRealtimeStatus(cafe).isOpenNow) return false;
      return true;
    });
  }, [cafes, region, onlyOpen]);

  useEffect(() => {
    if (!isOpen) {
      if (brewTimerRef.current !== null) {
        window.clearTimeout(brewTimerRef.current);
        brewTimerRef.current = null;
      }
      setIsBrewing(false);
      setBrewedCafe(null);
      setBrewCount(0);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (brewTimerRef.current !== null) {
        window.clearTimeout(brewTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleBrew = () => {
    if (isBrewing || matchingPool.length === 0) return;
    setIsBrewing(true);

    if (brewTimerRef.current !== null) {
      window.clearTimeout(brewTimerRef.current);
    }

    const poolSnapshot = matchingPool;
    const prevId = brewedCafe?.id;

    brewTimerRef.current = window.setTimeout(() => {
      const nextCafe = pickRandomCafe(poolSnapshot, prevId);
      if (nextCafe) {
        setBrewedCafe(nextCafe);
        setBrewCount((prev) => prev + 1);
      }
      setIsBrewing(false);
      brewTimerRef.current = null;
    }, 920);
  };

  const isFav = brewedCafe ? favorites.includes(brewedCafe.id) : false;
  const brewedStatus = brewedCafe ? getCafeRealtimeStatus(brewedCafe) : null;
  const googleMapsUrl = brewedCafe
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${brewedCafe.fullName} ${brewedCafe.address}`
      )}`
    : '#';

  const regionOptions = REGIONS.filter((r) => r !== '全部地區');

  return (
    <div
      className="fixed inset-0 z-50 bg-[#231F20]/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 text-[#8c2f42]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="coffee-randomizer-title"
        className="relative w-full max-w-[380px] sm:max-w-[445px]"
      >
        {/* Hand-drawn Black-and-White Doodle Outer Modal Frame */}
        <svg
          viewBox="0 0 540 780"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          <path
            d="M 32 18 C 180 6, 360 8, 506 20 C 524 22, 528 38, 528 66 L 525 734 C 525 758, 516 766, 492 767 C 350 773, 190 772, 48 767 C 24 766, 14 756, 14 730 L 13 70 C 13 40, 18 20, 32 18 Z"
            fill="#FFFFFF"
          />
          <path
            d="M 412 12 C 448 13, 480 16, 506 20 C 524 22, 528 38, 528 66 L 525 734 C 525 758, 516 766, 492 767 C 350 773, 190 772, 48 767 C 24 766, 14 756, 14 730 L 13 70 C 13 40, 18 20, 32 18 C 145 8, 280 7, 396 11"
            fill="none"
            stroke="#231F20"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className="relative z-10 flex flex-col px-5 pt-4 pb-5 sm:px-7 sm:pt-5 sm:pb-6">
          {/* Header Row: Centered Title + Close Button */}
          <div className="relative flex items-center justify-center pb-1">
            <h2
              id="coffee-randomizer-title"
              className="font-editorial text-[35px] font-bold text-[#231F20] leading-tight tracking-tight text-center"
            >
              今天去哪？
            </h2>

            <button
              type="button"
              onClick={onClose}
              className="absolute right-0 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[#5B5F66] hover:bg-[#F3F4F6] hover:text-[#231F20] transition-colors"
              aria-label="關閉隨機咖啡視窗"
            >
              <X className="w-[30px] h-[30px]" />
            </button>
          </div>

          {/* Side-by-side Filter Controls: 地區選擇 (Left) + 是否營業 (Right) */}
          <div className="mt-1.5 mb-2.5 flex items-center justify-between gap-2 sm:gap-4 px-1">
            {/* Left: Region Dropdown */}
            <div className="relative inline-flex items-center justify-center">
              <svg
                viewBox="0 0 210 50"
                className="pointer-events-none absolute inset-0 w-full h-full scale-x-105 scale-y-105"
                aria-hidden="true"
              >
                <path
                  d="M 14 34 Q 18 14, 48 13 L 164 10 Q 194 10, 198 22 L 194 35 Q 190 42, 158 43 L 24 44 Q 6 43, 14 34 Z"
                  fill="#ECEEEF"
                />
              </svg>

              <div className="relative flex items-center">
                <select
                  aria-label="地區選擇"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="appearance-none bg-transparent cursor-pointer pl-4 pr-9 sm:pl-5 sm:pr-10 py-1.5 text-[18px] font-['Plus_Jakarta_Sans','Noto_Sans_TC',sans-serif] font-bold text-[#231F20] tracking-wide focus:outline-none text-left"
                >
                  <option value="全部地區">地區選擇</option>
                  {regionOptions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#231F20]"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Right: 是否營業 Toggle Switch */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="sr-only text-[0px]">
                是否營業
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={onlyOpen}
                aria-label={
                  onlyOpen
                    ? '是否營業：目前僅顯示營業中，點擊切換為全部'
                    : '是否營業：目前顯示全部，點擊切換為僅營業中'
                }
                onClick={() => setOnlyOpen((prev) => !prev)}
                className={`relative w-[110px] h-[40px] rounded-full transition-colors duration-200 flex items-center px-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#231F20] ${
                  onlyOpen
                    ? 'bg-[#35373A] text-white border-[2px] border-[#231F20]'
                    : 'bg-[#ECEEEF] text-[#231F20] border-[2px] border-[#231F20]'
                }`}
              >
                <span
                  className={`w-[25px] h-[25px] rounded-full transition-transform duration-200 shadow-xs ${
                    onlyOpen
                      ? 'translate-x-[73px] bg-[#F5F6F7]'
                      : 'translate-x-0 bg-white border-[1.8px] border-[#231F20]'
                  }`}
                />
                <span
                  className={`absolute font-medium text-[18px] tracking-wide select-none transition-all duration-200 ${
                    onlyOpen ? 'left-3.5 text-white' : 'right-4 text-[#231F20]'
                  }`}
                >
                  {onlyOpen ? '營業中' : '全部'}
                </span>
              </button>
            </div>
          </div>

          {/* Center: Doodle Espresso Machine + Paper Dispenser Slot */}
          <div className="flex flex-col items-center w-full">
            <div className="w-full max-w-[168px] sm:max-w-[186px] flex flex-col items-center relative z-20">
              <button
                type="button"
                onClick={handleBrew}
                disabled={isBrewing || matchingPool.length === 0}
                className="group w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[#231F20] rounded-2xl transition-transform duration-150 hover:scale-[1.015] active:scale-[0.985]"
                title="點擊咖啡杯沖出隨機咖啡廳紙條"
                aria-label="點擊咖啡機沖出推薦咖啡廳紙條"
              >
                <svg viewBox="0 0 260 245" className="w-full h-auto block" aria-hidden="true">
                  <path
                    d="M 45 27 C 45 9, 80 9, 80 27 Z"
                    fill="#FFFFFF"
                    stroke="#231F20"
                    strokeWidth="4.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M 180 27 C 180 9, 215 9, 215 27 Z"
                    fill="#FFFFFF"
                    stroke="#231F20"
                    strokeWidth="4.5"
                    strokeLinejoin="round"
                  />

                  <path
                    d="M 38 25 C 96 21, 164 21, 222 25 C 236 27, 240 37, 240 53 L 239 192 C 239 208, 232 214, 216 215 C 160 218, 100 218, 44 215 C 28 214, 21 208, 21 192 L 20 53 C 20 37, 24 27, 38 25 Z"
                    fill="#FFFFFF"
                    stroke="#231F20"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  <path
                    d="M 23 66 Q 130 63, 237 66"
                    fill="none"
                    stroke="#231F20"
                    strokeWidth="3.8"
                    strokeLinecap="round"
                  />

                  <text
                    x="44"
                    y="51"
                    fill="#231F20"
                    fontSize="20"
                    fontFamily="Playfair Display, Georgia, serif"
                    fontStyle="italic"
                    fontWeight="700"
                  >
                    Café Note.
                  </text>

                  <g className={isBrewing ? 'opacity-90' : 'opacity-100'}>
                    <circle
                      cx="206"
                      cy="45"
                      r="11.5"
                      fill={isBrewing ? '#231F20' : '#FFFFFF'}
                      stroke="#231F20"
                      strokeWidth="3"
                    />
                    <line
                      x1="206"
                      y1="36"
                      x2="206"
                      y2="45"
                      stroke={isBrewing ? '#FFFFFF' : '#231F20'}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  </g>

                  <path
                    d="M 38 76 Q 130 74, 222 76 Q 225 135, 222 194 Q 130 197, 38 194 Q 35 135, 38 76 Z"
                    fill="#1B1918"
                  />

                  <g stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round">
                    <line x1="51" y1="104" x2="73" y2="124" />
                    <line x1="48" y1="114" x2="64" y2="129" />
                    <line x1="184" y1="145" x2="201" y2="160" />
                    <line x1="176" y1="150" x2="187" y2="160" />
                    <line x1="216" y1="118" x2="222" y2="108" strokeWidth="1.8" />
                    <line x1="216" y1="136" x2="222" y2="126" strokeWidth="1.8" />
                  </g>

                  <rect x="115" y="88" width="30" height="8.5" rx="2" fill="#FFFFFF" />

                  {isBrewing && (
                    <rect
                      x="126.5"
                      y="96"
                      width="7"
                      height="47"
                      rx="1.5"
                      fill="#FFFFFF"
                      className="animate-doodle-stream-pour"
                    />
                  )}

                  {!isBrewing && brewedCafe && (
                    <g fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round">
                      <path
                        d="M 113 134 C 110 128, 116 123, 113 117"
                        className="animate-doodle-steam-1"
                      />
                      <path
                        d="M 130 134 C 127 128, 133 123, 130 117"
                        className="animate-doodle-steam-2"
                      />
                      <path
                        d="M 147 134 C 144 128, 150 123, 147 117"
                        className="animate-doodle-steam-3"
                      />
                    </g>
                  )}

                  <path
                    d="M 96 141 L 164 141 C 164 176, 149 188, 130 188 C 111 188, 96 176, 96 141 Z"
                    fill="#FFFFFF"
                  />

                  <path
                    d="M 103 171 Q 130 182, 157 171 C 151 182, 141 186, 130 186 C 119 186, 109 182, 103 171 Z"
                    fill="#1B1918"
                    className={`transition-opacity duration-200 ${
                      isBrewing ? 'opacity-100' : 'opacity-0 group-hover:opacity-90'
                    }`}
                  />

                  <path
                    d="M 38 216 L 222 216 L 219 234 Q 130 237, 41 234 Z"
                    fill="#FFFFFF"
                    stroke="#231F20"
                    strokeWidth="4"
                    strokeLinejoin="round"
                  />
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <circle
                      key={`doodle_dot_${idx}`}
                      cx={55.5 + idx * 16.5}
                      cy="225"
                      r="2.2"
                      fill="#231F20"
                    />
                  ))}
                </svg>
              </button>

              <div
                className="w-[152px] sm:w-[168px] h-[6px] -mt-[3px] bg-[#231F20] rounded-full shadow-xs"
                aria-hidden="true"
              />
            </div>

            <div className="w-full max-w-[360px] overflow-hidden -mt-[2px] pt-[2px]">
              {matchingPool.length === 0 ? (
                <div className="mt-2.5 relative px-4 py-3 bg-white border-[2px] border-[#231F20] rounded-xl text-center">
                  <p className="font-editorial text-sm font-bold text-[#231F20]">
                    目前條件下沒有符合的店家
                  </p>
                  <p className="text-xs text-[#6A6E75] mt-0.5">
                    請切換「地區選擇」或「營業中／全部」開關後再試一次
                  </p>
                </div>
              ) : isBrewing ? (
                <div className="py-4 text-center transition-all duration-200">
                  <p className="font-editorial text-sm font-semibold text-[#5B5F66] tracking-wide">
                    紙條列印沖煮中…
                  </p>
                </div>
              ) : !brewedCafe || !brewedStatus ? (
                <button
                  type="button"
                  onClick={handleBrew}
                  className="mt-2.5 w-[360px] max-w-full mx-auto block px-4 py-3 bg-white hover:bg-[#F7F8F9] border-[2px] border-[#231F20] rounded-xl text-center cursor-pointer group transition-colors"
                >
                  <p className="font-['Plus_Jakarta_Sans','Noto_Sans_TC',sans-serif] text-[18px] font-bold text-[#231F20] group-hover:text-[#76383B] transition-colors">
                    點擊咖啡杯，為你隨機沖出一間咖啡廳
                  </p>
                  <p className="hidden text-[0px]">
                    點上方咖啡機或這裡即可立即列印推薦紙條
                  </p>
                </button>
              ) : (
                <div
                  key={`paper_ticket_${brewCount}_${brewedCafe.id}`}
                  className="animate-doodle-paper-print relative mx-auto w-[94%] sm:w-[92%]"
                >
                  <div className="relative w-full max-w-[331px] mx-auto px-4 pt-3 pb-4.5 mt-0">
                    <svg
                      viewBox="0 0 380 250"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-0 w-full h-full"
                      aria-hidden="true"
                    >
                      <path
                        d="M 10 2 L 370 2 L 372 222 Q 372 230, 362 232 L 340 242 L 315 232 L 290 243 L 264 233 L 238 243 L 212 233 L 186 243 L 160 233 L 134 243 L 108 233 L 82 243 L 56 233 L 30 242 L 14 233 Q 8 228, 8 220 Z"
                        fill="#FFFFFF"
                      />
                      <path
                        d="M 10 2 L 10 220 Q 10 229, 17 234 L 32 242 L 56 233 L 82 243 L 108 233 L 134 243 L 160 233 L 186 243 L 212 233 L 238 243 L 264 233 L 290 243 L 315 232 L 340 242 L 362 232 Q 370 229, 370 220 L 370 2"
                        fill="none"
                        stroke="#231F20"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>

                    <div className="relative z-10">
                      <div className="flex items-start justify-between gap-2 text-[16px] text-[#6A6E75] pb-1.5 border-b border-dashed border-[#B8BDC5]">
                        <div className="flex flex-col leading-snug">
                          <span
                            className={`text-[16px] font-semibold ${
                              brewedStatus.tone === 'open' ? 'text-[#5A7299]' : 'text-[#76383B]'
                            }`}
                          >
                            {brewedStatus.label}
                          </span>
                          <span className="text-[16px]">
                            {brewedCafe.region} · {brewedCafe.district}
                          </span>
                        </div>
                        <span className="text-[16px] font-tabular shrink-0">{brewedCafe.hours}</span>
                      </div>

                      <h3 className="font-['Plus_Jakarta_Sans','Noto_Sans_TC',sans-serif] text-[25px] font-bold text-[#231F20] leading-snug mt-[7px] pt-0 mx-0 mb-[-8px]">
                        {brewedCafe.mainTitle}
                      </h3>

                      <div className="hidden">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-0 h-0 text-[#76383B]" />
                          <span className="text-[0px]">{brewedCafe.timeDesc}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Plug className="w-0 h-0 text-[#5A7299]" />
                          <span className="text-[0px]">{brewedCafe.socketDesc}</span>
                        </span>
                      </div>

                      <div className="mt-4 pt-[4px] border-t border-dashed border-[#B8BDC5] flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectCafeOnMap(brewedCafe.id);
                              onClose();
                            }}
                            className="inline-flex items-center justify-center gap-1.5 w-[140px] h-[30px] rounded-lg bg-[#231F20] text-white hover:bg-[#3A3536] text-[17px] font-semibold transition-colors"
                          >
                            <MapPin className="w-[16px] h-[16px] text-[#C6D0DF]" />
                            <span className="text-[16px]">在地圖中查看</span>
                          </button>

                          <a
                            href={googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hidden"
                          >
                            <span className="text-[0px]">Google Maps</span>
                            <ExternalLink className="w-0 h-0" />
                          </a>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleFavorite(brewedCafe.id)}
                          aria-label={isFav ? '已收藏，點擊移除' : '加入收藏'}
                          title={isFav ? '已收藏' : '加入收藏'}
                          className={`inline-flex items-center justify-center h-[28px] w-[44px] rounded-lg border transition-colors ${
                            isFav
                              ? 'bg-[#76383B] text-white border-[#76383B]'
                              : 'bg-white text-[#231F20] border-[#231F20] hover:bg-[#F3E9E9]'
                          }`}
                        >
                          <Bookmark className={`w-[20px] h-[20px] ml-0 pl-0 ${isFav ? 'fill-white' : ''}`} />
                          <span className="sr-only text-[0px]">{isFav ? '已收藏' : '加入收藏'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
