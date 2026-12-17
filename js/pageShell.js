import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { CAFES } from './cafes.js';
import { DiceModal } from './diceModal.js';
import { FavoritesModal } from './favoritesModal.js';
import { InfoLinksModal } from './infoLinksModal.js';
import { Navbar } from './navbar.js';
import {
  buildPageUrl,
  consumeIncomingCurtainTransition,
  markOutgoingCurtainTransition,
} from './navigation.js';
import { DANCING_BEAR_TRANSITION_GIF, PageTransition } from './pageTransition.js';
import { ReportModal } from './reportModal.js';
import { loadStorage, pushRecentCafeId, saveStorage } from './storage.js';

export function PageShell({
  currentView,
  onSamePageSelectCafe,
  externalReportRequest,
  children,
}) {
  const [transitionPhase, setTransitionPhase] = useState(() =>
    consumeIncomingCurtainTransition() ? 'holding' : 'idle'
  );
  const transitionTimersRef = useRef([]);

  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [isDiceOpen, setIsDiceOpen] = useState(false);
  const [isInfoLinksOpen, setIsInfoLinksOpen] = useState(false);
  const [reportState, setReportState] = useState({ open: false, cafeName: '' });

  const [favorites, setFavorites] = useState(() => loadStorage('cafe_notes_favs', []));
  const [reports, setReports] = useState(() => loadStorage('cafe_notes_reports', []));
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    document.documentElement.classList.remove('curtain-prehold');

    const img = new Image();
    img.src = DANCING_BEAR_TRANSITION_GIF;

    if (transitionPhase === 'holding') {
      const tExit = window.setTimeout(() => {
        setTransitionPhase('exiting');
      }, 280);
      const tIdle = window.setTimeout(() => {
        setTransitionPhase('idle');
      }, 620);
      transitionTimersRef.current.push(tExit, tIdle);
    }

    return () => {
      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
      transitionTimersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  useEffect(() => {
    saveStorage('cafe_notes_favs', favorites);
  }, [favorites]);

  useEffect(() => {
    saveStorage('cafe_notes_reports', reports);
  }, [reports]);

  useEffect(() => {
    if (externalReportRequest && externalReportRequest.open) {
      setReportState({
        open: true,
        cafeName: externalReportRequest.cafeName || '',
      });
    }
  }, [externalReportRequest]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsFavoritesOpen(false);
        setIsDiceOpen(false);
        setIsInfoLinksOpen(false);
        setReportState((prev) => ({ ...prev, open: false }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavigate = useCallback(
    (nextView, params = {}) => {
      if (nextView === currentView && transitionPhase === 'idle') {
        if (params.cafe && onSamePageSelectCafe) {
          onSamePageSelectCafe(params.cafe);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      if (transitionPhase === 'entering') return;

      const targetUrl = buildPageUrl(nextView, params);
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion) {
        window.location.href = targetUrl;
        return;
      }

      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
      transitionTimersRef.current = [];
      setTransitionPhase('entering');
      markOutgoingCurtainTransition();

      const tNav = window.setTimeout(() => {
        window.location.href = targetUrl;
      }, 320);
      transitionTimersRef.current = [tNav];
    },
    [currentView, transitionPhase, onSamePageSelectCafe]
  );

  const handleToggleFavorite = useCallback(
    (cafeId) => {
      setFavorites((prev) => {
        const exists = prev.includes(cafeId);
        showToast(exists ? '已從收藏名單移除' : '已加入收藏名單');
        return exists ? prev.filter((id) => id !== cafeId) : [...prev, cafeId];
      });
    },
    [showToast]
  );

  const handleSelectCafeOnMap = useCallback(
    (cafeId) => {
      if (cafeId) {
        pushRecentCafeId(cafeId);
      }
      if (currentView === 'map' && onSamePageSelectCafe) {
        onSamePageSelectCafe(cafeId);
      } else {
        handleNavigate('map', { cafe: cafeId });
      }
    },
    [currentView, onSamePageSelectCafe, handleNavigate]
  );

  const handleCopyFavorites = async () => {
    const saved = CAFES.filter((c) => favorites.includes(c.id));
    if (!saved.length) return;
    const text = saved
      .map((c, i) => `${i + 1}. ${c.fullName}（${c.region} · ${c.hours}）`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      showToast('已複製收藏名單到剪貼簿');
    } catch {
      showToast('已準備好收藏清單');
    }
  };

  const handleSubmitReport = (payload) => {
    const entry = {
      id: `rep_${Date.now()}`,
      ...payload,
      createdAt: new Date().toISOString(),
    };
    setReports((prev) => [entry, ...prev]);
    showToast('已收到資訊回報，感謝協助維護');
  };

  const openReportModal = useCallback((cafeName = '') => {
    setReportState({ open: true, cafeName });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#ECEEEF] text-[#231F20]">
      <Navbar
        currentView={currentView}
        onNavigate={(view) => handleNavigate(view)}
        onOpenDice={() => setIsDiceOpen(true)}
        onOpenFavorites={() => setIsFavoritesOpen(true)}
        onOpenInfoLinks={() => setIsInfoLinksOpen(true)}
        favoritesCount={favorites.length}
      />

      <main className="flex-1">
        {children({
          favorites,
          onToggleFavorite: handleToggleFavorite,
          onSelectCafeOnMap: handleSelectCafeOnMap,
          onNavigate: handleNavigate,
          onOpenDice: () => setIsDiceOpen(true),
          onOpenFavorites: () => setIsFavoritesOpen(true),
          onOpenReport: openReportModal,
          showToast,
        })}
      </main>

      <FavoritesModal
        isOpen={isFavoritesOpen}
        onClose={() => setIsFavoritesOpen(false)}
        favorites={favorites}
        cafes={CAFES}
        onRemoveFavorite={handleToggleFavorite}
        onSelectCafeOnMap={handleSelectCafeOnMap}
        onCopyList={handleCopyFavorites}
      />

      <DiceModal
        isOpen={isDiceOpen}
        onClose={() => setIsDiceOpen(false)}
        cafes={CAFES}
        favorites={favorites}
        onToggleFavorite={handleToggleFavorite}
        onSelectCafeOnMap={handleSelectCafeOnMap}
      />

      <InfoLinksModal
        isOpen={isInfoLinksOpen}
        onClose={() => setIsInfoLinksOpen(false)}
      />

      <ReportModal
        isOpen={reportState.open}
        initialCafeName={reportState.cafeName}
        onClose={() => setReportState((prev) => ({ ...prev, open: false }))}
        onSubmitReport={handleSubmitReport}
      />

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-[#231F20] text-[#FAF9F5] px-4 py-2.5 rounded-lg shadow-[3px_3px_0_#748AB0] text-xs sm:text-sm font-medium flex items-center gap-2 border border-[#3B3E45]"
        >
          <CheckCircle2 className="w-4 h-4 text-[#DFB8B8] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <PageTransition phase={transitionPhase} />
    </div>
  );
}
