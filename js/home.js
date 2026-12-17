import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Flag, RotateCw } from 'lucide-react';
import {
  CAFE_BUTTON_GIF,
  COFFEE_QUOTES,
  COMMUNITY_BUTTON_GIF,
  MUSCLE_BEAR_IMAGE,
} from './cafeHelpers.js';
import { MascotBear } from './mascotBear.js';
import { PageShell } from './pageShell.js';

function formatQuoteLines(raw) {
  const stripped = raw.replace(/[「」]/g, '').trim();
  const parts = stripped
    .split(/(?<=[？?！!，,。.\s])\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [stripped];
}

function HomeView({ onNavigate, onOpenDice, onOpenReport }) {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [isSwapping, setIsSwapping] = useState(false);

  const handleShuffleQuote = () => {
    setIsSwapping(true);
    setTimeout(() => {
      setQuoteIdx((prev) => (prev + 1) % COFFEE_QUOTES.length);
      setIsSwapping(false);
    }, 150);
  };

  const quoteLines = formatQuoteLines(COFFEE_QUOTES[quoteIdx]);

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-between paper-texture">
      {/* Section 1: Compact Hero Stage */}
      <section className="relative pt-6 sm:pt-8 pb-0 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[340px] rounded-full opacity-45 blur-3xl home-hero-glow"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="flex flex-col items-center justify-center text-center px-2 relative z-0">
            <h1 className="font-['Times_New_Roman'] text-[72px] sm:text-[112px] md:text-[150px] font-bold text-[#231F20] tracking-tight leading-[0.95] whitespace-nowrap">
              Café{' '}
              <span className="font-['Times_New_Roman'] italic font-medium text-[#231F20]">
                Note
              </span>
            </h1>

            {/* White Paint-Brush Style Lines Under Title */}
            <svg
              viewBox="0 0 540 36"
              className="w-[300px] sm:w-[420px] md:w-[510px] h-5 sm:h-6 -mt-1 mb-0.5 pointer-events-none drop-shadow-[0_1px_3px_rgba(116,138,176,0.24)]"
              aria-hidden="true"
            >
              <path
                d="M12 13 C114 7, 236 17, 360 11 C432 8, 484 12, 522 9"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="11"
                strokeLinecap="round"
                opacity="0.98"
              />
              <path
                d="M28 15 C140 10, 274 19, 412 12 C460 10, 494 12, 514 11"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray="195 16 110 12 140"
                opacity="0.92"
              />
              <path
                d="M64 26 C168 22, 294 28, 456 23"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="5.5"
                strokeLinecap="round"
                opacity="0.94"
              />
              <path
                d="M466 24 C484 23, 498 21, 510 20"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.8"
                strokeLinecap="round"
                opacity="0.88"
              />
              <circle cx="530" cy="10" r="2.6" fill="#FFFFFF" opacity="0.92" />
              <circle cx="44" cy="25" r="2.1" fill="#FFFFFF" opacity="0.88" />
            </svg>

            <p className="text-[28px] sm:text-[36px] md:text-[43px] font-bold text-[#76383B] tracking-wide leading-tight">
              不限時咖啡廳地圖
            </p>
          </div>

          <div className="mt-3 sm:mt-2 flex flex-col items-center">
            <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 items-end gap-4 md:gap-4">
              {/* Left Column: Hand-Drawn Doodle Quote Speech Bubble */}
              <div className="md:col-span-4 flex flex-col items-center md:items-end pb-2 md:pb-6 order-1 md:order-1">
                <button
                  type="button"
                  onClick={handleShuffleQuote}
                  className="relative w-[254px] h-[134px] pl-4 pr-7 pt-[31px] pb-4 flex flex-col items-center justify-start text-center text-[17px] transition-transform duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#76383B] rounded-3xl group"
                  title="點一下讓肌肉熊換一句"
                >
                  <svg
                    viewBox="0 0 264 140"
                    className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_3px_8px_rgba(35,31,32,0.08)] group-hover:drop-shadow-[0_4px_10px_rgba(118,56,59,0.16)] transition-all duration-150"
                    aria-hidden="true"
                  >
                    <path
                      d="M 36 16 C 95 6, 172 6, 218 18 C 237 23, 240 44, 239 61 Q 253 66, 258 71 Q 251 78, 239 83 C 238 104, 232 121, 212 126 C 164 134, 86 134, 34 125 C 14 121, 9 100, 10 72 C 11 44, 17 20, 36 16 Z"
                      fill="#FFFFFF"
                    />
                    <path
                      d="M 31 18 C 92 7, 170 7, 218 18 C 236 23, 240 42, 239 61 Q 253 66, 258 71 Q 251 78, 239 83 C 238 104, 232 121, 212 126 C 164 134, 86 134, 34 125 C 14 121, 9 100, 10 72 C 11 50, 14 34, 21 25"
                      fill="none"
                      stroke="#231F20"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="group-hover:stroke-[#76383B] transition-colors duration-150"
                    />
                  </svg>

                  <span className="relative z-10 w-full flex flex-col items-center justify-start gap-1.5">
                    <p
                      className={`text-[20px] font-semibold text-[#231F20] leading-[1.25] text-center transition-all duration-150 ${
                        isSwapping ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'
                      }`}
                    >
                      {quoteLines.map((line, i) => (
                        <span key={`${quoteIdx}_${i}`} className="block">
                          {line}
                        </span>
                      ))}
                    </p>

                    <span className="inline-flex items-center justify-center gap-1 text-[#5B5F66] group-hover:text-[#76383B] transition-colors">
                      <span className="text-[18px]">再一句</span>
                      <RotateCw className="w-[18px] h-[18px] transition-transform duration-300 group-hover:rotate-180" />
                    </span>
                  </span>
                </button>
              </div>

              {/* Center Flexing Muscle Bear Cutout */}
              <div className="md:col-span-4 order-3 md:order-2 flex justify-center items-end self-center md:self-end md:-mt-6 lg:-mt-7 relative z-10">
                <div className="w-[330px] sm:w-[400px] md:w-[465px] lg:w-[485px] leading-none">
                  <img
                    src={MUSCLE_BEAR_IMAGE}
                    alt="Café Note 肌肉小熊"
                    referrerPolicy="no-referrer"
                    className="block w-full h-auto object-contain object-bottom drop-shadow-[0_8px_16px_rgba(35,31,32,0.14)]"
                  />
                </div>
              </div>

              {/* Right Column: Hand-Drawn Doodle 選擇障礙？ Speech Bubble */}
              <div className="md:col-span-4 order-2 md:order-3 flex flex-col items-center md:items-start pb-2 md:pb-6">
                <button
                  type="button"
                  onClick={onOpenDice}
                  className="relative w-[254px] h-[134px] pl-7 pr-4 pt-[31px] pb-4 flex items-start justify-center transition-transform duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#76383B] rounded-3xl group"
                  title="開啟咖啡廳選擇障礙咖啡隨機機"
                >
                  <svg
                    viewBox="0 0 264 140"
                    className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_3px_8px_rgba(35,31,32,0.08)] group-hover:drop-shadow-[0_4px_10px_rgba(118,56,59,0.16)] transition-all duration-150"
                    aria-hidden="true"
                  >
                    <path
                      d="M 50 17 C 102 6, 178 7, 230 16 C 249 20, 254 44, 254 72 C 254 100, 248 121, 228 125 C 176 134, 98 134, 50 126 C 31 122, 25 104, 24 83 Q 12 77, 6 71 Q 12 66, 24 61 C 24 42, 28 22, 50 17 Z"
                      fill="#FFFFFF"
                    />
                    <path
                      d="M 48 17 C 102 6, 178 7, 230 16 C 249 20, 254 44, 254 72 C 254 100, 248 121, 228 125 C 176 134, 98 134, 50 126 C 31 122, 25 104, 24 83 Q 12 77, 6 71 Q 12 66, 24 61 C 24 46, 27 32, 37 24"
                      fill="none"
                      stroke="#231F20"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="group-hover:stroke-[#76383B] transition-colors duration-150"
                    />
                  </svg>

                  <div className="relative z-10 flex items-start justify-center gap-3.5">
                    <div className="flex flex-col items-center justify-start text-center gap-2.5">
                      <span className="text-[20px] font-bold text-[#231F20] leading-[1.25] tracking-wide group-hover:text-[#B91C1C] transition-colors">
                        選擇障礙？
                      </span>
                      <span className="text-[18px] font-normal text-[#5B5F66] leading-snug group-hover:text-[#76383B] transition-colors">
                        幫你決定!
                      </span>
                    </div>

                    <span
                      className="font-editorial text-[64px] sm:text-[72px] font-black leading-none text-[#C81E2B] shrink-0 -mt-1 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-6 select-none"
                      aria-hidden="true"
                    >
                      ?
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Two Bear Doodle Circular Entry Buttons + Colophon & Credits Band */}
      <section className="bg-[#F6F7F8] py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-y border-[#D4D8DE]">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-10 sm:gap-16 lg:gap-24 mb-12 sm:mb-16">
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="group relative w-[264px] h-[264px] sm:w-[280px] sm:h-[280px] rounded-full transition-transform duration-200 hover:-translate-y-1 active:scale-[0.98] flex flex-col items-center justify-center gap-2 text-center focus-visible:outline-2 focus-visible:outline-[#76383B]"
          >
            <svg
              viewBox="0 0 280 280"
              className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_6px_14px_rgba(35,31,32,0.08)] group-hover:drop-shadow-[0_10px_20px_rgba(118,56,59,0.18)] transition-all duration-200"
              aria-hidden="true"
            >
              <path
                d="M 142 13 C 208 11, 265 62, 267 136 C 269 208, 214 266, 138 267 C 64 268, 12 212, 13 140 C 14 68, 70 15, 142 13 Z"
                fill="#FFFFFF"
              />
              <path
                d="M 68 34 C 122 8, 194 12, 234 52 C 268 88, 274 154, 248 206 C 222 254, 156 274, 94 258 C 36 242, 10 184, 15 124 C 19 82, 34 56, 54 42"
                fill="none"
                stroke="#231F20"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="group-hover:stroke-[#76383B] transition-colors duration-150"
              />
            </svg>

            <div className="relative z-10 w-[150px] h-[150px] flex items-center justify-center overflow-visible">
              <img
                src={CAFE_BUTTON_GIF}
                alt="咖啡廳小熊圖示"
                referrerPolicy="no-referrer"
                className="w-[150px] h-[150px] max-w-none shrink-0 object-contain scale-x-[-1]"
              />
            </div>

            <h2 className="relative z-10 font-['Plus_Jakarta_Sans','Noto_Sans_TC',sans-serif] text-[36px] sm:text-[40px] leading-none font-bold text-[#231F20] group-hover:text-[#76383B] transition-colors">
              咖啡廳
            </h2>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('community')}
            className="group relative w-[264px] h-[264px] sm:w-[280px] sm:h-[280px] rounded-full transition-transform duration-200 hover:-translate-y-1 active:scale-[0.98] flex flex-col items-center justify-center gap-2 text-center focus-visible:outline-2 focus-visible:outline-[#5A7299]"
          >
            <svg
              viewBox="0 0 280 280"
              className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_6px_14px_rgba(35,31,32,0.08)] group-hover:drop-shadow-[0_10px_20px_rgba(90,114,153,0.2)] transition-all duration-200"
              aria-hidden="true"
            >
              <path
                d="M 138 13 C 210 14, 267 66, 267 140 C 267 212, 210 267, 136 267 C 64 267, 12 210, 14 136 C 16 64, 68 12, 138 13 Z"
                fill="#FFFFFF"
              />
              <path
                d="M 212 36 C 256 72, 274 138, 252 198 C 230 252, 162 274, 98 258 C 36 242, 10 184, 15 122 C 20 62, 72 16, 140 14 C 166 13, 186 19, 200 28"
                fill="none"
                stroke="#231F20"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="group-hover:stroke-[#5A7299] transition-colors duration-150"
              />
            </svg>

            <div className="relative z-10 w-[150px] h-[150px] flex items-center justify-center overflow-visible">
              <img
                src={COMMUNITY_BUTTON_GIF}
                alt="互動區小熊圖示"
                referrerPolicy="no-referrer"
                className="w-[150px] h-[150px] max-w-none shrink-0 object-contain [transform:translate(-3px,-1px)] drop-shadow-[0_2px_5px_rgba(35,31,32,0.34)]"
              />
            </div>

            <h2 className="relative z-10 font-['Plus_Jakarta_Sans','Noto_Sans_TC',sans-serif] text-[36px] sm:text-[40px] leading-none font-bold text-[#231F20] group-hover:text-[#5A7299] transition-colors">
              互動區
            </h2>
          </button>
        </div>

        {/* Bottom Row: Colophon Card & MascotBear */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 relative px-8 py-7 sm:px-11 sm:py-9">
            <svg
              viewBox="0 0 640 220"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_4px_10px_rgba(35,31,32,0.08)]"
              aria-hidden="true"
            >
              <path
                d="M 58 14 C 210 5, 430 5, 584 14 C 622 17, 632 54, 632 110 C 632 166, 622 203, 584 206 C 430 215, 210 215, 56 206 C 18 203, 8 166, 8 110 C 8 54, 18 17, 58 14 Z"
                fill="#FFFFFF"
              />
              <path
                d="M 46 15 C 204 5, 430 5, 584 14 C 622 17, 632 54, 632 110 C 632 166, 622 203, 584 206 C 430 215, 210 215, 56 206 C 18 203, 8 166, 8 110 C 8 72, 13 42, 27 25"
                fill="none"
                stroke="#231F20"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            <div className="relative z-10">
              <p className="text-[18px] text-[#6A6E75] tracking-widest mb-5">關於這份咖啡廳地圖</p>
              <div className="space-y-4 text-base sm:text-lg text-[#231F20]">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="text-[18px] font-semibold text-[#76383B] w-20 shrink-0">
                    地圖作者
                  </span>
                  <span className="text-[20px] font-semibold text-[#231F20]">mag__art_</span>
                </div>
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="text-[18px] font-semibold text-[#76383B] w-20 shrink-0">
                    網頁製作
                  </span>
                  <div className="font-medium text-[#231F20] flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-[20px]">數位二甲 01 李易璉</span>
                    <span className="text-[20px] text-[#748AB0]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[20px]">數位二甲 04 王映涵</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-4 flex flex-col items-center justify-center">
            <MascotBear alt="Café Note 手繪咖啡小熊插畫" />
          </div>
        </div>
      </section>

      {/* Section 3: Deep Slate-Navy Editorial Footer */}
      <footer className="bg-[#2B3648] text-[#FAF9F5] py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <p className="text-[18px] text-[#C6D0DF]">
            人，網頁有問題嗎? 告訴熊
          </p>

          <button
            type="button"
            onClick={() => onOpenReport('')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#76383B]/90 hover:bg-[#76383B] border border-white/15 text-sm font-medium text-white transition-colors"
          >
            <Flag className="w-5 h-5 text-[#c4b9af]" />
            <span className="text-[18px]">資訊錯誤回報</span>
          </button>
        </div>
      </footer>
    </div>
  );
}

function HomePage() {
  return (
    <PageShell currentView="home">
      {({ onNavigate, onOpenDice, onOpenReport }) => (
        <HomeView
          onNavigate={onNavigate}
          onOpenDice={onOpenDice}
          onOpenReport={onOpenReport}
        />
      )}
    </PageShell>
  );
}

createRoot(document.getElementById('root')).render(<HomePage />);
