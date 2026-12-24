import { publicAsset } from '../utils/publicAsset';
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, useScroll, useTransform, useSpring, useReducedMotion, useMotionValueEvent } from 'framer-motion';

import styles from './ServicesShowcase.module.css';
import scrollPageTo from '../utils/scrollPageTo';
import { pageUrl } from '../utils/pageRoutes';
import { Contact, PhoneIncoming, PhoneForwarded, FileCheck } from 'lucide-react';

const servicePages = {affiliate:'affiliateMarketing',smm:'socialMediaMarketing','email-sms':'emailSms','list-management':'listManagement','web-dev':'webDevelopment',crm:'crmConsultation'};

// Phones get snappier, lighter transitions so the section keeps up with the finger.
const phone = typeof matchMedia === 'function' && matchMedia('(max-width:767px)').matches;

const services = [
  { id: 'affiliate', title: 'Affiliate Marketing', lead: 'Affiliate', rest: 'Marketing', icon: 'Paper_Plane.png', image: 'affiliate-marketing-megaphone.png', color: '#6ba5ff', paragraphs: [
    'Performance-driven affiliate marketing that connects businesses with the right audiences through trusted partnerships, quality traffic, and measurable growth.',
  ], features: [['WebLeads', Contact], ['Inbound Call', PhoneIncoming], ['Transfer Call', PhoneForwarded], ['CC Submit', FileCheck]] },
  { id: 'email-sms', title: 'Email & SMS Marketing', lead: 'Email', rest: '& SMS Marketing', icon: 'Mail_Open.png', image: 'Frame 1000004746.png', color: '#214ce0', paragraphs: [
    'Reach your audience with targeted email and SMS campaigns designed to drive engagement and meaningful customer interactions.',
    'We help businesses connect with their audiences through strategic email and SMS campaigns, personalized messaging, and audience-focused communication. From campaign planning to execution, we focus on delivering relevant messages that strengthen customer relationships and support business objectives.',
  ] },
  { id: 'list-management', title: 'List Management', lead: 'List', rest: 'Management', icon: 'File_Document.png', image: 'Frame 1000004753.png', color: '#9964ff', paragraphs: [
    'Keep your contact database clean, accurate, and organized with our professional list management solutions.',
    'We ensure your email lists are regularly updated, verified, and free from invalid or duplicate contacts.',
  ], details: [
    'Improve email deliverability and reduce bounce rates with properly maintained contact lists.',
    'Our data management approach helps you reach the right audience and achieve better campaign performance.',
  ] },
  { id: 'crm', title: 'CRM Consultation', lead: 'CRM', rest: 'Consultation', icon: 'Chart_Bar_Vertical_01.png', image: 'Frame 1000004755.png', color: '#00b8cc', paragraphs: [
    'Unlock the full potential of your CRM with smart strategies, seamless integrations, and expert guidance tailored to your business.',
    'We help streamline your sales processes, automate workflows, and turn scattered customer data into actionable business insights.',
  ], details: [
    'From lead generation to deal closure, we optimize every stage of your customer journey for better visibility and control.',
    'Build stronger customer relationships, improve team productivity, and drive measurable business growth with the right CRM strategy.',
  ] },
  { id: 'web-dev', title: 'Web Development', lead: 'Web', rest: 'Development', icon: 'Folder_Code.png', image: 'Frame 1000004754.png', color: '#00bf93', paragraphs: [
    'Transform your digital presence with powerful, high-performing websites designed to make a lasting impression.',
    'We build modern, responsive, and conversion-focused websites that turn visitors into potential customers.',
  ], details: [
    'From stunning designs to seamless functionality, we create digital experiences that set your business apart.',
    'Our goal is to build websites that strengthen your brand, drive engagement, and accelerate business growth.',
  ] },
  { id: 'smm', title: 'Social Media Marketing', lead: 'Social', rest: 'Media Marketing', icon: 'Users_Group.png', image: 'Group 40042 (2).png', color: '#30a5ff', paragraphs: [
    'Strategic social media campaigns that strengthen your brand, engage the right audience, and create meaningful customer connections.',
    'We help businesses build a consistent social presence with creative content, audience-focused campaigns, and targeted strategies that increase visibility and drive engagement.',
  ] },
];

function useServiceOpacity(index, phase) {
  return useTransform(phase, [index - .12, index + .12, index + .88, index + 1.12],
    index === 0 ? [1, 1, 1, 0] : index === 5 ? [0, 1, 1, 1] : [0, 1, 1, 0]);
}

function ServiceBackground({index, phase, active, reducedMotion}) {
  const opacity = useServiceOpacity(index, phase);
  return <motion.div aria-hidden="true" className={`${styles.colorLayer} ${styles[services[index].id]}`} style={{
    opacity: reducedMotion ? (active ? 1 : 0) : opacity,
  }} />;
}

export default function ServicesShowcase() {
  const trackRef = useRef(null);
  const menuRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const activeRef = useRef(0);
  const revealed = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuTransition, setMenuTransition] = useState(false);
  const menuTimer = useRef(0);
  useEffect(() => () => clearTimeout(menuTimer.current), []);
  useEffect(() => {
    if (!menuTransition) return;
    const interrupt = () => { clearTimeout(menuTimer.current); setMenuTransition(false); };
    window.addEventListener('wheel', interrupt, {passive:true});
    window.addEventListener('touchstart', interrupt, {passive:true});
    const keyboard = event => { if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key)) interrupt(); };
    window.addEventListener('keydown', keyboard);
    return () => { window.removeEventListener('wheel', interrupt); window.removeEventListener('touchstart', interrupt); window.removeEventListener('keydown', keyboard); };
  }, [menuTransition]);
  useEffect(() => {
    const menu = menuRef.current;
    // Phones stack the labels and cross-fade them, so the menu never scrolls sideways.
    if (!menu || !matchMedia('(max-width: 639px)').matches) return;
    if (menu.scrollLeft) menu.scrollLeft = 0;
  }, [activeIndex]);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });
  // Native scroll position is the single clock for menu, fill, artwork and colour.
  const phase = useTransform(scrollYProgress, [0, 1], [0, 6]);
  useMotionValueEvent(phase, 'change', value => {
    const next = Math.max(0, Math.min(services.length - 1, Math.floor(value)));
    if (next !== activeRef.current) { activeRef.current = next; setActiveIndex(next); }
  });
  useEffect(() => {
    if (reducedMotion || revealed.current || typeof window.IntersectionObserver !== 'function') return;
    const track = trackRef.current;
    let animations = [];
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || revealed.current) return;
      revealed.current = true;
      // Base styles stay visible: a failed or disabled reveal cannot hide content.
      [track.querySelector(`.${styles.heading}`), menuRef.current, track.querySelector(`.${styles.stage}`)].forEach((element,index) => {
        if (!element?.animate) return;
        animations.push(element.animate([
          {opacity:.92,transform:'translate3d(0,10px,0)'},
          {opacity:1,transform:'translate3d(0,0,0)'},
        ],{duration:420 + index * 30,easing:'cubic-bezier(.22,1,.36,1)'}));
      });
      observer.disconnect();
    },{threshold:.01,rootMargin:'0px 0px -24px 0px'});
    observer.observe(track);
    return () => { observer.disconnect(); animations.forEach(animation => animation.cancel()); };
  }, [reducedMotion]);

  // Phones: native scroll-snap so one swipe of any length lands on exactly the next service.
  // Snapping is only switched on while the card is pinned; the rest of the page scrolls freely.
  useEffect(() => {
    const section = trackRef.current, root = document.documentElement;
    if (!section || reducedMotion) return;
    let anchors = [], on = false, last = 0;
    const clear = () => {
      anchors.forEach(anchor => anchor.remove()); anchors = [];
      if (on) { root.style.scrollSnapType = ''; on = false; }
    };
    const toggle = () => {
      if (!anchors.length) return;
      const offset = -section.getBoundingClientRect().top;
      const want = offset >= -2 && offset < last - 8;
      if (want !== on) { on = want; root.style.scrollSnapType = want ? 'y mandatory' : ''; }
    };
    const build = () => {
      clear();
      if (!matchMedia('(max-width:767px)').matches) return;
      const travel = section.offsetHeight - window.innerHeight;
      if (travel <= 0) return;
      last = travel;
      // One anchor per service plus one where the card unpins, so a long flick can still leave the section.
      for (let i = 0; i <= services.length; i++) {
        const anchor = document.createElement('div');
        anchor.setAttribute('aria-hidden', 'true');
        // 0.8 of each service's range: the heading fill is complete and the next service has not started.
        anchor.style.cssText = `position:absolute;left:0;top:${i < services.length ? travel * (i + .8) / services.length : travel}px;width:1px;height:1px;pointer-events:none;scroll-snap-align:start;scroll-snap-stop:always;`;
        section.appendChild(anchor); anchors.push(anchor);
      }
      toggle();
    };
    let width = innerWidth, height = innerHeight;
    // Ignore the small height changes caused by the mobile browser bar.
    const resize = () => { if (innerWidth === width && Math.abs(innerHeight - height) < 160) return; width = innerWidth; height = innerHeight; build(); };
    build();
    window.addEventListener('scroll', toggle, {passive:true});
    window.addEventListener('resize', resize);
    return () => { window.removeEventListener('scroll', toggle); window.removeEventListener('resize', resize); clear(); };
  }, [reducedMotion]);

  const selectService = useCallback(index => {
    clearTimeout(menuTimer.current);
    setMenuTransition(true);
    menuTimer.current = setTimeout(() => setMenuTransition(false), 500);
    const track = trackRef.current;
    const top = window.scrollY + track.getBoundingClientRect().top;
    const distance = track.offsetHeight - window.innerHeight;
    const destination = top + distance * ((index + 0.8) / 6);
    // Menu clicks ease to the chosen service. Wheel and touch are never intercepted.
    scrollPageTo(destination);
  }, [reducedMotion]);

  return (
    <section id="services" ref={trackRef} className={styles.section} aria-labelledby="services-heading">
      <div className={styles.frame}>
        <div className={styles.heading}>
          <span className={styles.eyebrow}>Our Services</span>
          <h2 id="services-heading">What We Can Do For You?</h2>
          <p>One Partner. Multiple Solutions. Built Around Your Goals.</p>
        </div>
        <div className={`${styles.card} ${menuTransition ? styles.menuTransition : ''}`}>
          {services.map((item,index) => <ServiceBackground key={item.id} index={index} phase={phase} active={activeIndex === index} reducedMotion={reducedMotion} />)}
          <nav ref={menuRef} className={styles.menu} aria-label="Our services">
            {services.map((item, index) => (
              <ServiceMenuItem key={item.id} item={item} index={index} phase={phase} active={activeIndex === index} onSelect={selectService} reducedMotion={reducedMotion} />
            ))}
          </nav>
          <div className={styles.stage}>
            {services.map((service, index) => <ServicePanel key={service.id} service={service} index={index} phase={phase} active={activeIndex === index} reducedMotion={reducedMotion} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

function ServiceMenuItem({ item, index, phase, active, onSelect, reducedMotion }) {
  return (
    <button type="button" className={styles.menuItem} aria-current={active ? 'true' : undefined} aria-controls={`service-${item.id}`} onClick={() => onSelect(index)}>
      <motion.span className={styles.menuHighlight} animate={{opacity:active ? 1 : 0}} transition={{duration:reducedMotion ? 0 : .25}} aria-hidden="true" />
      <span className={styles.icon}><img src={publicAsset(`/image/Home/section2/${item.icon}`)} alt="" /></span>
      <span>{item.title}</span>
    </button>
  );
}

function ServiceHeading({ service, index, phase, reducedMotion }) {
  const reveal = useTransform(phase, [index + 0.14, index + 0.76], [0, 1]);
  const smoothReveal = useSpring(reveal, phone ? {stiffness:420, damping:42, mass:.8} : {stiffness:65, damping:22, mass:1});

  const words = service.title.split(' ');
  return (
    <h3 id={`heading-${service.id}`} aria-label={service.title} style={{ '--heading-ink': '#ffffff', '--heading-muted': '#ffffff33' }}>
      {words.map((word, wordIndex) => (
        <React.Fragment key={wordIndex}>
          <HighlightWord word={word} index={wordIndex} count={words.length} progress={smoothReveal} reducedMotion={reducedMotion} />
          {wordIndex < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </h3>
  );
}
function HighlightWord({ word, index, count, progress, reducedMotion }) {
  const fill = useTransform(progress, [index / count, (index + 1) / count], ['0% 100%', '100% 100%']);
  return <motion.span aria-hidden="true" className={styles.highlightWord} style={{ backgroundSize: reducedMotion ? '100% 100%' : fill }}>{word}</motion.span>;
}

function ServicePanel({ service, index, phase, active, reducedMotion }) {
  const panelRef = useRef(null);
  useEffect(() => { if (active && panelRef.current) panelRef.current.scrollTop = 0; }, [active]);
  // Menu highlight, artwork and background share the same transition window.
  const range = [index - 0.12, index + 0.12, index + 0.88, index + 1.12];
  const contentY = useTransform(phase, range, [index === 0 ? 0 : 12, 0, 0, index === 5 ? 0 : -12]);
  const imageY = useTransform(phase, range, [index === 0 ? 0 : 18, 0, 0, index === 5 ? 0 : -18]);
  const imageScale = useTransform(phase, range, [index === 0 ? 1 : 0.985, 1, 1, index === 5 ? 1 : 1.015]);
  return (
    <motion.article ref={panelRef} id={`service-${service.id}`} className={styles.servicePanel} aria-labelledby={`heading-${service.id}`} aria-hidden={!active} inert={!active ? '' : undefined} tabIndex={active ? 0 : -1}
      initial={false} animate={{opacity:active ? 1 : 0}} transition={{duration:reducedMotion ? 0 : phone ? .14 : .22,delay:active && !reducedMotion && !phone ? .16 : 0}}
      style={{ color:'#ffffff', pointerEvents: active ? 'auto' : 'none' }}>
      <motion.div className={styles.content} style={reducedMotion ? undefined : { y: contentY }}>
        <ServiceHeading service={service} index={index} phase={phase} reducedMotion={reducedMotion} />
        {service.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        {service.features && <ul className={styles.featureStrip} aria-label="Affiliate marketing solutions">
          {service.features.map(([label, Icon]) => <li key={label}><span><Icon size={14} aria-hidden="true" /></span>{label}</li>)}
        </ul>}
        <a data-cta="dark" className={styles.learnMore} href={pageUrl(servicePages[service.id])} aria-label={`Learn more about ${service.title}`} tabIndex={active ? 0 : -1}>Learn More <span aria-hidden="true">→</span></a>
        {service.details?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      </motion.div>
      <motion.img decoding="async" className={styles.artwork} style={reducedMotion ? undefined : { y: imageY, scale: imageScale }} src={publicAsset(`/image/Home/section2/${service.image}`)} alt="" />
    </motion.article>
  );
}


