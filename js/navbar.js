import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  ClipboardCheck,
  Coffee,
  Compass,
  Dices,
  Link2,
  MapPin,
  MessageSquarePlus,
} from 'lucide-react';

export function Navbar({
  currentView,
  onNavigate,
  onOpenDice,
  onOpenFavorites,
  onOpenInfoLinks,
  favoritesCount,
}) {
  const containerRef = useRef(null);
  const measureFullRef = useRef(null);
  const measureIconsWithBrandRef = useRef(null);

  const [iconsOnly, setIconsOnly] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [hideBrandText, setHideBrandText] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const updateLayout = () => {
      const container = containerRef.current;
      const fullEl = measureFullRef.current;
      const iconsBrandEl = measureIconsWithBrandRef.current;
      if (!container || !fullEl || !iconsBrandEl) return;

      const styles = window.getComputedStyle(container);
      const padLeft = parseFloat(styles.paddingLeft) || 0;
      const padRight = parseFloat(styles.paddingRight) || 0;
      const availableWidth = container.clientWidth - padLeft - padRight;

      const isNarrowViewport = window.innerWidth < 640;
      const fullNeedsCollapse = availableWidth < fullEl.scrollWidth + 8;
      const brandNeedsHide =
        isNarrowViewport || availableWidth < iconsBrandEl.scrollWidth + 8;

      setIconsOnly(isNarrowViewport || fullNeedsCollapse);
      setHideBrandText(brandNeedsHide);
    };

    updateLayout();

    const observer = new ResizeObserver(updateLayout);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    window.addEventListener('resize', updateLayout);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateLayout);
    };
  }, [favoritesCount]);

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#F4F5F7]/92 backdrop-blur-lg border-b border-[#D4D8DE]">
      {/* Hidden measurement layer to detect exact overflow before text clips */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0 overflow-hidden opacity-0"
      >
        <div
          ref={measureFullRef}
          className="w-max flex items-center justify-between gap-4 whitespace-nowrap"
        >
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="w-9 h-9" />
            <span className="font-editorial text-[26px] font-bold tracking-tight">Café Note</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center h-10 px-3 text-[18px] font-medium gap-1.5">
              <span className="w-5 h-5" />
              <span>咖啡廳</span>
            </span>
            <span className="inline-flex items-center h-10 px-3 text-[18px] font-medium gap-1.5">
              <span className="w-5 h-5" />
              <span>互動區</span>
            </span>
            <span className="inline-flex items-center h-10 px-3 text-[18px] font-medium gap-1.5">
              <span className="w-5 h-5" />
              <span>隨機</span>
            </span>
            <span className="inline-flex items-center h-10 px-3 text-[18px] font-medium gap-1.5">
              <span className="w-5 h-5" />
              <span>
                收藏
                {favoritesCount > 0 && (
                  <span className="ml-1 font-tabular text-[16px] font-semibold">
                    ({favoritesCount})
                  </span>
                )}
              </span>
            </span>
            <span className="inline-flex items-center h-10 px-3 text-[18px] font-medium gap-1.5">
              <span className="w-5 h-5" />
              <span>清單</span>
            </span>
            <span className="inline-flex items-center h-10 px-3 text-[18px] font-medium gap-1.5">
              <span className="w-5 h-5" />
              <span>導覽</span>
            </span>
            <span className="inline-flex items-center h-10 px-3.5 text-[18px] font-semibold gap-1.5">
              <span className="w-5 h-5" />
              <span>資訊連結</span>
            </span>
          </div>
        </div>

        <div
          ref={measureIconsWithBrandRef}
          className="w-max flex items-center justify-between gap-4 whitespace-nowrap"
        >
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="w-9 h-9" />
            <span className="font-editorial text-[26px] font-bold tracking-tight">Café Note</span>
          </div>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: 7 }).map((_, i) => (
              <span key={i} className="inline-flex items-center justify-center w-10 h-10" />
            ))}
          </div>
        </div>
      </div>

      <div
        ref={containerRef}
        className="max-w-7xl mx-auto h-full px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4"
      >
        {/* Left: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left group whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#76383B] rounded-lg"
          title="回到 Café Note 首頁"
          aria-label="回到 Café Note 首頁"
        >
          <span className="w-9 h-9 text-[18px] rounded-full bg-[#76383B] text-[#FAF9F5] flex items-center justify-center transition-transform duration-200 group-hover:scale-105 shadow-xs shrink-0">
            <Coffee className="w-6 h-6 text-[#F3E9E9]" />
          </span>
          {!hideBrandText && (
            <span className="font-editorial text-[24px] lg:text-[26px] font-bold tracking-tight text-[#231F20]">
              Café Note
            </span>
          )}
        </button>

        {/* Right: Uniformly-spaced Operation Bar */}
        <nav
          aria-label="主導覽列"
          className={`ml-auto flex items-center min-w-0 ${
            iconsOnly ? 'gap-0.5 sm:gap-1.5' : 'gap-2'
          }`}
        >
          <button
            type="button"
            onClick={() => onNavigate('map')}
            title="咖啡廳"
            aria-label="咖啡廳"
            className={`inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 ${
              iconsOnly ? 'w-9 sm:w-10 p-0' : 'px-3'
            } rounded-lg text-[18px] font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
              currentView === 'map'
                ? 'bg-[#E6ECF5] text-[#2B3648] font-semibold'
                : 'text-[#4F545C] hover:text-[#231F20] hover:bg-[#E7E9ED]'
            }`}
          >
            <MapPin className="w-5 h-5 text-[#76383B]" />
            {!iconsOnly && <span>咖啡廳</span>}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('community')}
            title="互動區"
            aria-label="互動區"
            className={`inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 ${
              iconsOnly ? 'w-9 sm:w-10 p-0' : 'px-3'
            } rounded-lg text-[18px] font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
              currentView === 'community'
                ? 'bg-[#E6ECF5] text-[#2B3648] font-semibold'
                : 'text-[#4F545C] hover:text-[#231F20] hover:bg-[#E7E9ED]'
            }`}
          >
            <MessageSquarePlus className="w-5 h-5 text-[#5A7299]" />
            {!iconsOnly && <span>互動區</span>}
          </button>

          <button
            type="button"
            onClick={onOpenDice}
            title="隨機"
            aria-label="隨機"
            className={`inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 ${
              iconsOnly ? 'w-9 sm:w-10 p-0' : 'px-3'
            } rounded-lg text-[18px] font-medium text-[#4F545C] hover:text-[#231F20] hover:bg-[#E7E9ED] transition-all duration-150 whitespace-nowrap shrink-0`}
          >
            <Dices className="w-5 h-5 text-[#76383B]" />
            {!iconsOnly && <span>隨機</span>}
          </button>

          <button
            type="button"
            onClick={onOpenFavorites}
            title="收藏"
            aria-label="收藏"
            className={`inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 ${
              iconsOnly ? 'w-9 sm:w-10 p-0' : 'px-3'
            } rounded-lg text-[18px] font-medium text-[#4F545C] hover:text-[#231F20] hover:bg-[#E7E9ED] transition-all duration-150 whitespace-nowrap shrink-0`}
          >
            <Bookmark className="w-5 h-5 text-[#76383B]" />
            {!iconsOnly && (
              <span>
                收藏
                {favoritesCount > 0 && (
                  <span className="ml-1 font-tabular text-[16px] font-semibold text-[#76383B]">
                    ({favoritesCount})
                  </span>
                )}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('guide')}
            title="清單"
            aria-label="清單"
            className={`inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 ${
              iconsOnly ? 'w-9 sm:w-10 p-0' : 'px-3'
            } rounded-lg text-[18px] font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
              currentView === 'guide'
                ? 'bg-[#E6ECF5] text-[#2B3648] font-semibold'
                : 'text-[#4F545C] hover:text-[#231F20] hover:bg-[#E7E9ED]'
            }`}
          >
            <ClipboardCheck className="w-5 h-5 text-[#5A7299]" />
            {!iconsOnly && <span>清單</span>}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('sitemap')}
            title="導覽"
            aria-label="導覽"
            className={`inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 ${
              iconsOnly ? 'w-9 sm:w-10 p-0' : 'px-3'
            } rounded-lg text-[18px] font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
              currentView === 'sitemap'
                ? 'bg-[#E6ECF5] text-[#2B3648] font-semibold'
                : 'text-[#4F545C] hover:text-[#231F20] hover:bg-[#E7E9ED]'
            }`}
          >
            <Compass className="w-5 h-5 text-[#76383B]" />
            {!iconsOnly && <span>導覽</span>}
          </button>

          <button
            type="button"
            onClick={onOpenInfoLinks}
            title="資訊連結"
            aria-label="資訊連結"
            className={`inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 ${
              iconsOnly ? 'w-9 sm:w-10 p-0' : 'px-3.5'
            } rounded-lg text-[18px] font-semibold bg-[#76383B] text-[#FAF9F5] hover:bg-[#5E2B2E] shadow-xs transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0`}
          >
            <Link2 className="w-5 h-5 text-[#E8CECE]" />
            {!iconsOnly && <span>資訊連結</span>}
          </button>
        </nav>
      </div>
    </header>
  );
}
