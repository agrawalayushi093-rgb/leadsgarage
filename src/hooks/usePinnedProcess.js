import { useCallback, useLayoutEffect, useRef } from 'react';
import stableViewportResize from '../utils/stableViewportResize';
import wheelEventTime from '../utils/wheelEventTime';

export default function usePinnedProcess(sectionRef, frameRef, trackRef, count, onIndexChange) {
 const metrics = useRef(null);
 const changeRef = useRef(onIndexChange);
 changeRef.current = onIndexChange;
 const navigate = useCallback(direction => {
  const m = metrics.current, section = sectionRef.current;
  if (!m || !section) return false;
  m.moveStep(direction);
  return true;
 }, [sectionRef, count]);
 useLayoutEffect(() => {
  const section = sectionRef.current, frame = frameRef.current, track = trackRef.current;
  if (!section || !frame || !track) return;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let paintId = 0, layoutId = 0, disposed = false, lastIndex = -1;
  let railPosition = track.scrollLeft, paintTime = 0;
  let wheelFrame = 0, wheelTarget = 0, wheelFrom = 0, wheelStart = 0, lastWheelY = 0, requestedIndex = null;
  let lastGesture = -Infinity, gestureClaimed = false, gestureDistance = 0, touch = null;
  const stopWheel = () => { cancelAnimationFrame(wheelFrame); wheelFrame = 0; requestedIndex = null; };
  const animateWheel = time => {
   const progress = Math.max(0,Math.min(1,(time - wheelStart) / 700));
   const eased = progress < .5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
   window.scrollTo({top:wheelFrom + (wheelTarget - wheelFrom) * eased,behavior:'instant'});
   lastWheelY = scrollY;
   if (progress < 1) wheelFrame = requestAnimationFrame(animateWheel);
   else { wheelFrame = 0; requestedIndex = null; }
  };
  const moveStep = direction => {
   const m = metrics.current;
   if (!m) return;
   const index = requestedIndex ?? Math.round(railPosition / m.overflow * (count - 1));
   const next = index + direction;
   const start = scrollY + section.getBoundingClientRect().top - m.top;
   const destination = next < 0 ? start - 160 : next >= count ? start + m.distance + 160 : start + m.distance * next / (count - 1);
   cancelAnimationFrame(wheelFrame);
   requestedIndex = Math.max(0,Math.min(count - 1,next));
   wheelFrom = lastWheelY = scrollY;
   wheelTarget = Math.max(0,Math.min(document.documentElement.scrollHeight - innerHeight,destination));
   wheelStart = performance.now();
   wheelFrame = requestAnimationFrame(animateWheel);
  };
  const wheel = event => {
   if (event.ctrlKey || event.metaKey || event.defaultPrevented) return;
   if (!metrics.current) {
    const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    const delta = (horizontal ? event.deltaX : event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? track.clientWidth : 1);
    const max = track.scrollWidth - track.clientWidth;
    if (!delta || max <= 1 || (delta < 0 && track.scrollLeft <= 1) || (delta > 0 && track.scrollLeft >= max - 1)) return;
    event.preventDefault(); event.stopPropagation();
    track.scrollTo({left:Math.max(0,Math.min(max,track.scrollLeft + delta)),behavior:reduced.matches ? 'instant' : 'smooth'});
    return;
   }
   const m = metrics.current, rect = section.getBoundingClientRect();
   if (!m || rect.top > m.top + 2 || rect.bottom < innerHeight - 24) return;
   event.preventDefault(); event.stopPropagation();
   const now = wheelEventTime(event);
   if (now - lastGesture > 220) { gestureClaimed = false; gestureDistance = 0; }
   lastGesture = now;
   if (gestureClaimed || wheelFrame) return;
   const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
   gestureDistance += delta * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
   if (Math.abs(gestureDistance) < 4) return;
   gestureClaimed = true;
   moveStep(Math.sign(gestureDistance));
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
   stopWheel();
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
   const distance = Math.max(overflow, transitions * Math.max(640, innerHeight));
   section.style.setProperty('--process-frame-height', `${height}px`);
   section.style.setProperty('--process-travel', `${distance}px`);
   metrics.current = {top, distance, overflow, moveStep};
   paint();
  };
  const requestLayout = () => { if (!disposed && !layoutId) layoutId = requestAnimationFrame(layout); };
  const scroll = () => {
   if (wheelFrame && Math.abs(scrollY - lastWheelY) > 4) stopWheel();
   if (metrics.current && !paintId) paintId = requestAnimationFrame(paint);
  };
  const touchStart = event => {
   const m = metrics.current, r = section.getBoundingClientRect();
   touch = m && r.top <= m.top + 2 && r.bottom >= innerHeight - 24 && event.touches.length === 1
    ? {x:event.touches[0].clientX,y:event.touches[0].clientY,dy:0,locked:!!wheelFrame} : null;
  };
  const touchMove = event => {
   if (!touch || event.touches.length !== 1) return;
   const dx = event.touches[0].clientX - touch.x, dy = event.touches[0].clientY - touch.y;
   if (Math.abs(dy) < 10 || Math.abs(dx) >= Math.abs(dy)) return;
   if(touch.locked) { if(event.cancelable) event.preventDefault(); return; }
   const index = Math.round(railPosition / metrics.current.overflow * (count - 1));
   if ((index === 0 && dy > 0) || (index === count - 1 && dy < 0)) return;
   if(event.cancelable) event.preventDefault(); touch.dy = dy;
  };
  const touchEnd = () => { const gesture = touch; touch = null; if (gesture && !gesture.locked && Math.abs(gesture.dy) >= 32) moveStep(gesture.dy < 0 ? 1 : -1); };
  const touchCancel = () => { touch = null; };
  const observer = new ResizeObserver(requestLayout);
  observer.observe(track); observer.observe(frame.firstElementChild);
  const nav = document.querySelector('.site-header-spacer'); if (nav) observer.observe(nav);
  window.addEventListener('scroll',scroll,{passive:true});
  frame.addEventListener('wheel',wheel,{passive:false});
  frame.addEventListener('touchstart',touchStart,{passive:true}); frame.addEventListener('touchmove',touchMove,{passive:false});
  frame.addEventListener('touchend',touchEnd,{passive:true}); frame.addEventListener('touchcancel',touchCancel,{passive:true});
  const interrupt = event => { if(!frame.contains(event.target)) stopWheel(); };
  window.addEventListener('pointerdown',interrupt,{passive:true});
  window.addEventListener('touchstart',interrupt,{passive:true});
  const resize = stableViewportResize(requestLayout);
  window.addEventListener('resize',resize);
  reduced.addEventListener('change',requestLayout);
  document.fonts?.ready.then(requestLayout);
  layout();
  return () => {
   disposed = true; observer.disconnect(); cancelAnimationFrame(paintId); cancelAnimationFrame(layoutId); reset();
   window.removeEventListener('scroll',scroll); window.removeEventListener('resize',resize);
   frame.removeEventListener('wheel',wheel); window.removeEventListener('pointerdown',interrupt); window.removeEventListener('touchstart',interrupt);
   frame.removeEventListener('touchstart',touchStart); frame.removeEventListener('touchmove',touchMove); frame.removeEventListener('touchend',touchEnd); frame.removeEventListener('touchcancel',touchCancel);
   reduced.removeEventListener('change',requestLayout);
  };
 }, [sectionRef, frameRef, trackRef, count]);
 return navigate;
}
