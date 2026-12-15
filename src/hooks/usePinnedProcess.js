import { useCallback, useLayoutEffect, useRef } from 'react';
import stableViewportResize from '../utils/stableViewportResize';
import scrollPageTo from '../utils/scrollPageTo';

// A pinned frame whose horizontal rail is driven purely by the page scroll position.
// Wheel and touch input are never intercepted, so the page always scrolls natively.
export default function usePinnedProcess(sectionRef, frameRef, trackRef, count, onIndexChange, enabled = true) {
 const metrics = useRef(null);
 const changeRef = useRef(onIndexChange);
 changeRef.current = onIndexChange;
 // Moves the page so the rail lands `delta` steps away from the one currently shown.
 const navigate = useCallback(delta => {
  const m = metrics.current;
  if (!m || !sectionRef.current) return false;
  m.moveStep(delta);
  return true;
 }, [sectionRef, count]);
 useLayoutEffect(() => {
  const section = sectionRef.current, frame = frameRef.current, track = trackRef.current;
  if (!enabled || !section || !frame || !track) return;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let paintId = 0, layoutId = 0, disposed = false, lastIndex = -1;
  let railPosition = track.scrollLeft, paintTime = 0;
  const moveStep = delta => {
   const m = metrics.current;
   if (!m) return;
   const index = Math.round(railPosition / m.overflow * (count - 1));
   const next = Math.max(0, Math.min(count - 1, index + delta));
   const start = scrollY + section.getBoundingClientRect().top - m.top;
   scrollPageTo(Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, start + m.distance * next / (count - 1))));
  };
  const paint = (time = performance.now()) => {
   paintId = 0;
   const m = metrics.current;
   if (!m) return;
   const progress = Math.max(0, Math.min(1, (m.top - section.getBoundingClientRect().top) / m.distance));
   const target = m.overflow * progress;
   const elapsed = Math.min(40,paintTime ? time - paintTime : 16.67);
   paintTime = time;
   // Ease the rail itself; the selected number follows the card's displayed position.
   railPosition = progress === 0 || progress === 1 || Math.abs(target - railPosition) < .5
    ? target : railPosition + (target - railPosition) * (1 - Math.exp(-elapsed / 100));
   track.scrollTo({left:railPosition,behavior:'instant'});
   const index = Math.round(railPosition / m.overflow * (count - 1));
   if (index !== lastIndex) { lastIndex = index; changeRef.current(index); }
   if (railPosition !== target) paintId = requestAnimationFrame(paint);
   else paintTime = 0;
  };
  const reset = () => {
   metrics.current = null;
   section.removeAttribute('data-process-pinned');
   ['--process-pin-top','--process-frame-height','--process-travel'].forEach(name => section.style.removeProperty(name));
   track.scrollTo({left:0,behavior:'instant'});
   railPosition = 0; paintTime = 0;
  };
  const layout = () => {
   layoutId = 0;
   if (disposed) return;
   if (reduced.matches) { reset(); return; }
   const top = Math.ceil(document.querySelector('.site-header-spacer')?.getBoundingClientRect().height || 80) + 12;
   const height = innerHeight - top - 20;
   // Reveal the full rail before measuring the mobile overflow and frame height.
   section.setAttribute('data-process-pinned','');
   section.style.setProperty('--process-pin-top', `${top}px`);
   const contentHeight = [...frame.children].reduce((total,e)=>{
    const style = getComputedStyle(e);
    return total + e.getBoundingClientRect().height + (parseFloat(style.marginTop) || 0) + (parseFloat(style.marginBottom) || 0);
   },0) + 8;
   if (contentHeight > height || height < 300) { reset(); return; }
   const overflow = Math.max(0, track.scrollWidth - track.clientWidth);
   if (overflow < 1) { reset(); return; }
   const step = track.firstElementChild.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).gap) || 0);
   const transitions = Math.max(1, overflow / step);
   const distance = Math.max(overflow, transitions * Math.max(520, innerHeight * .8));
   section.style.setProperty('--process-frame-height', `${height}px`);
   section.style.setProperty('--process-travel', `${distance}px`);
   metrics.current = {top, distance, overflow, moveStep};
   paint();
  };
  const requestLayout = () => { if (!disposed && !layoutId) layoutId = requestAnimationFrame(layout); };
  const scroll = () => { if (metrics.current && !paintId) paintId = requestAnimationFrame(paint); };
  const observer = new ResizeObserver(requestLayout);
  observer.observe(track); observer.observe(frame.firstElementChild);
  const nav = document.querySelector('.site-header-spacer'); if (nav) observer.observe(nav);
  window.addEventListener('scroll',scroll,{passive:true});
  const resize = stableViewportResize(requestLayout);
  window.addEventListener('resize',resize);
  reduced.addEventListener('change',requestLayout);
  document.fonts?.ready.then(requestLayout);
  layout();
  return () => {
   disposed = true; observer.disconnect(); cancelAnimationFrame(paintId); cancelAnimationFrame(layoutId); reset();
   window.removeEventListener('scroll',scroll); window.removeEventListener('resize',resize);
   reduced.removeEventListener('change',requestLayout);
  };
 }, [sectionRef, frameRef, trackRef, count, enabled]);
 return navigate;
}
