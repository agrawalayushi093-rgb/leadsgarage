import { useEffect, useRef } from 'react';
import wheelEventTime from '../utils/wheelEventTime';
import newWheelGesture from '../utils/newWheelGesture';

// One deliberate mobile gesture advances one pinned card; edges release the page.
export default function useMobileStepScroll(sectionRef, activeRef, count, select, topVariable, desktopWheel = false, gestureLockRef = null, onRelease = null) {
 const selectRef = useRef(select);
 selectRef.current = select;
 const releaseRef=useRef(onRelease);
 releaseRef.current=onRelease;
 useEffect(() => {
  const element = sectionRef.current;
  if (!element) return;
  const enabled = () => (matchMedia('(max-width:767px)').matches || matchMedia('(any-pointer:coarse)').matches)
   && !matchMedia('(prefers-reduced-motion:reduce)').matches && !!stickyFrame();
  const stickyFrame = () => {
   const first = element.firstElementChild;
   return [first, first?.firstElementChild].find(node => node && getComputedStyle(node).position === 'sticky');
  };
  const pinTop = () => {
   const frame=stickyFrame();
   return parseFloat(frame ? getComputedStyle(frame).top : getComputedStyle(element).getPropertyValue(topVariable)) || 90;
  };
  const frameBottom = top => {
   const frame=stickyFrame();
   return frame ? top + frame.offsetHeight : innerHeight;
  };
  const pinned = () => {
   const r = element.getBoundingClientRect();
   const top = pinTop();
   return r.top <= top + 2 && r.bottom >= frameBottom(top) - 2;
  };
  const canMove = direction => direction < 0 ? activeRef.current > 0 : activeRef.current < count - 1;
  let touch = null, lastWheel = -Infinity, claimed = false, distance = 0;
  const start = event => {
   if (event.defaultPrevented || event.target.closest?.('input,textarea,select,[role="dialog"]')) { touch=null; return; }
   const rect=element.getBoundingClientRect();
   touch = enabled() && rect.top<innerHeight-60 && rect.bottom>80 && event.touches.length === 1
    ? {x:event.touches[0].clientX,y:event.touches[0].clientY,index:activeRef.current,captured:false,dy:0,startedPinned:pinned(),entering:false,locked:(gestureLockRef?.current || 0)>performance.now()} : null;
  };
  const move = event => {
   if (!touch) return;
   if(event.touches.length !== 1) { touch=null; return; }
   if(event.defaultPrevented) { touch=null; return; }
   const dx = event.touches[0].clientX - touch.x, dy = event.touches[0].clientY - touch.y;
   if (Math.abs(dy) < 10 || Math.abs(dx) >= Math.abs(dy)) return;
   if(touch.released) { if(event.cancelable) event.preventDefault(); return; }
   if(touch.locked) { if(event.cancelable) event.preventDefault(); return; }
   if(!touch.startedPinned) {
    const rect=element.getBoundingClientRect();
    const top=pinTop();
    // Only capture entry from below the header. At the end of a short pinned
    // frame, the section is already above it: let that gesture leave the section.
    if(dy>=0 || rect.top<=top+2 || rect.top>innerHeight*.75) return;
    touch.entering=true; touch.captured=true; touch.dy=dy;
    if(event.cancelable) event.preventDefault();
    return;
   }
   if (!canMove(dy < 0 ? 1 : -1)) {
    touch.captured=false; touch.dy=0;
    touch.released=releaseRef.current?.(dy<0 ? 1 : -1,'touch')===true;
    if(touch.released && event.cancelable) event.preventDefault();
    return;
   }
   touch.captured = true;
   touch.dy = dy;
   if(event.cancelable) event.preventDefault();
  };
  const end = () => {
   const gesture = touch; touch = null;
   if (gesture?.captured && !gesture.locked && Math.abs(gesture.dy) >= 32) selectRef.current(gesture.entering ? 0 : gesture.index + (gesture.dy < 0 ? 1 : -1), true);
  };
  const cancel = () => { touch = null; };
  const wheel = event => {
   if(event.defaultPrevented || event.target.closest?.('input,textarea,select,[role="dialog"]')) return;
   const wheelEnabled = (desktopWheel || matchMedia('(max-width:767px)').matches) && !matchMedia('(prefers-reduced-motion:reduce)').matches;
   if (!wheelEnabled || event.ctrlKey || event.metaKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
   if (!event.deltaY) return;
   const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
   const rect = element.getBoundingClientRect();
   const top = pinTop();
   const enteringDown = delta > 0 && rect.top > top + 2 && rect.top - delta <= top + 2;
   const bottom=frameBottom(top);
   const enteringUp = delta < 0 && rect.bottom < bottom - 2 && rect.bottom - delta >= bottom - 2;
   if (!pinned() && !enteringDown && !enteringUp) return;
   const now = wheelEventTime(event);
   if((gestureLockRef?.current || 0)>performance.now()) {
    lastWheel=now; claimed=true;
    event.preventDefault(); event.stopPropagation(); return;
   }
   // Keep momentum in the accepted gesture until both silence and the transition finish.
   if (newWheelGesture(event,now,lastWheel)) { claimed = false; distance = 0; }
   lastWheel = now;
   if (claimed) { event.preventDefault(); event.stopPropagation(); return; }
   if (enteringDown || enteringUp) {
    event.preventDefault(); event.stopPropagation(); claimed = true;
    selectRef.current(enteringDown ? 0 : count - 1, true);
    return;
   }
   const direction = Math.sign(event.deltaY);
   if (!canMove(direction)) {
    if(releaseRef.current?.(direction,'wheel')===true) { claimed=true; event.preventDefault(); event.stopPropagation(); }
    return;
   }
   event.preventDefault(); event.stopPropagation();
   distance += delta;
   if (Math.abs(distance) < 8) return;
   claimed = true;
   selectRef.current(activeRef.current + Math.sign(distance), true);
  };
  element.addEventListener('touchstart', start, {passive:true});
  element.addEventListener('touchmove', move, {passive:false});
  element.addEventListener('touchend', end, {passive:true});
  element.addEventListener('touchcancel', cancel, {passive:true});
  element.addEventListener('wheel', wheel, {passive:false});
  return () => {
   element.removeEventListener('touchstart', start); element.removeEventListener('touchmove', move);
   element.removeEventListener('touchend', end); element.removeEventListener('touchcancel', cancel);
   element.removeEventListener('wheel', wheel);
  };
 }, [sectionRef, activeRef, count, topVariable, desktopWheel, gestureLockRef]);
}
