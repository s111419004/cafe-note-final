import { DANCING_BEAR_TRANSITION_GIF } from './cafeHelpers.js';

export { DANCING_BEAR_TRANSITION_GIF };

export function PageTransition({ phase }) {
  if (phase === 'idle') return null;

  const animClass =
    phase === 'entering'
      ? 'animate-curtain-in'
      : phase === 'exiting'
        ? 'animate-curtain-out'
        : 'translate-y-0';

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] bg-[#76383B] flex items-center justify-center pointer-events-auto select-none ${animClass}`}
    >
      <img
        src={DANCING_BEAR_TRANSITION_GIF}
        alt=""
        referrerPolicy="no-referrer"
        className="w-32 sm:w-40 h-auto object-contain pointer-events-none"
      />
    </div>
  );
}
