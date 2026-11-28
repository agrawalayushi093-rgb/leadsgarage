import { useEffect } from 'react';

export default function usePinnedCapabilities(sectionRef, frameRef) {
 useEffect(() => {
  const section = sectionRef.current, frame = frameRef.current;
  if (!section || !frame) return;
  const cards = [...frame.querySelectorAll('[data-capability-card]')];
  const heading = frame.querySelector('[data-capability-heading]');
  const desktop = matchMedia('(min-width:1101px) and (min-height:600px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let metrics = null, paintFrame = 0, layoutFrame = 0, disposed = false;
  const paint = () => {
   paintFrame = 0;
   if (!metrics) return;
   section.style.setProperty('--capability-offset', `${Math.max(0, Math.min(metrics.distance, scrollY - metrics.start))}px`);
  };
  const scroll = () => { if (metrics && !paintFrame) paintFrame = requestAnimationFrame(paint); };
  const clear = () => {
   metrics = null; cancelAnimationFrame(paintFrame); paintFrame = 0;
   section.removeAttribute('data-capability-pinned');
   ['--capability-top','--capability-frame-height','--capability-distance','--capability-card-height','--capability-step','--capability-offset'].forEach(name => section.style.removeProperty(name));
  };
  const layout = () => {
   layoutFrame = 0;
   if (disposed) return;
   if (!desktop.matches || reduced.matches) { clear(); return; }
   const nav = Math.ceil(document.querySelector('.site-header-spacer')?.getBoundingClientRect().height || 80) + 12;
   const height = innerHeight - nav - 20;
   section.setAttribute('data-capability-pinned','');
   section.style.setProperty('--capability-top', `${nav}px`);
   section.style.setProperty('--capability-frame-height', `${height}px`);
   section.style.removeProperty('--capability-card-height');
   cards.forEach(card => card.getAnimations().forEach(animation => animation.cancel()));
   const cardHeight = Math.max(...cards.map(card => card.offsetHeight));
   if (height < cardHeight + 120 || heading.offsetHeight > height - 80) { clear(); return; }
   const gap = Math.max(60, Math.min(100, innerHeight * .09));
   const step = cardHeight + gap;
   // Release as the final four cards fit into the frame. The heading and
   // remaining cards then leave together through normal document scrolling.
   const contentBottom = 40 + (Math.ceil(cards.length / 2) - 1) * step + cardHeight + 80 + 24;
   const distance = Math.max(0, contentBottom - height);
   section.style.setProperty('--capability-card-height', `${cardHeight}px`);
   section.style.setProperty('--capability-step', `${step}px`);
   section.style.setProperty('--capability-distance', `${distance}px`);
   metrics = {distance, start:scrollY + section.getBoundingClientRect().top - nav};
   paint();
  };
  const requestLayout = () => { if (!disposed && !layoutFrame) layoutFrame = requestAnimationFrame(layout); };
  const observer = new ResizeObserver(requestLayout);
  observer.observe(heading);
  window.addEventListener('scroll', scroll, {passive:true});
  window.addEventListener('resize', requestLayout);
  reduced.addEventListener('change', requestLayout);
  document.fonts?.ready.then(requestLayout);
  layout();
  return () => {
   disposed = true; clear(); cancelAnimationFrame(layoutFrame); observer.disconnect();
   window.removeEventListener('scroll', scroll); window.removeEventListener('resize', requestLayout);
   reduced.removeEventListener('change', requestLayout);
  };
 }, [sectionRef, frameRef]);
}
