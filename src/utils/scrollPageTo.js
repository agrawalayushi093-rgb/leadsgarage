// Programmatic page scroll: eased on desktop (via usePageScroll), browser-smooth on touch.
export default function scrollPageTo(top) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) { window.scrollTo({ top, behavior: 'instant' }); return; }
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.dispatchEvent(new CustomEvent('page-scroll-to', { detail: { top } }));
  } else window.scrollTo({ top, behavior: 'smooth' });
}
