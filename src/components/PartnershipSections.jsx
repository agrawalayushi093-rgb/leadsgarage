import React, { useCallback, useEffect, useRef, useState } from 'react';
import '../components/CloudSections.css';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import Footer from './Footer';
import useHorizontalWheel from '../hooks/useHorizontalWheel';
import AutoLoopRail from './AutoLoopRail';
import { publicAsset } from '../utils/publicAsset';
import styles from './PartnershipPage.module.css';
import wheelEventTime from '../utils/wheelEventTime';

const floatingIcons = ['Group 40197.png', 'Group 40195.png', 'Group 40198.png', 'Group 40196.png'];

export function FloatingIcons({ className = '', assetFolder = 'Home' }) {
  return <div data-cloud-icons className={`${styles.floatingIcons} ${className}`} aria-hidden="true">
    {floatingIcons.map(file => <img key={file} src={publicAsset(`/image/${assetFolder}/${file}`)} alt="" width="150" height="150" />)}
  </div>;
}

export function RequirementsSection({ title, items, iconColor, iconAssets, className = '' }) {
  return <section className={`${styles.requirements} ${className}`} aria-labelledby="requirements-title">
    <div className={styles.container}>
      <h2 id="requirements-title">{title}</h2>
      <div className={styles.requirementGrid}>{items.map(([Icon, heading, description, color], index) => <article data-polish-card key={heading} className={styles.requirementCard}>
        {iconAssets?.[index] ? <img className={styles.requirementIcon} src={publicAsset(iconAssets[index])} alt="" width="80" height="80" /> : <span className={styles.requirementIcon} style={{ background: color, color: iconColor }}><Icon size={32} strokeWidth={1.6} aria-hidden="true" /></span>}
        <h3>{heading}</h3><p>{description}</p>
      </article>)}</div>
    </div>
  </section>;
}

export function BenefitsCloud({ title, emphasis, subtitle, items, iconAssets, icons, assetFolder, compact = false, className = '' }) {
  return <section className={`${styles.container} ${styles.benefitCloud} ${className}`} aria-labelledby="benefits-title">
    <div data-cloud-stage className={compact ? styles.benefitCanvas : styles.cloudLayout}>
    <FloatingIcons assetFolder={assetFolder} />
    <div data-cloud-copy className={styles.cloudCopy}><h2 id="benefits-title">{title}<br /><strong>{emphasis}</strong></h2>{subtitle && <p>{subtitle}</p>}</div>
    <ul data-cloud-tags>{items.map((benefit, index) => <li key={benefit} className={styles[`pill${index}`]}><span className={iconAssets?.[index] ? styles.assetPill : undefined}>{iconAssets?.[index] ? <img src={publicAsset(iconAssets[index])} alt="" width="49" height="49" /> : React.createElement(icons?.[index] || Check, {size:19})}</span>{benefit}</li>)}</ul>
    </div>
  </section>;
}

export function HowItWorks({ steps, artworkAssets, curveAssets, title = 'How It Works', label = 'Campaign process steps', showConnectors = true, scrollOnWheel = false, wheelSpeed = .7, wheelHorizontal = false, wheelOneStep = false, className = '' }) {
  const track = useRef(null);
  const [activeStep, setActiveStep] = useState(0);
  const active = useRef(0);
  const swipe = useRef(null);
  const programmaticUntil = useRef(0);
  const cancelWheel = useHorizontalWheel(track, {enabled:scrollOnWheel && !wheelOneStep, speed:wheelSpeed, captureHorizontal:wheelHorizontal});
  useEffect(() => {
    if (!scrollOnWheel || !track.current) return;
    const element = track.current;
    element.scrollLeft = 0;
    const section = element.closest('section');
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { section.setAttribute('data-process-visible', ''); observer.disconnect(); }
    }, { threshold: .15 });
    observer.observe(section);
    return () => observer.disconnect();
  }, [scrollOnWheel]);
  const goToStep = useCallback(index => {
    cancelWheel();
    const next = Math.max(0, Math.min(steps.length - 1, index));
    if (matchMedia('(max-width:767px)').matches) {
      active.current = next;
      setActiveStep(next);
      return;
    }
    const element = track.current;
    if (!element) return;
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
    const cardWidth = element.firstElementChild?.getBoundingClientRect().width || element.clientWidth;
    const visible = Math.max(1, Math.floor((element.clientWidth + gap) / (cardWidth + gap)));
    const firstVisible = Math.min(next, Math.max(0, steps.length - visible));
    const card = element.children[firstVisible];
    if (!card) return;
    const left = card.offsetLeft - element.children[0].offsetLeft;
    if (Math.abs(element.scrollLeft - left) > 1) {
      programmaticUntil.current = performance.now() + 650;
      element.scrollTo({ left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
    active.current = next;
    setActiveStep(next);
  }, [steps.length, cancelWheel]);
  useEffect(()=>{
    const element=track.current;
    let gesture=null;
    const start=event=>{gesture=matchMedia('(max-width:767px)').matches && event.touches.length===1 ? {x:event.touches[0].clientX,y:event.touches[0].clientY,index:active.current,delta:0} : null;};
    const move=event=>{
      if(!gesture || event.touches.length!==1)return;
      const dx=event.touches[0].clientX-gesture.x,dy=event.touches[0].clientY-gesture.y;
      const horizontal=Math.abs(dx)>Math.abs(dy),delta=horizontal ? dx : dy;
      if(Math.abs(delta)<10)return;
      const rect=element.getBoundingClientRect(),nav=document.querySelector('.site-header-spacer')?.getBoundingClientRect().height || 80;
      // Vertical swipes belong to the card only when it fits fully on screen.
      if(!horizontal && (rect.top<nav || rect.bottom>innerHeight-55))return;
      const next=gesture.index+(delta<0?1:-1);
      if(next<0 || next>=steps.length)return;
      if(event.cancelable)event.preventDefault();
      gesture.delta=delta;
    };
    const end=()=>{const saved=gesture;gesture=null;if(saved && Math.abs(saved.delta)>=35)goToStep(saved.index+(saved.delta<0?1:-1));};
    const cancel=()=>{gesture=null;};
    element.addEventListener('touchstart',start,{passive:true});element.addEventListener('touchmove',move,{passive:false});element.addEventListener('touchend',end,{passive:true});element.addEventListener('touchcancel',cancel,{passive:true});
    return()=>{element.removeEventListener('touchstart',start);element.removeEventListener('touchmove',move);element.removeEventListener('touchend',end);element.removeEventListener('touchcancel',cancel);};
  },[steps.length,goToStep]);
  useEffect(() => {
    const element = track.current;
    if (!wheelOneStep || !element) return;
    let lastEvent = -Infinity, claimed = false, distance = 0;
    const wheel = event => {
      if (event.ctrlKey || event.metaKey || matchMedia('(max-width:767px)').matches) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (!delta) return;
      const now = wheelEventTime(event);
      // A short quiet interval separates intentional wheel notches/swipes.
      // Continuous momentum remains one gesture, without a long cooldown.
      const fresh = now - lastEvent > 120;
      lastEvent = now;
      if (fresh) { claimed = false; distance = 0; }
      // Consume the remainder of an accepted gesture, including trackpad inertia.
      if (claimed) { event.preventDefault(); event.stopPropagation(); return; }
      const direction = Math.sign(delta);
      if ((direction < 0 && active.current === 0) || (direction > 0 && active.current === steps.length - 1)) return;
      event.preventDefault();
      event.stopPropagation();
      distance += delta * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientWidth : 1);
      if (Math.abs(distance) < 8) return;
      claimed = true;
      goToStep(active.current + Math.sign(distance));
    };
    element.addEventListener('wheel', wheel, {passive:false});
    return () => element.removeEventListener('wheel', wheel);
  }, [wheelOneStep, steps.length, goToStep]);
  // Allow natural vertical page scrolling; horizontal carousel navigation is handled via
  // native touch/trackpad swipe, arrow buttons, and keyboard controls.
  const syncStep = () => {
    if (matchMedia('(max-width:767px)').matches) return;
    if (performance.now() < programmaticUntil.current) return;
    const container = track.current;
    const maxScroll = container.scrollWidth - container.clientWidth;
    const progress = maxScroll > 0 ? container.scrollLeft / maxScroll : 0;
    const nearest = Math.round(progress * (steps.length - 1));
    active.current = nearest;
    setActiveStep(nearest);
  };
  return <section className={`${styles.container} ${styles.howItWorks} ${className}`} aria-labelledby="steps-title" data-process-reveal={scrollOnWheel ? '' : undefined}>
    <div className={styles.sectionHeader}><h2 id="steps-title">{title}</h2></div>
    <div ref={track} className={`${styles.stepsTrack} ${styles.hiddenScrollbars}`} onScroll={syncStep} role="region" aria-label={label} tabIndex={0}
    onKeyDown={event => {
      const next = event.key === 'ArrowRight' ? active.current + 1 : event.key === 'ArrowLeft' ? active.current - 1 : event.key === 'Home' ? 0 : event.key === 'End' ? steps.length - 1 : undefined;
      if (next !== undefined) { event.preventDefault(); goToStep(next); }
    }}>
      {steps.map(([Icon, title, description], index) => <article data-mobile-selected={activeStep === index} className={`${styles.stepCard} ${activeStep === index ? styles.activeStep : ''} ${curveAssets?.[index] ? styles.customCurve : ''}`} key={title} style={{ '--step-layer': steps.length - index }} aria-current={activeStep === index ? 'step' : undefined}>
        <span className={styles.stepNumber}>{String(index + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{description}</p>
        {curveAssets?.[index] && <img className={styles.stepCurve} src={publicAsset(curveAssets[index])} alt="" width="354" height="171" />}
        <div className={`${styles.stepArtwork} ${artworkAssets?.[index] ? styles.assetArtwork : ''}`} aria-hidden="true">{artworkAssets?.[index] ? <><img src={publicAsset(artworkAssets[index])} alt="" width="170" height="170" /><Icon className={styles.activeGlyph} size={58} strokeWidth={1.6} /></> : <Icon size={58} strokeWidth={1.6} />}</div>
        {showConnectors && index < steps.length - 1 && <button className={styles.stepArrow} type="button" aria-label={`Go to step ${index + 2}`} onClick={() => goToStep(index + 1)}><ArrowRight size={24} /></button>}
      </article>)}
    </div>
    <nav className={styles.mobileProcessControls} aria-label={`${title} navigation`}>
      <button type="button" aria-label="Previous process step" disabled={activeStep === 0} onClick={() => goToStep(active.current - 1)}><ArrowLeft size={20}/></button>
      <span aria-live="polite">{String(activeStep + 1).padStart(2,'0')} / {String(steps.length).padStart(2,'0')}</span>
      <button type="button" aria-label="Next process step" disabled={activeStep === steps.length - 1} onClick={() => goToStep(active.current + 1)}><ArrowRight size={20}/></button>
    </nav>
  </section>;
}

export function IndustriesSection({ title, items, folder, imageAssets, className = '', hideIcons = false, autoLoop = false }) {
  const Rail = autoLoop ? AutoLoopRail : 'div';
  return <section className={`${styles.container} ${styles.industries} ${className}`} aria-labelledby="industries-title">
    <h2 id="industries-title">{title}</h2>
    <Rail {...(autoLoop ? {variant:'partnership'} : {})} className={autoLoop ? styles.autoIndustryRail : styles.industryGrid} tabIndex={autoLoop ? 0 : undefined} role={autoLoop ? 'region' : undefined} aria-label={autoLoop ? title : undefined}>{items.map(([Icon, heading, description, asset]) => <article className={styles.industryCard} key={heading}>
      <img src={publicAsset(imageAssets?.[asset] || `/image/${folder}/${asset}.webp`)} width="540" height="237" alt={`${heading} industry`} loading={autoLoop ? 'eager' : 'lazy'} />
      <div><h3>{!hideIcons && <Icon size={27} strokeWidth={1.7} aria-hidden="true" />}{heading}</h3><p>{description}</p></div>
    </article>)}</Rail>
  </section>;
}

export function SiteFooter({ page, assetFolder, oneScreen = false, title, description, buttonText = "Let's Work Together" }) {
  const isAdvertiser = page === 'advertisers';
  return <div className={`${styles.footerShell} ${oneScreen ? styles.compactClosing : ''}`} data-inner-section-group={oneScreen ? '' : undefined}>
    <section className={styles.closingCta} aria-labelledby="partnership-cta-title">
      <FloatingIcons assetFolder={assetFolder} />
      <h2 id="partnership-cta-title">{title ?? (isAdvertiser ? <>Ready to Scale Your<br />Customer Acquisition?</> : <>Ready to Start Buying<br />Quality Leads?</>)}</h2>
      <p>{description ?? (isAdvertiser ? <>Tell us about your business and campaign goals, and our team will work with you to<br className={styles.desktopBreak} /> build a performance marketing campaign that delivers real results.</> : <>Tell us what you're looking for, and our team will work with you to<br className={styles.desktopBreak} /> build a lead-generation campaign around your requirements.</>)}</p>
      <a data-cta="dark" className={styles.darkButton} href="#contact">{buttonText} <ArrowRight size={22} /></a>
    </section>
    <Footer page={page} />
  </div>;
}
