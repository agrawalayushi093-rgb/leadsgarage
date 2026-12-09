import { useCallback, useLayoutEffect, useRef } from 'react';

export default function usePinnedProcess(sectionRef, frameRef, trackRef, count, onIndexChange) {
 const metrics = useRef(null);
 const changeRef = useRef(onIndexChange);
 changeRef.current = onIndexChange;
 const navigate = useCallback(direction => {
  const m = metrics.current, section = sectionRef.current;
  if (!m || !section) return false;
  const start = scrollY + section.getBoundingClientRect().top - m.top;
  const progress = Math.max(0, Math.min(1, (scrollY - start) / m.distance));
  const index = Math.max(0, Math.min(count - 1, Math.round(progress * (count - 1)) + direction));
  window.scrollTo({top:start + m.distance * index / (count - 1),behavior:'smooth'});
  return true;
 }, [sectionRef, count]);
 useLayoutEffect(() => {
  const section = sectionRef.current, frame = frameRef.current, track = trackRef.current;
  if (!section || !frame || !track) return;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let paintId = 0, layoutId = 0, disposed = false, lastIndex = -1;
  let wheelFrame = 0, wheelTarget = 0, wheelPosition = 0, wheelTime = 0, lastWheelY = 0;
  const stopWheel = () => { cancelAnimationFrame(wheelFrame); wheelFrame = 0; wheelTime = 0; };
  const animateWheel = time => {
   const elapsed = Math.min(40, wheelTime ? time - wheelTime : 16.67);
   wheelTime = time;
   const diff = wheelTarget - wheelPosition;
   wheelPosition = Math.abs(diff) < .5 ? wheelTarget : wheelPosition + diff * (1 - Math.exp(-elapsed / 95));
   window.scrollTo({top:wheelPosition,behavior:'instant'});
   lastWheelY = scrollY;
   if (wheelPosition !== wheelTarget) wheelFrame = requestAnimationFrame(animateWheel);
   else { wheelFrame = 0; wheelTime = 0; }
  };
  const wheel = event => {
   if (event.ctrlKey || event.metaKey || event.defaultPrevented) return;
   if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) { stopWheel(); return; }
   const m = metrics.current, rect = section.getBoundingClientRect();
   if (!m || rect.top > m.top + 2 || rect.bottom < innerHeight - 24) return;
   event.preventDefault(); event.stopPropagation();
   if (!wheelFrame) wheelTarget = wheelPosition = lastWheelY = scrollY;
   const delta = event.deltaX * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? track.clientWidth : 1) * m.distance / m.overflow;
   if (Math.sign(wheelTarget - wheelPosition) !== Math.sign(delta)) wheelTarget = wheelPosition;
   const max = Math.max(0,document.documentElement.scrollHeight - innerHeight);
   wheelTarget = Math.max(0,Math.min(max,Math.max(wheelPosition - innerHeight,Math.min(wheelPosition + innerHeight,wheelTarget + delta))));
   if (!wheelFrame) wheelFrame = requestAnimationFrame(animateWheel);
  };
  const paint = () => {
   paintId = 0;
   const m = metrics.current;
   if (!m) return;
   const progress = Math.max(0, Math.min(1, (m.top - section.getBoundingClientRect().top) / m.distance));
   track.scrollTo({left:m.overflow * progress,behavior:'instant'});
   const index = Math.round(progress * (count - 1));
   if (index !== lastIndex) { lastIndex = index; changeRef.current(index); }
  };
  const reset = () => {
   stopWheel();
   metrics.current = null;
   section.removeAttribute('data-process-pinned');
   ['--process-pin-top','--process-frame-height','--process-travel'].forEach(name => section.style.removeProperty(name));
   track.scrollTo({left:0,behavior:'instant'});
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
   const contentHeight = [...frame.children].reduce((total,e)=>total + e.getBoundingClientRect().height,0) + 28;
   if (contentHeight > height || height < 380) { reset(); return; }
   const overflow = Math.max(0, track.scrollWidth - track.clientWidth);
   if (overflow < 1) { reset(); return; }
   const step = track.firstElementChild.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).gap) || 0);
   const transitions = Math.max(1, overflow / step);
   const distance = Math.max(overflow, transitions * Math.max(480, innerHeight * .7));
   section.style.setProperty('--process-frame-height', `${height}px`);
   section.style.setProperty('--process-travel', `${distance}px`);
   metrics.current = {top, distance, overflow};
   paint();
  };
  const requestLayout = () => { if (!disposed && !layoutId) layoutId = requestAnimationFrame(layout); };
  const scroll = () => {
   if (wheelFrame && Math.abs(scrollY - lastWheelY) > 4) stopWheel();
   if (metrics.current && !paintId) paintId = requestAnimationFrame(paint);
  };
  const observer = new ResizeObserver(requestLayout);
  observer.observe(track); observer.observe(frame.firstElementChild);
  const nav = document.querySelector('.site-header-spacer'); if (nav) observer.observe(nav);
  window.addEventListener('scroll',scroll,{passive:true});
  frame.addEventListener('wheel',wheel,{passive:false});
  window.addEventListener('pointerdown',stopWheel,{passive:true});
  window.addEventListener('touchstart',stopWheel,{passive:true});
  window.addEventListener('resize',requestLayout);
  reduced.addEventListener('change',requestLayout);
  document.fonts?.ready.then(requestLayout);
  layout();
  return () => {
   disposed = true; observer.disconnect(); cancelAnimationFrame(paintId); cancelAnimationFrame(layoutId); reset();
   window.removeEventListener('scroll',scroll); window.removeEventListener('resize',requestLayout);
   frame.removeEventListener('wheel',wheel); window.removeEventListener('pointerdown',stopWheel); window.removeEventListener('touchstart',stopWheel);
   reduced.removeEventListener('change',requestLayout);
  };
 }, [sectionRef, frameRef, trackRef, count]);
 return navigate;
}
