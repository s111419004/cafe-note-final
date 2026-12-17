import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Flag, RotateCcw } from 'lucide-react';
import { CHECKLIST_COMPLETE_GIF, GUIDE_CHECKLIST } from './cafeHelpers.js';
import { MascotBear } from './mascotBear.js';
import { PageShell } from './pageShell.js';
import { loadStorage, saveStorage } from './storage.js';

function renderDoodleItemIcon(id, checked) {
  const strokeColor = checked ? '#76383B' : '#231F20';

  switch (id) {
    case 'item_charger':
      return (
        <svg
          viewBox="0 0 36 36"
          className="w-[35px] h-[35px] shrink-0 transition-colors"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M 10 9 C 14 8, 22 8, 26 9 C 28 10, 28 18, 27 28 C 23 29, 13 29, 9 28 C 8 18, 8 10, 10 9 Z" />
          <path d="M 14 5 L 14 8.5 M 22 5 L 22 8.5" />
          <path d="M 19 13 L 15 19 L 19 19 L 17 25 L 22 18 L 18 18 Z" />
        </svg>
      );
    case 'item_earphones':
      return (
        <svg
          viewBox="0 0 36 36"
          className="w-[35px] h-[35px] shrink-0 transition-colors"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M 8 20 C 8 11, 12 7, 18 7 C 24 7, 28 11, 28 20" />
          <rect x="6" y="19" width="5.5" height="9.5" rx="2.5" />
          <rect x="24.5" y="19" width="5.5" height="9.5" rx="2.5" />
        </svg>
      );
    case 'item_keys':
      return (
        <svg
          viewBox="0 0 36 36"
          className="w-[35px] h-[35px] shrink-0 transition-colors"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="13" cy="14" r="6" />
          <circle cx="12.5" cy="13.5" r="1.5" />
          <path d="M 17.5 18.5 L 28 29 M 23 24 L 26.5 20.5 M 26 27 L 29 24" />
        </svg>
      );
    case 'item_phone':
      return (
        <svg
          viewBox="0 0 36 36"
          className="w-[35px] h-[35px] shrink-0 transition-colors"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M 11 6 C 15 5.5, 21 5.5, 25 6 C 26.5 7, 26.5 29, 25 30 C 21 30.5, 15 30.5, 11 30 C 9.5 29, 9.5 7, 11 6 Z" />
          <path d="M 16 9.5 L 20 9.5" />
          <circle cx="18" cy="26.5" r="1.1" fill={strokeColor} />
        </svg>
      );
    case 'item_wallet':
      return (
        <svg
          viewBox="0 0 36 36"
          className="w-[35px] h-[35px] shrink-0 transition-colors"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M 6 11 C 12 9.5, 24 9.5, 29 11 C 30 14, 30 24, 29 27 C 24 28, 12 28, 6 27 C 5 23, 5 14, 6 11 Z" />
          <path d="M 22 16 L 30 16 L 30 22 L 22 22 C 20 22, 20 16, 22 16 Z" />
          <circle cx="24" cy="19" r="1" fill={strokeColor} />
        </svg>
      );
    case 'item_laptop':
      return (
        <svg
          viewBox="0 0 36 36"
          className="w-[35px] h-[35px] shrink-0 transition-colors"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M 9 9 C 14 8.5, 22 8.5, 27 9 L 27 22 L 9 22 Z" />
          <path d="M 5 26.5 L 9 22 L 27 22 L 31 26.5 C 24 27.5, 12 27.5, 5 26.5 Z" />
        </svg>
      );
    case 'item_cup':
    default:
      return (
        <svg
          viewBox="0 0 36 36"
          className="w-[35px] h-[35px] shrink-0 transition-colors"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M 20 5 L 18 11" />
          <path d="M 10 12 C 14 11, 22 11, 26 12 L 26 14.5 L 10 14.5 Z" />
          <path d="M 11.5 14.5 L 13 29.5 C 16 30.5, 20 30.5, 23 29.5 L 24.5 14.5" />
          <path d="M 13.5 21.5 C 16 21, 20 21, 22.5 21.5" />
        </svg>
      );
  }
}

function GuideView({ checkedIds, onToggleCheck, onResetChecks, onOpenReport }) {
  const checkedCount = GUIDE_CHECKLIST.filter((item) => checkedIds.includes(item.id)).length;
  const progressPct = Math.round((checkedCount / GUIDE_CHECKLIST.length) * 100);
  const [isCelebrationMounted, setIsCelebrationMounted] = useState(false);
  const [isCelebrationVisible, setIsCelebrationVisible] = useState(false);
  const [celebrationRunId, setCelebrationRunId] = useState(0);
  const prevCheckedCountRef = useRef(checkedCount);
  const holdTimerRef = useRef(null);
  const unmountTimerRef = useRef(null);

  useEffect(() => {
    const img = new Image();
    img.src = CHECKLIST_COMPLETE_GIF;
    return () => {
      if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
      if (unmountTimerRef.current !== null) window.clearTimeout(unmountTimerRef.current);
    };
  }, []);

  const dismissCelebration = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setIsCelebrationVisible(false);
    if (unmountTimerRef.current !== null) {
      window.clearTimeout(unmountTimerRef.current);
    }
    unmountTimerRef.current = window.setTimeout(() => {
      setIsCelebrationMounted(false);
      unmountTimerRef.current = null;
    }, 300);
  };

  useEffect(() => {
    const prev = prevCheckedCountRef.current;
    prevCheckedCountRef.current = checkedCount;

    if (prev < GUIDE_CHECKLIST.length && checkedCount === GUIDE_CHECKLIST.length) {
      if (unmountTimerRef.current !== null) {
        window.clearTimeout(unmountTimerRef.current);
        unmountTimerRef.current = null;
      }
      setCelebrationRunId((id) => id + 1);
      setIsCelebrationMounted(true);
    } else if (checkedCount < GUIDE_CHECKLIST.length) {
      dismissCelebration();
    }
  }, [checkedCount]);

  useEffect(() => {
    if (!isCelebrationMounted || celebrationRunId === 0) return;

    setIsCelebrationVisible(false);
    let raf1 = 0;
    let raf2 = 0;

    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setIsCelebrationVisible(true);
      });
    });

    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
    }
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      dismissCelebration();
    }, 1500);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') dismissCelebration();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isCelebrationMounted, celebrationRunId]);

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-between paper-texture">
      <section className="flex-1 py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-[0px] text-[#76383B] font-semibold tracking-[0.16em] mb-1.5">
              出門去咖啡廳前先檢查一下
            </p>
            <div className="inline-flex flex-col items-center">
              <h1 className="font-editorial text-[80px] font-bold text-[#231F20] tracking-tight leading-none">
                CHECK!
              </h1>
              <svg
                viewBox="0 0 200 16"
                className="w-[198px] h-[20px] mt-1"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M 8 9 Q 55 3, 102 8 T 192 7"
                  stroke="#76383B"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="hidden lg:flex lg:col-span-2 flex-col items-center justify-center text-center">
              <svg
                viewBox="0 0 120 150"
                className="w-0 h-0 text-[0px] text-[#231F20] animate-mascot-float overflow-hidden"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M40 72 C25 68, 25 48, 42 46 C38 30, 58 20, 62 34 C76 26, 92 40, 80 54 C96 60, 92 78, 76 80 L40 80 Z" />
                <line x1="52" y1="54" x2="52" y2="61" />
                <line x1="68" y1="54" x2="68" y2="61" />
                <path d="M55 68 Q60 74 65 68" />
                <path d="M36 62 Q20 50 24 38" />
                <path d="M84 62 Q100 50 96 38" />
                <path d="M50 82 L46 112 L38 114" />
                <path d="M70 82 L76 112 L84 114" />
              </svg>
              <span className="w-0 h-0 text-[0px] font-medium text-[#5B5F66] mt-1 overflow-hidden">
                出發前打勾確認
              </span>
            </div>

            <div className="lg:col-span-7 relative px-6 py-7 sm:px-9 sm:py-8">
              <svg
                viewBox="0 0 640 620"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[6px_6px_0_rgba(116,138,176,0.45)]"
                aria-hidden="true"
              >
                <path
                  d="M 28 10 C 210 4, 430 5, 612 11 C 629 12, 633 27, 633 48 L 632 572 C 632 595, 628 608, 610 610 C 430 615, 210 615, 28 610 C 12 608, 7 594, 7 572 L 8 48 C 8 26, 12 12, 28 10 Z"
                  fill="#FFFFFF"
                />
                <path
                  d="M 24 11 C 206 4, 430 5, 612 11 C 629 12, 633 27, 633 48 L 632 572 C 632 595, 628 608, 610 610 C 430 615, 210 615, 28 610 C 12 608, 7 594, 7 572 L 8 48 C 8 32, 11 20, 18 14"
                  fill="none"
                  stroke="#231F20"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5">
                  <div>
                    <span className="text-[25px] font-bold text-[#231F20] font-tabular">
                      已準備 {checkedCount} / {GUIDE_CHECKLIST.length} 項
                    </span>
                    <div className="relative mt-2 w-[177px] h-3">
                      <div className="absolute left-[2px] inset-y-[2px] w-[172px] rounded-full overflow-hidden bg-[#F1F3F5]">
                        <div
                          className="h-full bg-[#76383B] transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <svg
                        viewBox="0 0 160 14"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute inset-0 w-full h-full"
                        aria-hidden="true"
                      >
                        <path
                          d="M 5 2 C 55 1, 105 1.5, 155 2 C 158 3, 158 11, 155 12 C 105 13, 55 12.5, 5 12 C 2 11, 2 3, 5 2 Z"
                          fill="none"
                          stroke="#231F20"
                          strokeWidth="2"
                          strokeLinecap="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      </svg>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onResetChecks}
                    className="group relative inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#231F20] hover:text-[#76383B] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    <svg
                      viewBox="0 0 120 40"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-0 w-full h-full"
                      aria-hidden="true"
                    >
                      <path
                        d="M 10 4 C 42 2, 78 2, 110 4 C 116 5, 117 12, 117 20 C 117 28, 116 35, 110 36 C 78 38, 42 38, 10 36 C 4 35, 3 28, 3 20 C 3 12, 4 5, 10 4 Z"
                        fill="#FAF9F5"
                      />
                      <path
                        d="M 8 5 C 40 2, 78 2, 110 4 C 116 5, 117 12, 117 20 C 117 28, 116 35, 110 36 C 78 38, 42 38, 10 36 C 4 35, 3 28, 3 20 C 3 13, 4 7, 7 5"
                        fill="none"
                        stroke="#231F20"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        className="group-hover:stroke-[#76383B] transition-colors"
                      />
                    </svg>
                    <RotateCcw className="relative z-10 w-[20px] h-[20px]" />
                    <span className="relative z-10 text-[20px]">重設勾選</span>
                  </button>
                </div>

                <svg
                  viewBox="0 0 560 10"
                  preserveAspectRatio="none"
                  className="w-full h-2.5 mb-5"
                  aria-hidden="true"
                >
                  <path
                    d="M 2 5 Q 140 2, 280 5 T 558 5"
                    fill="none"
                    stroke="#231F20"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="6 6"
                    opacity="0.4"
                  />
                </svg>

                <div className="space-y-3">
                  {GUIDE_CHECKLIST.map((item) => {
                    const checked = checkedIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onToggleCheck(item.id)}
                        className="group relative w-full text-left flex items-center justify-between gap-4 px-5 py-3.5 transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#76383B] rounded-xl"
                      >
                        <svg
                          viewBox="0 0 560 64"
                          preserveAspectRatio="none"
                          className="pointer-events-none absolute inset-0 w-full h-full"
                          aria-hidden="true"
                        >
                          <path
                            d="M 14 4 C 190 2, 370 2.5, 546 4 C 555 5, 557 16, 557 32 C 557 48, 555 59, 546 60 C 370 62, 190 61.5, 14 60 C 5 59, 3 48, 3 32 C 3 16, 5 5, 14 4 Z"
                            fill={checked ? '#F4ECEC' : '#FFFFFF'}
                          />
                          <path
                            d="M 12 4.5 C 188 2, 370 2.5, 546 4 C 555 5, 557 16, 557 32 C 557 48, 555 59, 546 60 C 370 62, 188 61.5, 14 60 C 5 59, 3 48, 3 32 C 3 19, 4 9, 9 5.5"
                            fill="none"
                            stroke={checked ? '#76383B' : '#231F20'}
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            vectorEffect="non-scaling-stroke"
                            className="group-hover:stroke-[#76383B] transition-colors"
                          />
                        </svg>

                        <div className="relative z-10 flex items-center gap-3.5 min-w-0">
                          <svg
                            viewBox="0 0 32 32"
                            className="w-7 h-7 shrink-0"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M 5 5.5 C 12 4, 21 4, 26.5 5.5 C 28 11, 28 21, 26.5 26.5 C 20 28, 11 28, 5 26.5 C 4 20, 4 12, 5 5.5 Z"
                              fill={checked ? '#76383B' : '#FFFFFF'}
                              stroke={checked ? '#76383B' : '#231F20'}
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            {checked && (
                              <path
                                d="M 9 16 L 14.5 21.5 L 23.5 10.5"
                                stroke="#FFFFFF"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            )}
                          </svg>

                          <span
                            className={`font-['Plus_Jakarta_Sans','Noto_Sans_TC',sans-serif] text-[25px] font-bold transition-colors ${
                              checked ? 'line-through text-[#76383B]/75' : 'text-[#231F20]'
                            }`}
                          >
                            {item.title}
                          </span>
                        </div>

                        <span className="relative z-10">
                          {renderDoodleItemIcon(item.id, checked)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 flex flex-col items-center justify-center gap-3">
              <div className="relative w-[300px] h-[170px] px-7 py-6 flex items-center justify-center text-center">
                <svg
                  viewBox="0 0 300 250"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[5px_5px_0_rgba(116,138,176,0.45)]"
                  aria-hidden="true"
                >
                  <path
                    d="M 28 14 C 95 6, 205 6, 272 14 C 288 18, 292 40, 292 112 C 292 184, 288 206, 272 210 C 232 216, 195 216, 168 216 L 150 242 L 132 216 C 98 216, 62 216, 28 210 C 12 206, 8 184, 8 112 C 8 40, 12 18, 28 14 Z"
                    fill="#FFFFFF"
                  />
                  <path
                    d="M 24 15 C 92 6, 205 6, 272 14 C 288 18, 292 40, 292 112 C 292 184, 288 206, 272 210 C 232 216, 195 216, 168 216 L 150 242 L 132 216 C 98 216, 62 216, 28 210 C 12 206, 8 184, 8 112 C 8 56, 10 30, 19 19"
                    fill="none"
                    stroke="#231F20"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <p className="relative z-10 pb-4 w-[242px] text-[30px] font-bold text-[#231F20] leading-relaxed">
                  東西帶齊再出門!
                </p>
              </div>
              <MascotBear alt="小熊咖啡師提醒" className="w-36 h-36 sm:w-40 sm:h-40" />
            </div>
          </div>
        </div>
      </section>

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

      {isCelebrationMounted && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="全部清單已確認完成"
          onClick={dismissCelebration}
          className={`fixed inset-0 z-50 flex items-center justify-center p-6 cursor-pointer guide-celebration-overlay transition-all duration-300 ease-out ${
            isCelebrationVisible
              ? 'opacity-100 bg-[#231F20]/25 backdrop-blur-md'
              : 'opacity-0 bg-[#231F20]/0 backdrop-blur-none pointer-events-none'
          }`}
        >
          <img
            key={celebrationRunId}
            src={CHECKLIST_COMPLETE_GIF}
            alt="全部物品準備完成動畫"
            referrerPolicy="no-referrer"
            className={`w-56 sm:w-64 h-auto object-contain pointer-events-none select-none drop-shadow-[0_12px_28px_rgba(35,31,32,0.22)] transition-all duration-300 ease-out ${
              isCelebrationVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
            }`}
          />
        </div>
      )}
    </div>
  );
}

function GuidePage() {
  const [checkedGuideIds, setCheckedGuideIds] = useState(() =>
    loadStorage('cafe_notes_guide_checks', [])
  );

  useEffect(() => {
    saveStorage('cafe_notes_guide_checks', checkedGuideIds);
  }, [checkedGuideIds]);

  const handleToggleCheck = (id) => {
    setCheckedGuideIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <PageShell currentView="guide">
      {({ onOpenReport }) => (
        <GuideView
          checkedIds={checkedGuideIds}
          onToggleCheck={handleToggleCheck}
          onResetChecks={() => setCheckedGuideIds([])}
          onOpenReport={onOpenReport}
        />
      )}
    </PageShell>
  );
}

createRoot(document.getElementById('root')).render(<GuidePage />);
