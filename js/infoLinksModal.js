import { ExternalLink, Link2, X } from 'lucide-react';
import { GOOGLE_MAPS_LIST_URL, THREADS_AUTHOR_URL } from './cafeHelpers.js';

function DoodleLinkBoxSvg() {
  return (
    <svg
      viewBox="0 0 380 86"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[3px_3px_0_rgba(116,138,176,0.45)]"
      aria-hidden="true"
    >
      <path
        d="M 14 4 C 130 1.5, 250 2, 366 4 C 374 5, 376 18, 376 43 C 376 68, 374 81, 366 82 C 250 84.5, 130 84, 14 82 C 6 81, 4 68, 4 43 C 4 18, 6 5, 14 4 Z"
        fill="#FFFFFF"
      />
      <path
        d="M 11 4.5 C 126 1.5, 250 2, 366 4 C 374 5, 376 18, 376 43 C 376 68, 374 81, 366 82 C 250 84.5, 126 84, 14 82 C 6 81, 4 68, 4 43 C 4 21, 6 9, 9 6"
        fill="none"
        stroke="#231F20"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className="transition-colors group-hover:stroke-[#76383B]"
      />
    </svg>
  );
}

export function InfoLinksModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#231F20]/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md px-6 py-5 sm:px-7 sm:py-6">
        {/* Hand-drawn doodle outer frame */}
        <svg
          viewBox="0 0 460 320"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[5px_5px_0_rgba(116,138,176,0.5)]"
          aria-hidden="true"
        >
          <path
            d="M 28 10 C 150 3, 310 3.5, 432 10 C 448 12, 452 28, 452 54 L 452 266 C 452 292, 448 308, 432 310 C 310 316.5, 150 316, 28 310 C 12 308, 8 292, 8 266 L 8 54 C 8 28, 12 12, 28 10 Z"
            fill="#FAF9F5"
          />
          <path
            d="M 22 11 C 145 3, 310 3.5, 432 10 C 448 12, 452 28, 452 54 L 452 266 C 452 292, 448 308, 432 310 C 310 316.5, 145 316, 28 310 C 12 308, 8 292, 8 266 L 8 54 C 8 34, 11 21, 18 14"
            fill="none"
            stroke="#231F20"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className="relative z-10">
          <div className="pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Link2 className="w-[30px] h-[30px] text-[#76383B]" />
              <h2 className="font-editorial text-[30px] font-bold text-[#231F20]">資訊連結</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5B5F66] hover:bg-[#ECEEEF] hover:text-[#231F20] transition-colors"
              aria-label="關閉資訊連結視窗"
            >
              <X className="w-[30px] h-[30px]" />
            </button>
          </div>

          <svg
            viewBox="0 0 380 8"
            preserveAspectRatio="none"
            className="w-full h-2 mb-4"
            aria-hidden="true"
          >
            <path
              d="M 2 4 Q 190 2, 378 4"
              fill="none"
              stroke="#231F20"
              strokeWidth="1.8"
              strokeDasharray="5 5"
              opacity="0.35"
            />
          </svg>

          <div className="space-y-3.5">
            <a
              href={GOOGLE_MAPS_LIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex items-center justify-between gap-3 p-4 transition-transform duration-150 hover:-translate-y-0.5"
            >
              <DoodleLinkBoxSvg />
              <div className="relative z-10">
                <div className="text-[20px] font-semibold text-[#231F20] group-hover:text-[#76383B] transition-colors">
                  Google 地圖原版咖啡廳清單
                </div>
                <div className="text-[16px] text-[#6A6E75] mt-0.5 leading-snug">
                  開啟 Maggie 整理之 521 間
                  <br />
                  不限時有插座清單
                </div>
              </div>
              <ExternalLink className="relative z-10 w-[25px] h-[25px] text-[#76383B] shrink-0" />
            </a>

            <a
              href={THREADS_AUTHOR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex items-center justify-between gap-3 p-4 transition-transform duration-150 hover:-translate-y-0.5"
            >
              <DoodleLinkBoxSvg />
              <div className="relative z-10">
                <div className="text-[20px] font-semibold text-[#231F20] group-hover:text-[#76383B] transition-colors">
                  Threads 原地圖作者貼文
                </div>
                <div className="text-[16px] text-[#6A6E75] mt-0.5 leading-snug">
                  @mag__art_
                  <br />
                  原始分享串與更新討論
                </div>
              </div>
              <ExternalLink className="relative z-10 w-[25px] h-[25px] text-[#76383B] shrink-0" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
