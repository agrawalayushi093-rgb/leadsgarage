import React, { Children, cloneElement, forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import styles from './AutoLoopRail.module.css';

const AutoLoopRail = forwardRef(function AutoLoopRail({ children, className = '', variant, ...props }, forwardedRef) {
 const viewport = useRef(null);
 const items = Children.toArray(children);
 const [repeats, setRepeats] = useState(1);
 useImperativeHandle(forwardedRef, () => viewport.current);
 useEffect(() => {
  const element=viewport.current, mobile=matchMedia('(max-width:767px)');
  let visible=false;
  const update=()=>{ if(mobile.matches) element.setAttribute('data-loop-visible',String(visible && !document.hidden)); else element.removeAttribute('data-loop-visible'); };
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();},{threshold:.2});
  observer.observe(element); update(); mobile.addEventListener('change',update); document.addEventListener('visibilitychange',update);
  return()=>{observer.disconnect();mobile.removeEventListener('change',update);document.removeEventListener('visibilitychange',update);element.removeAttribute('data-loop-visible');};
 },[]);
 useEffect(() => {
  const element = viewport.current;
  let lastWidth = -1;
  const measure = () => {
   const width = element.clientWidth;
   if (width === lastWidth) return;
   lastWidth = width;
   const count = innerWidth <= 767 ? 1.2 : innerWidth <= 1100 ? 3 : 4;
   const visible = variant === 'partnership' ? count : Math.min(items.length || 1, count);
   const cardWidth = (width - 8 - 22 * (visible - 1)) / visible;
   const copies = Math.max(1, Math.ceil((width + 14) / (Math.max(1, items.length) * (cardWidth + 22))));
   setRepeats(copies);
   element.style.setProperty('--loop-card-width', `${cardWidth}px`);
   element.style.setProperty('--loop-duration', `${items.length * copies * (cardWidth + 22) / 36}s`);
  };
  const observer = new ResizeObserver(measure);
  observer.observe(element);
  measure();
  return () => observer.disconnect();
 }, [items.length, variant]);
 const sequence = Array.from({length:repeats}, (_, cycle) => items.map((item, index) => cloneElement(item, {key:`${cycle}-${index}`, ...(cycle ? {'aria-hidden':true, inert:''} : {})})));
 return <div {...props} ref={viewport} className={`${styles.viewport} ${variant === 'partnership' ? styles.partnership : ''} ${className}`} data-auto-loop>
  <div className={styles.track}>
   <div className={styles.group}>{sequence}</div>
   <div className={`${styles.group} ${styles.duplicate}`} aria-hidden="true" inert="">{sequence}</div>
  </div>
 </div>;
});

export default AutoLoopRail;
