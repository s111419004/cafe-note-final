import { Fragment } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Bookmark,
  ClipboardCheck,
  Coffee,
  Flag,
  MapPin,
  MessageSquarePlus,
} from 'lucide-react';
import { MascotBear } from './mascotBear.js';
import { PageShell } from './pageShell.js';

const DOODLE_CIRCLE_VARIANTS = [
  {
    fill: 'M 51 8 C 75 7, 92 25, 92 50 C 92 75, 74 93, 49 92 C 25 91, 8 74, 8 49 C 8 24, 26 9, 51 8 Z',
    stroke:
      'M 26 17 C 44 6, 70 8, 84 24 C 95 38, 96 62, 85 78 C 72 93, 46 96, 26 88 C 10 80, 5 57, 9 37 C 12 24, 19 18, 29 13',
    sketch:
      'M 72 14 C 87 22, 94 40, 91 58 C 88 76, 74 88, 56 91',
  },
  {
    fill: 'M 49 8 C 74 9, 92 26, 91 51 C 90 76, 73 92, 48 92 C 24 92, 8 73, 9 48 C 10 23, 25 7, 49 8 Z',
    stroke:
      'M 74 16 C 89 28, 95 52, 86 73 C 76 90, 50 96, 28 89 C 10 82, 5 59, 9 37 C 13 17, 33 7, 56 9 C 65 10, 72 13, 78 18',
    sketch:
      'M 22 18 C 11 29, 7 47, 11 65 C 16 80, 29 89, 44 92',
  },
  {
    fill: 'M 50 9 C 75 8, 91 25, 92 49 C 93 74, 75 91, 50 92 C 26 93, 8 75, 8 50 C 8 25, 25 10, 50 9 Z',
    stroke:
      'M 18 32 C 26 13, 50 6, 72 13 C 89 19, 95 41, 91 63 C 86 83, 64 95, 41 91 C 19 88, 6 69, 9 46 C 10 36, 14 27, 21 20',
    sketch:
      'M 34 11 C 54 6, 76 12, 87 28 C 93 38, 94 50, 91 61',
  },
];

function DoodleStepCircle({ variant }) {
  const paths = DOODLE_CIRCLE_VARIANTS[variant % DOODLE_CIRCLE_VARIANTS.length];
  return (
    <svg
      viewBox="0 0 100 100"
      className="pointer-events-none absolute inset-0 w-full h-full overflow-visible transition-transform duration-150"
      aria-hidden="true"
    >
      <path
        d={paths.fill}
        transform="translate(3.5, 3.5)"
        fill="#748AB0"
        opacity="0.92"
      />
      <path d={paths.fill} fill="#FAF9F5" />
      <path
        d={paths.stroke}
        fill="none"
        stroke="#231F20"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="group-hover:stroke-[#76383B] transition-colors duration-150"
      />
      <path
        d={paths.sketch}
        fill="none"
        stroke="#231F20"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.6"
        className="group-hover:stroke-[#76383B] transition-colors duration-150"
      />
    </svg>
  );
}

function DoodleBadgeCircle() {
  return (
    <svg
      viewBox="0 0 36 36"
      className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
      aria-hidden="true"
    >
      <path
        d="M 18 3 C 27 2.5, 33.5 9, 33 18.5 C 32.5 27.5, 26.5 33.5, 17.5 33 C 8.5 32.5, 3 26.5, 3 17.5 C 3 9, 9.5 3.5, 18 3 Z"
        fill="#76383B"
      />
      <path
        d="M 10 6 C 17 2, 28 4, 32 12 C 35 19, 32 29, 23 32 C 14 35, 5 30, 3.5 21 C 2 13, 6 7, 13 4.5"
        fill="none"
        stroke="#231F20"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function renderMultilineText(text) {
  const parts = text.split('\n');
  return parts.map((part, index) => (
    <Fragment key={index}>
      {part}
      {index < parts.length - 1 && <br />}
    </Fragment>
  ));
}

function SiteGuideView({ onNavigate, onOpenDice, onOpenFavorites, onOpenReport }) {
  const steps = [
    {
      num: 1,
      title: '找咖啡廳',
      subtitle: '點圖釘看店',
      side: 'left',
      action: () => onNavigate('map'),
      icon: 'map',
    },
    {
      num: 2,
      title: '今天去哪?',
      subtitle: '按咖啡機\n抽今天的飲料',
      side: 'right',
      action: onOpenDice,
      icon: 'dice',
    },
    {
      num: 3,
      title: '收藏',
      subtitle: '喜歡的店先存起來',
      side: 'left',
      action: onOpenFavorites,
      icon: 'favorites',
    },
    {
      num: 4,
      title: '互動區',
      subtitle: '留一句探店筆記',
      side: 'right',
      action: () => onNavigate('community'),
      icon: 'community',
    },
    {
      num: 5,
      title: '準備清單',
      subtitle: '出門前勾一勾',
      side: 'left',
      action: () => onNavigate('guide'),
      icon: 'checklist',
    },
    {
      num: 6,
      title: '資訊錯誤回報',
      subtitle: '頁尾按鈕\n發現錯了就告訴熊',
      side: 'right',
      action: () => onOpenReport(''),
      icon: 'report',
    },
  ];

  const renderStepIcon = (icon) => {
    switch (icon) {
      case 'dice':
        return <Coffee className="w-9 h-9 sm:w-[50px] sm:h-[50px] text-[#231F20]" strokeWidth={2} />;
      case 'map':
        return <MapPin className="w-9 h-9 sm:w-[50px] sm:h-[50px] text-[#231F20]" strokeWidth={2} />;
      case 'favorites':
        return <Bookmark className="w-9 h-9 sm:w-[50px] sm:h-[50px] text-[#231F20]" strokeWidth={2} />;
      case 'community':
        return (
          <MessageSquarePlus
            className="w-9 h-9 sm:w-[50px] sm:h-[50px] text-[#231F20]"
            strokeWidth={2}
          />
        );
      case 'checklist':
        return (
          <ClipboardCheck
            className="w-9 h-9 sm:w-[50px] sm:h-[50px] text-[#231F20]"
            strokeWidth={2}
          />
        );
      case 'report':
      default:
        return <Flag className="w-9 h-9 sm:w-[50px] sm:h-[50px] text-[#231F20]" strokeWidth={2} />;
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-between paper-texture">
      <section className="flex-1 py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex flex-col items-center text-center mb-10 sm:mb-12">
            <div className="flex items-center justify-center gap-3 sm:gap-4 mb-4">
              <MascotBear
                alt="Café Note 小熊導覽員"
                className="w-20 h-20 sm:w-24 sm:h-24 shrink-0"
              />

              <div className="relative w-[260px] h-[84.5px] px-6 py-3 flex items-center justify-center">
                <svg
                  viewBox="0 0 210 64"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_3px_6px_rgba(35,31,32,0.08)]"
                  aria-hidden="true"
                >
                  <path
                    d="M 28 8 C 72 4, 146 4, 184 8 C 199 10, 204 20, 204 32 C 204 44, 199 54, 184 56 C 146 60, 72 60, 28 56 C 17 54, 14 45, 14 38 L 4 32 L 14 26 C 14 19, 17 10, 28 8 Z"
                    fill="#FFFFFF"
                  />
                  <path
                    d="M 24 9 C 70 4, 146 4, 184 8 C 199 10, 204 20, 204 32 C 204 44, 199 54, 184 56 C 146 60, 72 60, 28 56 C 17 54, 14 45, 14 38 L 4 32 L 14 26 C 14 21, 16 15, 20 12"
                    fill="none"
                    stroke="#231F20"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <span className="relative z-10 pl-2 text-[30px] font-bold text-[#231F20] whitespace-nowrap">
                  跟我走一圈！
                </span>
              </div>
            </div>

            <h1 className="font-editorial text-[65px] font-bold text-[#231F20] tracking-tight">
              網站導覽
            </h1>
          </div>

          <div className="relative sitemap-timeline-stage">
            <div
              className="hidden sm:block pointer-events-none absolute top-4 bottom-4 left-1/2 -translate-x-1/2 border-l-2 border-dashed border-[#8E96A0]"
              aria-hidden="true"
            />

            <div
              className="sm:hidden pointer-events-none absolute top-6 bottom-6 left-10 border-l-2 border-dashed border-[#8E96A0]"
              aria-hidden="true"
            />

            <div className="space-y-3 sm:space-y-0">
              {steps.map((step) => {
                const isLeft = step.side === 'left';
                return (
                  <div
                    key={step.num}
                    className="relative grid grid-cols-1 sm:grid-cols-2 items-center"
                  >
                    <button
                      type="button"
                      onClick={step.action}
                      className="sm:hidden group flex items-center gap-4 text-left w-full py-1 focus-visible:outline-2 focus-visible:outline-[#76383B] rounded-2xl"
                    >
                      <span className="relative z-10 w-20 h-20 flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105">
                        <DoodleStepCircle variant={step.num - 1} />
                        <span className="relative z-10 flex items-center justify-center">
                          {renderStepIcon(step.icon)}
                        </span>
                      </span>
                      <div className="min-w-0">
                        <span
                          className={`relative inline-flex items-center justify-center w-[30px] h-[30px] text-white ${
                            step.num === 1 ? 'text-[19px]' : 'text-[18px]'
                          } font-bold font-tabular mb-1`}
                        >
                          <DoodleBadgeCircle />
                          <span
                            className={`relative z-10 ${step.num === 2 ? 'text-[18px]' : ''}`}
                          >
                            {step.num}
                          </span>
                        </span>
                        <h2 className="font-['Plus_Jakarta_Sans','Noto_Sans_TC',sans-serif] text-[30px] font-bold text-[#231F20] group-hover:text-[#76383B] transition-colors leading-tight">
                          {renderMultilineText(step.title)}
                        </h2>
                        <p className="text-[18px] text-[#5B5F66] mt-0.5 leading-snug">
                          {renderMultilineText(step.subtitle)}
                        </p>
                      </div>
                    </button>

                    <div
                      className={`hidden sm:flex items-center ${
                        isLeft ? 'justify-end pr-8' : 'justify-end pr-8 pointer-events-none'
                      }`}
                    >
                      {isLeft && (
                        <button
                          type="button"
                          onClick={step.action}
                          className="group flex items-center gap-5 text-right rounded-2xl py-1 px-1.5 transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#76383B]"
                        >
                          <div>
                            <div className="flex justify-end mb-1">
                              <span className="relative inline-flex items-center justify-center w-[30px] h-[30px] text-white text-[18px] font-bold font-tabular">
                                <DoodleBadgeCircle />
                                <span className="relative z-10">{step.num}</span>
                              </span>
                            </div>
                            <h2
                              className={`font-['Plus_Jakarta_Sans','Noto_Sans_TC',sans-serif] ${
                                step.num === 3 ? 'text-[40px]' : 'text-[35px]'
                              } font-bold text-[#231F20] group-hover:text-[#76383B] transition-colors leading-tight`}
                            >
                              {renderMultilineText(step.title)}
                            </h2>
                            <p className="text-[20px] text-[#5B5F66] mt-1 leading-snug">
                              {renderMultilineText(step.subtitle)}
                            </p>
                          </div>

                          <span className="relative z-10 w-24 h-24 flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105">
                            <DoodleStepCircle variant={step.num - 1} />
                            <span className="relative z-10 flex items-center justify-center">
                              {renderStepIcon(step.icon)}
                            </span>
                          </span>
                        </button>
                      )}
                    </div>

                    <div
                      className={`hidden sm:flex items-center ${
                        !isLeft ? 'justify-start pl-8' : 'justify-start pl-8 pointer-events-none'
                      }`}
                    >
                      {!isLeft && (
                        <button
                          type="button"
                          onClick={step.action}
                          className="group flex items-center gap-5 text-left rounded-2xl py-1 px-1.5 transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#76383B]"
                        >
                          <span className="relative z-10 w-24 h-24 flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105">
                            <DoodleStepCircle variant={step.num - 1} />
                            <span className="relative z-10 flex items-center justify-center">
                              {renderStepIcon(step.icon)}
                            </span>
                          </span>

                          <div>
                            <div className="flex justify-start mb-1">
                              <span className="relative inline-flex items-center justify-center w-[30px] h-[30px] text-white text-[18px] font-bold font-tabular">
                                <DoodleBadgeCircle />
                                <span className="relative z-10">{step.num}</span>
                              </span>
                            </div>
                            <h2 className="font-['Plus_Jakarta_Sans','Noto_Sans_TC',sans-serif] text-[35px] font-bold text-[#231F20] group-hover:text-[#76383B] transition-colors leading-tight">
                              {renderMultilineText(step.title)}
                            </h2>
                            <p className="text-[20px] text-[#5B5F66] mt-1 leading-snug">
                              {renderMultilineText(step.subtitle)}
                            </p>
                          </div>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-center text-[18px] text-[#6A6E75] mt-10 leading-relaxed">
            {renderMultilineText(
              '收藏與貼文會保存在目前瀏覽器中\n實際營業資訊請依店家公告為準'
            )}
          </p>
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
    </div>
  );
}

function SitemapPage() {
  return (
    <PageShell currentView="sitemap">
      {({ onNavigate, onOpenDice, onOpenFavorites, onOpenReport }) => (
        <SiteGuideView
          onNavigate={onNavigate}
          onOpenDice={onOpenDice}
          onOpenFavorites={onOpenFavorites}
          onOpenReport={onOpenReport}
        />
      )}
    </PageShell>
  );
}

createRoot(document.getElementById('root')).render(<SitemapPage />);
