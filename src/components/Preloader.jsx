import React, { useLayoutEffect, useCallback, useRef } from 'react';
import { markIntroSeen } from '../utils/introSession';
import animateIntro from '../utils/animateIntro';
import logo from '../assets/intro-logo.svg?raw';
import styles from './Preloader.module.css';

export default function Preloader({ onComplete }) {
  const root = useRef(null);
  const completed = useRef(false);
  const finish = useCallback(() => {
    if (completed.current) return;
    completed.current = true;
    markIntroSeen();
    onComplete();
  }, [onComplete]);

  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return; }
    const bodyOverflow = document.body.style.overflow;
    const rootOverflow = document.documentElement.style.overflow;
    const rootGutter = document.documentElement.style.scrollbarGutter;
    document.documentElement.style.scrollbarGutter = 'stable';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    const fallback = setTimeout(finish, 8000);
    let stop;
    // Restore the original SVG when React replays effects in development.
    root.current.querySelector('.logo').innerHTML = logo;
    try { stop = animateIntro(root.current, finish); } catch { finish(); }
    return () => {
      clearTimeout(fallback);
      stop?.();
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = rootOverflow;
      document.documentElement.style.scrollbarGutter = rootGutter;
    };
  }, [finish]);

  return <div ref={root} data-intro-overlay className={styles.overlay}
    role="dialog" aria-modal="true" aria-label="Leads Garage introduction. Click to skip."
    tabIndex={0} onClick={finish}
    onKeyDown={event => { if (['Escape','Enter',' '].includes(event.key)) { event.preventDefault(); finish(); } }}>
    {Array.from({length:6},(_,index)=><i className={styles.column} key={index} style={{left:(index*100/6)+'%'}} aria-hidden="true"/>)}
    <div className={'logo '+styles.logo} aria-hidden="true" dangerouslySetInnerHTML={{__html:logo}}/>
  </div>;
}
