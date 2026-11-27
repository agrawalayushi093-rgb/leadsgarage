import { useCallback, useEffect, useRef } from 'react';

// A horizontal rail owns vertical wheel input only while it can move.
// Keep a floating-point position: rounded DOM scrollLeft values can otherwise
// leave an easing loop running forever and undo later arrow navigation.
export default function useHorizontalWheel(ref, { enabled = true, speed = 1, captureHorizontal = false } = {}) {
 const stopRef = useRef(() => {});
 const cancel = useCallback(() => stopRef.current(), []);

 useEffect(() => {
  const track = ref.current;
  if (!enabled || !track) return;
  const mobile = matchMedia('(max-width:767px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let frame = 0, position = track.scrollLeft, target = position, lastWritten = position, previousTime = 0;
  const stop = () => {
   cancelAnimationFrame(frame);
   frame = 0;
   previousTime = 0;
   target = position = lastWritten = track.scrollLeft;
  };
  stopRef.current = stop;
  const maximum = () => Math.max(0, track.scrollWidth - track.clientWidth);
  const write = () => {
   track.scrollTo({left:position, behavior:'instant'});
   lastWritten = track.scrollLeft;
  };
  const animate = time => {
   const elapsed = Math.min(40, previousTime ? time - previousTime : 16.67);
   previousTime = time;
   target = Math.max(0, Math.min(maximum(), target));
   const difference = target - position;
   position = Math.abs(difference) < .5 ? target : position + difference * (1 - Math.exp(-elapsed / 95));
   write();
   if (position !== target) frame = requestAnimationFrame(animate);
   else { frame = 0; previousTime = 0; }
  };
  const wheel = event => {
   if (event.defaultPrevented || event.ctrlKey || event.metaKey || mobile.matches) return;
   // Horizontal trackpad gestures remain browser-owned.
   const horizontal = Math.abs(event.deltaX) >= Math.abs(event.deltaY);
   if (horizontal && !captureHorizontal) { stop(); return; }
   const delta = (horizontal ? event.deltaX : event.deltaY) * speed * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? track.clientWidth : 1);
   const limit = maximum();
   if (!delta || limit <= 1) return;
   if (!frame) target = position = lastWritten = track.scrollLeft;
   if ((delta < 0 && target <= 1) || (delta > 0 && target >= limit - 1)) return;
   event.preventDefault();
   event.stopPropagation();
   if (Math.sign(target - position) !== Math.sign(delta)) target = position;
   target = Math.max(0, Math.min(limit, target + delta));
   if (reduced.matches) { position = target; write(); stop(); }
   else if (!frame) frame = requestAnimationFrame(animate);
  };
  const scroll = () => { if (frame && Math.abs(track.scrollLeft - lastWritten) > 2) stop(); };
  const keyboard = event => { if (['ArrowLeft','ArrowRight','Home','End','PageUp','PageDown','Escape'].includes(event.key)) stop(); };
  track.addEventListener('wheel', wheel, {passive:false});
  track.addEventListener('scroll', scroll, {passive:true});
  document.addEventListener('pointerdown', stop, {passive:true});
  track.addEventListener('touchstart', stop, {passive:true});
  track.addEventListener('keydown', keyboard);
  window.addEventListener('resize', stop);
  reduced.addEventListener('change', stop);
  return () => {
   stop(); stopRef.current = () => {};
   track.removeEventListener('wheel', wheel); track.removeEventListener('scroll', scroll);
   document.removeEventListener('pointerdown', stop); track.removeEventListener('touchstart', stop);
   track.removeEventListener('keydown', keyboard); window.removeEventListener('resize', stop);
   reduced.removeEventListener('change', stop);
  };
 }, [ref, enabled, speed, captureHorizontal]);
 return cancel;
}
