import { Bookmark, Copy, MapPin, Trash2, X } from 'lucide-react';
import { getCafeRealtimeStatus } from './cafeHelpers.js';

function DoodleBoxSvg({
  fill = '#FFFFFF',
  stroke = '#231F20',
  strokeWidth = 2.4,
  shadow = false,
}) {
  return (
    <svg
      viewBox="0 0 320 60"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-0 w-full h-full ${
        shadow ? 'drop-shadow-[3px_3px_0_rgba(116,138,176,0.45)]' : ''
      }`}
      aria-hidden="true"
    >
      <path
        d="M 12 4 C 105 1.5, 215 2, 308 4 C 316 5, 317 16, 317 30 C 317 44, 316 55, 308 56 C 215 58.5, 105 58, 12 56 C 4 55, 3 44, 3 30 C 3 16, 4 5, 12 4 Z"
        fill={fill}
      />
      <path
        d="M 10 4.5 C 102 1.5, 215 2, 308 4 C 316 5, 317 16, 317 30 C 317 44, 316 55, 308 56 C 215 58.5, 102 58, 12 56 C 4 55, 3 44, 3 30 C 3 18, 4 8, 8 5.5"
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function FavoritesModal({
  isOpen,
  onClose,
  favorites,
  cafes,
  onRemoveFavorite,
  onSelectCafeOnMap,
  onCopyList,
}) {
  if (!isOpen) return null;

  const savedCafes = cafes.filter((c) => favorites.includes(c.id));

  return (
    <div
      className="fixed inset-0 z-50 bg-[#231F20]/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-xl flex flex-col max-h-[85vh] px-6 py-5 sm:px-7 sm:py-6">
        {/* Hand-drawn doodle outer frame */}
        <svg
          viewBox="0 0 580 560"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[5px_5px_0_rgba(116,138,176,0.5)]"
          aria-hidden="true"
        >
          <path
            d="M 30 10 C 190 3, 390 3.5, 550 10 C 567 12, 572 28, 572 56 L 572 504 C 572 532, 567 548, 550 550 C 390 557, 190 556.5, 30 550 C 13 548, 8 532, 8 504 L 8 56 C 8 28, 13 12, 30 10 Z"
            fill="#FAF9F5"
          />
          <path
            d="M 24 11 C 185 3, 390 3.5, 550 10 C 567 12, 572 28, 572 56 L 572 504 C 572 532, 567 548, 550 550 C 390 557, 185 556.5, 30 550 C 13 548, 8 532, 8 504 L 8 56 C 8 34, 11 21, 18 14"
            fill="none"
            stroke="#231F20"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className="relative z-10 flex flex-col min-h-0 flex-1">
          <div className="pb-3 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-2.5">
              <Bookmark className="w-[25px] h-[25px] text-[#76383B]" />
              <h2 className="font-editorial text-[30px] font-bold text-[#231F20]">收藏名單</h2>
              <span className="text-[25px] font-tabular text-[#6A6E75]">
                ({savedCafes.length})
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5B5F66] hover:bg-[#ECEEEF] hover:text-[#231F20] transition-colors"
                aria-label="關閉收藏視窗"
              >
                <X className="w-[30px] h-[30px]" />
              </button>
            </div>
          </div>

          {/* Hand-drawn dashed ink divider */}
          <svg
            viewBox="0 0 500 8"
            preserveAspectRatio="none"
            className="w-full h-2 mb-3 shrink-0"
            aria-hidden="true"
          >
            <path
              d="M 2 4 Q 250 2, 498 4"
              fill="none"
              stroke="#231F20"
              strokeWidth="1.8"
              strokeDasharray="5 5"
              opacity="0.35"
            />
          </svg>

          <div className="overflow-y-auto no-scrollbar space-y-3.5 flex-1 min-h-0 pr-0.5 pb-3">
            {savedCafes.length === 0 ? (
              <div className="py-14 text-center space-y-2">
                <Bookmark className="w-[45px] h-[45px] text-[#9CA3AF] mx-auto" />
                <p className="text-[20px] font-medium text-[#231F20]">尚未收藏任何咖啡廳</p>
                <p className="text-[18px] text-[#6A6E75]">
                  前往地圖或使用隨機功能，將喜歡的讀書空間加入收藏。
                </p>
              </div>
            ) : (
              savedCafes.map((cafe) => {
                const status = getCafeRealtimeStatus(cafe);
                return (
                  <div
                    key={cafe.id}
                    className="relative p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    <DoodleBoxSvg fill="#FFFFFF" stroke="#231F20" strokeWidth={2.4} shadow />

                    <div className="relative z-10 min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[16px] text-[#6A6E75]">
                        <span
                          className={`text-[16px] font-semibold ${
                            status.tone === 'open' ? 'text-[#5A7299]' : 'text-[#76383B]'
                          }`}
                        >
                          {status.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[16px]">
                          {cafe.region} · {cafe.district}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[16px] font-tabular">{cafe.hours}</span>
                      </div>
                      <h3 className="font-editorial text-[25px] font-bold text-[#231F20] truncate">
                        {cafe.mainTitle}
                      </h3>
                      <p className="text-[16px] text-[#5B5F66] line-clamp-2 leading-relaxed">
                        {cafe.timeDesc} · {cafe.socketDesc} — {cafe.notes}
                      </p>
                    </div>

                    <div className="relative z-10 flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectCafeOnMap(cafe.id);
                          onClose();
                        }}
                        className="relative inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white transition-transform duration-150 hover:-translate-y-0.5"
                      >
                        <DoodleBoxSvg fill="#2B3648" stroke="#231F20" strokeWidth={2.2} />
                        <MapPin className="relative z-10 w-3.5 h-3.5 text-[#C6D0DF]" />
                        <span className="relative z-10 text-[16px]">在地圖查看</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveFavorite(cafe.id)}
                        className="relative p-2 text-[#6A6E75] hover:text-[#76383B] transition-transform duration-150 hover:-translate-y-0.5"
                        aria-label={`移除 ${cafe.mainTitle}`}
                        title="從收藏移除"
                      >
                        <DoodleBoxSvg fill="#FAF9F5" stroke="#231F20" strokeWidth={2} />
                        <Trash2 className="relative z-10 w-[18px] h-[18px]" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Bottom-right corner button slightly overlapping the doodle frame */}
        {savedCafes.length > 0 && (
          <button
            type="button"
            onClick={onCopyList}
            className="absolute -bottom-3.5 right-6 sm:right-8 z-20 inline-flex items-center gap-1.5 px-4 py-2 text-[19px] font-semibold text-[#231F20] transition-transform duration-150 hover:-translate-y-0.5 active:scale-95"
          >
            <DoodleBoxSvg fill="#FFFFFF" stroke="#231F20" strokeWidth={2.4} shadow />
            <Copy className="relative z-10 w-3.5 h-3.5 text-[#76383B]" />
            <span className="relative z-10 text-[18px]">複製名單</span>
          </button>
        )}
      </div>
    </div>
  );
}
