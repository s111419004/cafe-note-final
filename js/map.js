import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import L from 'leaflet';
import {
  Bookmark,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Compass,
  ExternalLink,
  Flag,
  History,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { CAFES } from './cafes.js';
import {
  FILTER_TAGS,
  GOOGLE_MAPS_LIST_URL,
  PRICE_RANGES,
  REGIONS,
  getCafeRealtimeStatus,
} from './cafeHelpers.js';
import { PageShell } from './pageShell.js';
import { loadStorage, saveStorage } from './storage.js';

const REGION_CENTERS = {
  全部地區: { lat: 24.45, lng: 121.05, zoom: 8 },
  雙北捷運市區: { lat: 25.0418, lng: 121.5356, zoom: 12 },
  基隆地區: { lat: 25.1282, lng: 121.7419, zoom: 13 },
  桃園地區: { lat: 24.978, lng: 121.265, zoom: 12 },
  新竹地區: { lat: 24.812, lng: 120.985, zoom: 13 },
  台中地區: { lat: 24.1477, lng: 120.6736, zoom: 13 },
  '嘉義/彰化': { lat: 23.78, lng: 120.49, zoom: 10 },
  台南地區: { lat: 22.9997, lng: 120.227, zoom: 13 },
  高雄地區: { lat: 22.6273, lng: 120.3014, zoom: 13 },
  東部地區: { lat: 24.4, lng: 121.65, zoom: 9 },
};

function DoodleBoxSvg({
  fill = '#FFFFFF',
  stroke = '#231F20',
  strokeWidth = 2.4,
  shadow = false,
  className = '',
}) {
  return (
    <svg
      viewBox="0 0 320 60"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-0 w-full h-full ${
        shadow ? 'drop-shadow-[3px_3px_0_rgba(116,138,176,0.5)]' : ''
      } ${className}`}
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

function MapView({
  cafes,
  selectedCafeId,
  onSelectCafe,
  favorites,
  onToggleFavorite,
  recentIds,
  onClearRecent,
  onOpenReportForCafe,
}) {
  const [activeDrawer, setActiveDrawer] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? null : 'filter'
  );
  const [isPopupMinimized, setIsPopupMinimized] = useState(false);
  const [currentZoom, setCurrentZoom] = useState(14);
  const [filters, setFilters] = useState({
    search: '',
    onlyOpen: false,
    region: '全部地區',
    price: '全部價位',
    tags: [],
  });

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const touchStartYRef = useRef(null);
  const onSelectRef = useRef(onSelectCafe);
  onSelectRef.current = onSelectCafe;

  const filteredCafes = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return cafes.filter((cafe) => {
      if (filters.region !== '全部地區' && cafe.region !== filters.region) {
        return false;
      }
      if (filters.price !== '全部價位' && cafe.price !== filters.price) {
        return false;
      }
      if (filters.onlyOpen) {
        const status = getCafeRealtimeStatus(cafe);
        if (!status.isOpenNow) return false;
      }
      if (filters.tags.length > 0) {
        for (const t of filters.tags) {
          if (!cafe.tags.includes(t)) return false;
        }
      }
      if (q) {
        const hay =
          `${cafe.fullName} ${cafe.address} ${cafe.region} ${cafe.district} ${cafe.notes} ${cafe.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [cafes, filters]);

  const selectedCafe = useMemo(
    () => cafes.find((c) => c.id === selectedCafeId) || null,
    [cafes, selectedCafeId]
  );

  const recentCafes = useMemo(
    () => recentIds.map((id) => cafes.find((c) => c.id === id)).filter(Boolean),
    [cafes, recentIds]
  );

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [25.032, 121.536],
      zoom: 14,
      zoomControl: false,
      attributionControl: false,
    });

    L.control.zoom({ position: 'bottomleft' }).addTo(map);

    const streetLayer = L.tileLayer(
      'https://wmts.nlsc.gov.tw/wmts/EMAP/default/GoogleMapsCompatible/{z}/{y}/{x}',
      {
        maxZoom: 19,
        minZoom: 7,
        className: 'cafe-street-tiles',
      }
    ).addTo(map);
    streetLayer.bringToBack();

    map.on('zoomend', () => {
      setCurrentZoom(map.getZoom());
    });

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = layerGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 240);
    return () => clearTimeout(timer);
  }, [activeDrawer]);

  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    const showLabels = currentZoom >= 15;

    filteredCafes.forEach((cafe) => {
      const isSelected = cafe.id === selectedCafeId;
      const isFav = favorites.includes(cafe.id);
      const status = getCafeRealtimeStatus(cafe);

      const bg = isSelected
        ? '#FF0000'
        : cafe.isClosedPermanent
        ? '#9CA3AF'
        : status.isOpenNow
        ? '#76383B'
        : '#6A6E75';

      const ringColor = isFav ? '#748AB0' : '#231F20';
      const pinSize = isSelected ? 60 : 40;
      const anchorX = pinSize / 2;
      const anchorY = Math.round(pinSize * (38 / 40));
      const labelHtml =
        showLabels || isSelected
          ? `<span class="cafe-pin-label" style="
              margin-left:5px;
              font-size:${isSelected ? '12px' : '11px'};
              font-weight:${isSelected ? '700' : '600'};
              color:#231F20;
              white-space:nowrap;
              max-width:130px;
              overflow:hidden;
              text-overflow:ellipsis;
            ">${cafe.mainTitle}</span>`
          : '';

      const icon = L.divIcon({
        className: 'cafe-pin-marker',
        html: `<div style="display:flex;align-items:center;">
          <div style="position:relative;width:${pinSize}px;height:${pinSize}px;flex-shrink:0;">
            <svg viewBox="0 0 30 34" width="${pinSize}" height="${pinSize}" style="filter:drop-shadow(1px 2px 0 rgba(35,31,32,0.22));">
              <path d="M15 2 C21.8 1.8, 27.2 7, 27 14 C26.8 22.5, 16.5 31.2, 15 32 C13.5 31.2, 3.2 22.5, 3 14 C2.8 7, 8.2 2.2, 15 2 Z" fill="${bg}" stroke="${ringColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M10.2 12.2 h7.4 v3.4 a3.7 3.7 0 0 1 -7.4 0 v-3.4 z m7.4 .7 h1.4 a1.4 1.4 0 0 1 0 2.8 h-1.4" fill="none" stroke="#FAF9F5" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          ${labelHtml}
        </div>`,
        iconSize: [pinSize, pinSize],
        iconAnchor: [anchorX, anchorY],
      });

      const marker = L.marker([cafe.lat, cafe.lng], {
        icon,
        zIndexOffset: isSelected ? 900 : isFav ? 300 : 0,
      });

      marker.bindTooltip(
        `<div style="font-size:12px;font-weight:700;color:#231F20;">${cafe.mainTitle}</div><div style="font-size:11px;color:#5B5F66;">${cafe.hours} · ${status.label}</div>`,
        { direction: 'top', offset: [0, isSelected ? -52 : -34] }
      );

      marker.on('click', () => {
        setIsPopupMinimized(false);
        onSelectRef.current(cafe.id);
      });

      marker.addTo(layer);
    });
  }, [filteredCafes, selectedCafeId, favorites, currentZoom]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!selectedCafe || !map) return;
    setIsPopupMinimized(false);
    const targetZoom = 15;
    const mapSize = map.getSize();
    const isDesktopLayout = mapSize.x >= 680;
    const offsetX = isDesktopLayout ? Math.min(227, Math.round(mapSize.x * 0.25)) : 0;
    const offsetY = isDesktopLayout ? 40 : -Math.min(155, Math.round(mapSize.y * 0.22));
    const cafePoint = map.project([selectedCafe.lat, selectedCafe.lng], targetZoom);
    const targetCenter = map.unproject(
      L.point(cafePoint.x - offsetX, cafePoint.y - offsetY),
      targetZoom
    );
    map.flyTo(targetCenter, targetZoom, {
      duration: 0.65,
    });
  }, [selectedCafe]);

  const handleJumpRegion = (regionName) => {
    setFilters((prev) => ({ ...prev, region: regionName }));
    const target = REGION_CENTERS[regionName];
    if (target && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([target.lat, target.lng], target.zoom, {
        duration: 0.7,
      });
    }
  };

  const toggleTag = (tag) => {
    setFilters((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag],
    }));
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      onlyOpen: false,
      region: '全部地區',
      price: '全部價位',
      tags: [],
    });
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([25.032, 121.536], 14, { duration: 0.6 });
    }
  };

  const handleSelectFromDrawer = (cafeId) => {
    onSelectCafe(cafeId);
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      setActiveDrawer(null);
    }
  };

  const selectedStatus = selectedCafe ? getCafeRealtimeStatus(selectedCafe) : null;
  const isSelectedFav = selectedCafe ? favorites.includes(selectedCafe.id) : false;

  return (
    <div className="relative h-[calc(100vh-4rem)] w-full flex overflow-hidden bg-[#E4E7EB]">
      <div className="relative flex-1 h-full min-w-0">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Top-left Doodle Region Quick Jump & Google Maps Link / Mobile Filter Icons */}
        <div className="absolute top-3.5 left-3.5 right-3.5 sm:right-auto z-20 flex items-center gap-2 sm:gap-2.5 pointer-events-none">
          <div className="pointer-events-auto relative px-2 py-1.5 min-w-0 flex-1 sm:flex-none max-w-full">
            <svg
              viewBox="0 0 640 52"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[3px_3px_0_rgba(116,138,176,0.5)]"
              aria-hidden="true"
            >
              <path
                d="M 16 4 C 210 1.5, 430 2, 624 4 C 634 5, 636 14, 636 26 C 636 38, 634 47, 624 48 C 430 50.5, 210 50, 16 48 C 6 47, 4 38, 4 26 C 4 14, 6 5, 16 4 Z"
                fill="#FFFFFF"
              />
              <path
                d="M 13 4.5 C 206 1.5, 430 2, 624 4 C 634 5, 636 14, 636 26 C 636 38, 634 47, 624 48 C 430 50.5, 206 50, 16 48 C 6 47, 4 38, 4 26 C 4 16, 6 8, 10 5.5"
                fill="none"
                stroke="#231F20"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <div className="relative z-10 flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
              {REGIONS.map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => handleJumpRegion(region)}
                  className={`px-2.5 py-1 rounded-lg text-[16px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    filters.region === region
                      ? 'bg-[#76383B] text-white'
                      : 'text-[#4B4F56] hover:bg-[#ECEEEF] hover:text-[#231F20]'
                  }`}
                >
                  {region === '全部地區' ? '全台' : region.replace('捷運市區', '').replace('地區', '')}
                </button>
              ))}
            </div>
          </div>

          <div className="pointer-events-auto flex sm:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveDrawer((prev) => (prev === 'filter' ? null : 'filter'))}
              className={`relative w-11 h-11 flex items-center justify-center transition-transform duration-150 active:scale-95 ${
                activeDrawer === 'filter' ? 'text-white' : 'text-[#231F20]'
              }`}
              aria-label="開啟篩選面板"
            >
              <DoodleBoxSvg
                fill={activeDrawer === 'filter' ? '#76383B' : '#FFFFFF'}
                stroke="#231F20"
                strokeWidth={2.5}
                shadow
              />
              <SlidersHorizontal className="relative z-10 w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => setActiveDrawer((prev) => (prev === 'recent' ? null : 'recent'))}
              className={`relative w-11 h-11 flex items-center justify-center transition-transform duration-150 active:scale-95 ${
                activeDrawer === 'recent' ? 'text-white' : 'text-[#231F20]'
              }`}
              aria-label="開啟最近瀏覽"
            >
              <DoodleBoxSvg
                fill={activeDrawer === 'recent' ? '#2B3648' : '#FFFFFF'}
                stroke="#231F20"
                strokeWidth={2.5}
                shadow
              />
              <History className="relative z-10 w-[18px] h-[18px]" />
            </button>
          </div>

          <a
            href={GOOGLE_MAPS_LIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group pointer-events-auto hidden sm:inline-flex relative items-center gap-1.5 px-3.5 py-2 text-[16px] font-semibold text-[#231F20] transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
          >
            <DoodleBoxSvg fill="#FFFFFF" stroke="#231F20" strokeWidth={2.5} shadow />
            <ExternalLink className="relative z-10 w-[16px] h-[16px] text-[#76383B]" />
            <span className="relative z-10 text-[16px]">Google 地圖清單</span>
          </a>
        </div>

        {!selectedCafe && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 pointer-events-none max-w-[calc(100%-2rem)]">
            <div className="relative px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-medium text-[#231F20] flex items-center gap-2 whitespace-nowrap">
              <DoodleBoxSvg fill="#FFFFFF" stroke="#231F20" strokeWidth={2.5} shadow />
              <MapPin className="relative z-10 w-4 h-4 text-[#76383B] shrink-0" />
              <span className="relative z-10 truncate">點擊地圖圖釘或列表查看咖啡廳資訊</span>
            </div>
          </div>
        )}

        {selectedCafe && selectedStatus && (
          <div className="absolute bottom-0 left-0 right-0 sm:bottom-4 sm:left-6 sm:right-auto sm:w-[430px] z-30">
            <div
              className={`relative px-5 pt-2.5 pb-4 sm:px-5 sm:py-4 transition-all duration-200 ${
                isPopupMinimized ? '' : 'max-h-[68vh] sm:max-h-none sm:h-[410px] flex flex-col'
              }`}
            >
              <svg
                viewBox="0 0 430 360"
                preserveAspectRatio="none"
                className="sm:hidden pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_-4px_14px_rgba(35,31,32,0.14)]"
                aria-hidden="true"
              >
                <path
                  d="M 3 359 L 3 28 C 3 12, 14 4, 34 3 C 150 1.5, 280 2, 396 3 C 416 4, 427 12, 427 28 L 427 359 Z"
                  fill="#FFFFFF"
                />
                <path
                  d="M 3 359 L 3 28 C 3 12, 14 4, 34 3 C 150 1.5, 280 2, 396 3 C 416 4, 427 12, 427 28 L 427 359"
                  fill="none"
                  stroke="#231F20"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              <svg
                viewBox="0 0 430 360"
                preserveAspectRatio="none"
                className="hidden sm:block pointer-events-none absolute inset-0 w-full h-full drop-shadow-[5px_5px_0_rgba(116,138,176,0.5)]"
                aria-hidden="true"
              >
                <path
                  d="M 22 6 C 145 2, 285 2.5, 408 6 C 421 7, 424 19, 424 34 L 424 326 C 424 341, 421 353, 408 354 C 285 358, 145 357.5, 22 354 C 9 353, 6 341, 6 326 L 6 34 C 6 19, 9 7, 22 6 Z"
                  fill="#FFFFFF"
                />
                <path
                  d="M 18 6.5 C 142 2, 285 2.5, 408 6 C 421 7, 424 19, 424 34 L 424 326 C 424 341, 421 353, 408 354 C 285 358, 142 357.5, 22 354 C 9 353, 6 341, 6 326 L 6 34 C 6 22, 8 12, 14 8"
                  fill="none"
                  stroke="#231F20"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              <div className="relative z-10 flex flex-col min-h-0 flex-1">
                <div
                  className="sm:hidden flex justify-center pb-2 shrink-0 touch-none"
                  onTouchStart={(e) => {
                    touchStartYRef.current = e.touches[0]?.clientY ?? null;
                  }}
                  onTouchEnd={(e) => {
                    if (touchStartYRef.current === null) return;
                    const deltaY = (e.changedTouches[0]?.clientY ?? 0) - touchStartYRef.current;
                    touchStartYRef.current = null;
                    if (deltaY < -28) setIsPopupMinimized(false);
                    else if (deltaY > 28) setIsPopupMinimized(true);
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setIsPopupMinimized((prev) => !prev)}
                    className="py-1 px-6 -my-1 cursor-pointer"
                    aria-label={isPopupMinimized ? '展開完整資訊' : '收合為重點資訊'}
                  >
                    <span className="block w-11 h-1.5 rounded-full bg-[#C8CCD2]" />
                  </button>
                </div>

                <div
                  className="pb-2.5 sm:pb-3 flex items-center justify-between gap-3 shrink-0"
                  onTouchStart={(e) => {
                    touchStartYRef.current = e.touches[0]?.clientY ?? null;
                  }}
                  onTouchEnd={(e) => {
                    if (touchStartYRef.current === null) return;
                    const deltaY = (e.changedTouches[0]?.clientY ?? 0) - touchStartYRef.current;
                    touchStartYRef.current = null;
                    if (deltaY < -28) setIsPopupMinimized(false);
                    else if (deltaY > 28) setIsPopupMinimized(true);
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[18px] text-[#5B5F66] mb-0.5">
                      <span className="truncate text-[18px]">
                        {selectedCafe.region} · {selectedCafe.district}
                      </span>
                    </div>
                    <h3 className="font-editorial text-[25px] font-bold text-[#231F20] truncate">
                      {selectedCafe.mainTitle}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsPopupMinimized((prev) => !prev)}
                      className={`${
                        isPopupMinimized ? 'hidden sm:inline-flex' : 'inline-flex'
                      } items-center gap-1 px-2.5 py-1.5 rounded-lg text-[18px] font-semibold text-[#5B5F66] hover:bg-[#ECEEEF] hover:text-[#231F20] transition-colors`}
                      title={isPopupMinimized ? '展開資訊' : '收起資訊'}
                    >
                      {isPopupMinimized ? (
                        <>
                          <ChevronUp className="w-[20px] h-[20px]" />
                          <span className="text-[18px]">展開</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-[20px] h-[20px]" />
                          <span className="hidden sm:inline text-[18px]">收起</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectCafe(null)}
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5B5F66] hover:bg-[#ECEEEF] hover:text-[#231F20] transition-colors"
                      aria-label="關閉店家資訊"
                    >
                      <X className="w-[30px] h-[30px]" />
                    </button>
                  </div>
                </div>

                {isPopupMinimized && (
                  <div className="sm:hidden space-y-2.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span
                        className={`text-[18px] font-semibold ${
                          selectedStatus.tone === 'open'
                            ? 'text-[#5A7299]'
                            : selectedStatus.tone === 'permanent'
                            ? 'text-[#6A6E75]'
                            : 'text-[#76383B]'
                        }`}
                      >
                        {selectedStatus.label}
                      </span>
                      <span className="text-[16px] text-[#231F20] font-tabular">
                        {selectedCafe.hours}
                      </span>
                      <span className="text-[#9CA3AF]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[16px] text-[#231F20] font-tabular">
                        {selectedCafe.price}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          selectedCafe.fullName
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-[18px] font-semibold text-white transition-transform duration-150 active:scale-95"
                      >
                        <DoodleBoxSvg fill="#2B3648" stroke="#231F20" strokeWidth={2.2} />
                        <ExternalLink className="relative z-10 w-[18px] h-[18px]" />
                        <span className="relative z-10 text-[18px]">Google 地圖</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => onToggleFavorite(selectedCafe.id)}
                        className={`relative inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-[18px] font-semibold transition-transform duration-150 active:scale-95 ${
                          isSelectedFav ? 'text-white' : 'text-[#231F20]'
                        }`}
                      >
                        <DoodleBoxSvg
                          fill={isSelectedFav ? '#76383B' : '#FFFFFF'}
                          stroke={isSelectedFav ? '#76383B' : '#231F20'}
                          strokeWidth={2.2}
                        />
                        <Bookmark className="relative z-10 w-[18px] h-[18px]" />
                        <span className="relative z-10 text-[18px]">
                          {isSelectedFav ? '已收藏' : '加入收藏'}
                        </span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsPopupMinimized(false)}
                      className="w-full pt-0.5 text-center text-xs text-[#6A6E75] hover:text-[#231F20] transition-colors"
                    >
                      往上滑或點擊看地址、特色與標籤
                    </button>
                  </div>
                )}

                {!isPopupMinimized && (
                  <div className="space-y-3 overflow-y-auto no-scrollbar pr-0.5 flex-1">
                    <svg
                      viewBox="0 0 380 8"
                      preserveAspectRatio="none"
                      className="w-full h-2 shrink-0"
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

                    <div className="flex items-start justify-between gap-2 -mt-1">
                      {selectedCafe.subTitle ? (
                        <p className="text-[16px] text-[#5B5F66] min-w-0">{selectedCafe.subTitle}</p>
                      ) : (
                        <span />
                      )}
                      <span
                        className={`text-[18px] font-semibold shrink-0 ${
                          selectedStatus.tone === 'open'
                            ? 'text-[#5A7299]'
                            : selectedStatus.tone === 'permanent'
                            ? 'text-[#6A6E75]'
                            : 'text-[#76383B]'
                        }`}
                      >
                        {selectedStatus.label}
                      </span>
                    </div>

                    {selectedCafe.address && (
                      <p className="text-[16px] text-[#5B5F66] flex items-start gap-1.5 leading-snug">
                        <MapPin className="w-[16px] h-[16px] text-[#76383B] shrink-0 mt-1" />
                        <span className="text-[16px]">{selectedCafe.address}</span>
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[16px] text-[#231F20] font-tabular">
                      <span className="text-[16px]">{selectedCafe.hours}</span>
                      <span className="text-[#9CA3AF]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[16px]">{selectedCafe.price}</span>
                    </div>

                    <p className="text-[16px] text-[#3B3E45] leading-relaxed">{selectedCafe.notes}</p>

                    {selectedCafe.tags.length > 0 && (
                      <div className="text-[16px] text-[#76383B]">
                        {selectedCafe.tags.map((t, idx) => (
                          <span key={t} className="text-[16px]">
                            #{t}
                            {idx < selectedCafe.tags.length - 1 ? ' · ' : ''}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(selectedCafe.id)}
                        className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 text-[18px] font-semibold transition-transform duration-150 hover:-translate-y-0.5 ${
                          isSelectedFav ? 'text-white' : 'text-[#231F20]'
                        }`}
                      >
                        <DoodleBoxSvg
                          fill={isSelectedFav ? '#76383B' : '#FFFFFF'}
                          stroke={isSelectedFav ? '#76383B' : '#231F20'}
                          strokeWidth={2.2}
                        />
                        <Bookmark className="relative z-10 w-[18px] h-[18px]" />
                        <span className="relative z-10 text-[18px]">
                          {isSelectedFav ? '已收藏' : '加入收藏'}
                        </span>
                      </button>

                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          selectedCafe.fullName
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative inline-flex items-center gap-1.5 px-3.5 py-2 text-[18px] font-semibold text-white transition-transform duration-150 hover:-translate-y-0.5"
                      >
                        <DoodleBoxSvg fill="#2B3648" stroke="#231F20" strokeWidth={2.2} />
                        <ExternalLink className="relative z-10 w-[18px] h-[18px]" />
                        <span className="relative z-10 text-[18px]">Google 地圖</span>
                      </a>

                      <a
                        href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${selectedCafe.lat},${selectedCafe.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative inline-flex items-center gap-1.5 px-3.5 py-2 text-[18px] font-semibold text-[#231F20] transition-transform duration-150 hover:-translate-y-0.5"
                        title="查看店門口街景實況"
                      >
                        <DoodleBoxSvg fill="#FFFFFF" stroke="#231F20" strokeWidth={2.2} />
                        <Compass className="relative z-10 w-[18px] h-[18px] text-[#76383B]" />
                        <span className="relative z-10 text-[18px]">街景</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => onOpenReportForCafe(selectedCafe.fullName)}
                        className="ml-auto inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-[18px] font-medium text-[#5B5F66] hover:text-[#76383B] hover:bg-[#ECEEEF] transition-colors"
                        title="回報此店家資訊錯誤"
                      >
                        <Flag className="w-[18px] h-[18px]" />
                        <span>回報</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Edge Vertical Doodle Toggle Tabs & Drawers */}
      <div
        className={`${
          activeDrawer ? 'flex' : 'hidden sm:flex'
        } absolute sm:relative inset-y-0 right-0 z-40 sm:z-30 h-full shrink-0`}
      >
        <div className="hidden sm:flex w-12 bg-[#FAF9F5] border-l-2 border-[#231F20] flex-col items-center py-3.5 gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveDrawer((prev) => (prev === 'filter' ? null : 'filter'))}
            className={`relative w-9 py-3 flex flex-col items-center gap-1.5 text-xs font-bold transition-transform duration-150 hover:-translate-y-0.5 ${
              activeDrawer === 'filter' ? 'text-white' : 'text-[#231F20]'
            }`}
            title={activeDrawer === 'filter' ? '收起篩選面板' : '展開篩選面板'}
          >
            <svg
              viewBox="0 0 40 90"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <path
                d="M 8 3 C 16 1.5, 24 1.5, 32 3 C 37 5, 38 14, 38 45 C 38 76, 37 85, 32 87 C 24 88.5, 16 88.5, 8 87 C 3 85, 2 76, 2 45 C 2 14, 3 5, 8 3 Z"
                fill={activeDrawer === 'filter' ? '#76383B' : '#FFFFFF'}
              />
              <path
                d="M 7 3.5 C 16 1.5, 24 1.5, 32 3 C 37 5, 38 14, 38 45 C 38 76, 37 85, 32 87 C 24 88.5, 16 88.5, 8 87 C 3 85, 2 76, 2 45 C 2 18, 3 8, 6 4.5"
                fill="none"
                stroke="#231F20"
                strokeWidth="2.2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <SlidersHorizontal className="relative z-10 w-[18px] h-[18px]" />
            <span className="relative z-10 text-[18px] [writing-mode:vertical-rl] tracking-widest">
              篩選
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDrawer((prev) => (prev === 'recent' ? null : 'recent'))}
            className={`relative w-9 py-3 flex flex-col items-center gap-1.5 text-xs font-bold transition-transform duration-150 hover:-translate-y-0.5 ${
              activeDrawer === 'recent' ? 'text-white' : 'text-[#231F20]'
            }`}
            title={activeDrawer === 'recent' ? '收起最近瀏覽' : '展開最近瀏覽'}
          >
            <svg
              viewBox="0 0 40 120"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <path
                d="M 8 3 C 16 1.5, 24 1.5, 32 3 C 37 5, 38 16, 38 60 C 38 104, 37 115, 32 117 C 24 118.5, 16 118.5, 8 117 C 3 115, 2 104, 2 60 C 2 16, 3 5, 8 3 Z"
                fill={activeDrawer === 'recent' ? '#2B3648' : '#FFFFFF'}
              />
              <path
                d="M 7 3.5 C 16 1.5, 24 1.5, 32 3 C 37 5, 38 16, 38 60 C 38 104, 37 115, 32 117 C 24 118.5, 16 118.5, 8 117 C 3 115, 2 104, 2 60 C 2 20, 3 8, 6 4.5"
                fill="none"
                stroke="#231F20"
                strokeWidth="2.2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <History className="relative z-10 w-[18px] h-[18px]" />
            <span className="relative z-10 text-[18px] [writing-mode:vertical-rl] tracking-widest">
              最近瀏覽
            </span>
          </button>
        </div>

        {activeDrawer === 'filter' && (
          <aside className="w-[300px] sm:w-[345px] h-full bg-[#FAF9F5] border-l-2 border-[#231F20] flex flex-col overflow-hidden">
            <div className="px-4 py-3.5 bg-[#FFFFFF] border-b-2 border-dashed border-[#231F20]/30 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#76383B]" />
                <h2 className="font-['Plus_Jakarta_Sans','Noto_Sans_TC',sans-serif] font-semibold text-[16px] text-[#231F20]">
                  篩選條件
                </h2>
                <span className="text-[16px] font-tabular text-[#76383B] font-semibold">
                  {filteredCafes.length} / {cafes.length}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="p-1.5 rounded-lg text-[#76383B] hover:bg-[#F3E9E9] transition-colors"
                  title="重設篩選"
                >
                  <RotateCcw className="w-[16px] h-[16px]" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDrawer(null)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[16px] font-semibold text-[#76383B] hover:bg-[#F3E9E9] transition-colors"
                >
                  <span className="text-[16px]">收起</span>
                  <ChevronRight className="w-[16px] h-[16px]" />
                </button>
              </div>
            </div>

            <div className="p-4 space-y-4 bg-[#F6F7F8] border-b-2 border-dashed border-[#231F20]/30">
              <div className="relative">
                <DoodleBoxSvg fill="#FFFFFF" stroke="#231F20" strokeWidth={2.2} />
                <Search className="w-4 h-4 text-[#5B5F66] absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                  placeholder="搜尋店名、地址、備註…"
                  className="relative z-10 w-full pl-9 pr-3 py-2 bg-transparent text-[16px] text-[#231F20] placeholder:text-[#7D828B] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, onlyOpen: !prev.onlyOpen }))}
                  className={`relative px-3 py-1.5 text-[16px] font-semibold transition-transform duration-150 hover:-translate-y-0.5 ${
                    filters.onlyOpen ? 'text-white' : 'text-[#5A7299]'
                  }`}
                >
                  <DoodleBoxSvg
                    fill={filters.onlyOpen ? '#5A7299' : '#FFFFFF'}
                    stroke={filters.onlyOpen ? '#231F20' : '#5A7299'}
                    strokeWidth={2}
                  />
                  <span className="relative z-10 text-[16px]">營業中</span>
                </button>

                {FILTER_TAGS.map((tag, idx) => {
                  const active = filters.tags.includes(tag);
                  const fontSizeClass = idx === FILTER_TAGS.length - 1 ? 'text-[15px]' : 'text-[16px]';
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`relative px-3 py-1.5 ${fontSizeClass} font-semibold transition-transform duration-150 hover:-translate-y-0.5 ${
                        active ? 'text-white' : 'text-[#231F20]'
                      }`}
                    >
                      <DoodleBoxSvg
                        fill={active ? '#76383B' : '#FFFFFF'}
                        stroke="#231F20"
                        strokeWidth={2}
                      />
                      <span className={`relative z-10 ${fontSizeClass}`}>{tag}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <label className="text-[16px] font-semibold text-[#231F20] shrink-0">
                  消費區間
                </label>
                <div className="relative flex-1">
                  <DoodleBoxSvg fill="#FFFFFF" stroke="#231F20" strokeWidth={2} />
                  <select
                    value={filters.price}
                    onChange={(e) => setFilters((prev) => ({ ...prev, price: e.target.value }))}
                    className="relative z-10 w-full appearance-none pl-3 pr-8 py-1.5 bg-transparent text-[16px] font-medium text-[#231F20] focus:outline-none"
                  >
                    {PRICE_RANGES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#231F20] z-10"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-dashed divide-[#231F20]/20">
              {filteredCafes.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#6A6E75]">
                  找不到符合條件的咖啡廳，試著放寬篩選條件看看。
                </div>
              ) : (
                filteredCafes.slice(0, 80).map((cafe) => {
                  const st = getCafeRealtimeStatus(cafe);
                  const isSel = cafe.id === selectedCafeId;
                  return (
                    <button
                      key={cafe.id}
                      type="button"
                      onClick={() => handleSelectFromDrawer(cafe.id)}
                      className={`w-full text-left px-4 py-3.5 transition-colors ${
                        isSel ? 'bg-[#F4ECEC]' : 'hover:bg-[#FFFFFF]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-[16px] text-[#231F20] leading-snug">
                          {cafe.mainTitle}
                        </span>
                        <span
                          className={`text-[16px] font-semibold shrink-0 ${
                            st.tone === 'open' ? 'text-[#5A7299]' : 'text-[#6A6E75]'
                          }`}
                        >
                          {st.label}
                        </span>
                      </div>
                      <div className="mt-1 text-[16px] text-[#6A6E75] font-tabular leading-snug">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[16px]">{cafe.district}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[16px]">{cafe.hours}</span>
                        </div>
                        <div className="mt-0.5 text-[16px]">{cafe.timeDesc}</div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>
        )}

        {activeDrawer === 'recent' && (
          <aside className="w-[300px] sm:w-[345px] h-full bg-[#FAF9F5] border-l-2 border-[#231F20] flex flex-col overflow-hidden">
            <div className="px-4 py-3.5 bg-[#FFFFFF] border-b-2 border-dashed border-[#231F20]/30 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#2B3648]" />
                <h2 className="font-['Plus_Jakarta_Sans','Noto_Sans_TC',sans-serif] font-semibold text-[16px] text-[#231F20]">
                  最近瀏覽
                </h2>
                <span className="text-[16px] font-tabular text-[#2B3648] font-semibold">
                  {recentCafes.length}
                </span>
              </div>
              <div className="flex items-center gap-1">
                {recentCafes.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearRecent}
                    className="p-1.5 rounded-lg text-[#2B3648] hover:bg-[#E6ECF5] transition-colors"
                    title="清除瀏覽紀錄"
                  >
                    <Trash2 className="w-[16px] h-[16px]" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveDrawer(null)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[16px] font-semibold text-[#2B3648] hover:bg-[#E6ECF5] transition-colors"
                >
                  <span className="text-[16px]">收起</span>
                  <ChevronRight className="w-[16px] h-[16px]" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-dashed divide-[#231F20]/20">
              {recentCafes.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#6A6E75]">
                  尚無瀏覽紀錄。在地圖上點擊任一咖啡廳圖釘，便會自動記錄在這裡。
                </div>
              ) : (
                recentCafes.map((cafe) => {
                  const st = getCafeRealtimeStatus(cafe);
                  return (
                    <button
                      key={cafe.id}
                      type="button"
                      onClick={() => handleSelectFromDrawer(cafe.id)}
                      className="w-full text-left px-4 py-3.5 hover:bg-[#FFFFFF] transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-[16px] text-[#231F20] leading-snug">
                          {cafe.mainTitle}
                        </span>
                        <span
                          className={`text-[16px] font-semibold shrink-0 ${
                            st.tone === 'open' ? 'text-[#5A7299]' : 'text-[#6A6E75]'
                          }`}
                        >
                          {st.label}
                        </span>
                      </div>
                      <div className="mt-1 text-[16px] text-[#6A6E75] font-tabular leading-snug">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[16px]">{cafe.district}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[16px]">{cafe.hours}</span>
                        </div>
                        <div className="mt-0.5 text-[16px]">{cafe.socketDesc}</div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function MapPage() {
  const [selectedCafeId, setSelectedCafeId] = useState(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('cafe');
  });
  const [recentIds, setRecentIds] = useState(() => loadStorage('cafe_notes_recent', []));
  const [reportReq, setReportReq] = useState({ open: false, cafeName: '', seq: 0 });

  useEffect(() => {
    saveStorage('cafe_notes_recent', recentIds);
  }, [recentIds]);

  const handleSelectCafe = useCallback((cafeId) => {
    setSelectedCafeId(cafeId);
    if (cafeId) {
      setRecentIds((prev) => [cafeId, ...prev.filter((id) => id !== cafeId)].slice(0, 15));
      const url = new URL(window.location.href);
      url.searchParams.set('cafe', cafeId);
      window.history.replaceState({}, '', url.toString());
    } else {
      const url = new URL(window.location.href);
      url.searchParams.delete('cafe');
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  return (
    <PageShell
      currentView="map"
      onSamePageSelectCafe={handleSelectCafe}
      externalReportRequest={reportReq}
    >
      {({ favorites, onToggleFavorite, showToast }) => (
        <MapView
          cafes={CAFES}
          selectedCafeId={selectedCafeId}
          onSelectCafe={handleSelectCafe}
          favorites={favorites}
          onToggleFavorite={onToggleFavorite}
          recentIds={recentIds}
          onClearRecent={() => {
            setRecentIds([]);
            showToast('已清除最近瀏覽紀錄');
          }}
          onOpenReportForCafe={(cafeName) =>
            setReportReq((prev) => ({ open: true, cafeName, seq: prev.seq + 1 }))
          }
        />
      )}
    </PageShell>
  );
}

createRoot(document.getElementById('root')).render(<MapPage />);
