import { useEffect } from 'react';

// Pin the complete frame; document scroll moves the static list inside it.
export default function usePinnedStrengths(sectionRef, frameRef, trackRef) {
 useEffect(() => {
  const section = sectionRef.current, frame = frameRef.current, track = trackRef.current;
  if (!section || !frame || !track) return;
  const desktop = matchMedia('(min-width:1101px) and (min-height:600px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let metrics = null, paintFrame = 0, layoutFrame = 0, disposed = false;
  const paint = () => {
   paintFrame = 0;
   if (!metrics) return;
   const offset = Math.max(0, Math.min(metrics.distance, scrollY - metrics.start));
   track.style.transform = `translate3d(0,${-offset}px,0)`;
  };
  const scroll = () => { if (metrics && !paintFrame) paintFrame = requestAnimationFrame(paint); };
  const clear = () => {
   metrics = null; cancelAnimationFrame(paintFrame); paintFrame = 0;
   section.removeAttribute('data-strength-pinned');
   ['--strength-pin-top','--strength-pin-height','--strength-pin-distance','--strength-window-height'].forEach(name => section.style.removeProperty(name));
   track.style.removeProperty('transform');
  };
  const layout = () => {
   layoutFrame = 0;
   if (disposed) return;
   if (!desktop.matches || reduced.matches) { clear(); return; }
   const nav = Math.ceil(document.querySelector('.site-header-spacer')?.getBoundingClientRect().height || 80) + 12;
   const height = innerHeight - nav - 20;
   section.setAttribute('data-strength-pinned','');
   section.style.setProperty('--strength-pin-top', `${nav}px`);
   section.style.setProperty('--strength-pin-height', `${height}px`);
   const heading = frame.querySelector('header');
   const gap = parseFloat(getComputedStyle(track).marginTop) || 0;
   const available = height - heading.offsetHeight - gap - 48;
   const tallest = Math.max(...[...track.querySelectorAll('article')].map(card => card.offsetHeight));
   if (available < tallest + 16) { clear(); return; }
   const windowHeight = Math.min(available, Math.max(tallest + 16, Math.min(595, Math.max(340, innerWidth * .31))));
   section.style.setProperty('--strength-window-height', `${windowHeight}px`);
   const distance = Math.max(0, track.scrollHeight - windowHeight);
   section.style.setProperty('--strength-pin-distance', `${distance}px`);
   metrics = {distance, start:scrollY + section.getBoundingClientRect().top - nav};
   paint();
  };
  const requestLayout = () => { if (!disposed && !layoutFrame) layoutFrame = requestAnimationFrame(layout); };
  const observer = new ResizeObserver(requestLayout);
  observer.observe(frame.querySelector('header'));
  const images = [...track.querySelectorAll('img')];
  images.forEach(image => image.addEventListener('load', requestLayout));
  window.addEventListener('scroll', scroll, {passive:true});
  window.addEventListener('resize', requestLayout);
  reduced.addEventListener('change', requestLayout);
  document.fonts?.ready.then(requestLayout);
  layout();
  return () => {
   disposed = true; clear(); cancelAnimationFrame(layoutFrame); observer.disconnect();
   window.removeEventListener('scroll', scroll); window.removeEventListener('resize', requestLayout);
   reduced.removeEventListener('change', requestLayout);
   images.forEach(image => image.removeEventListener('load', requestLayout));
  };
 }, [sectionRef, frameRef, trackRef]);
}
