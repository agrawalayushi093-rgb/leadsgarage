import TypingHighlight from '../components/TypingHighlight';
import usePageScroll from '../hooks/usePageScroll';
import usePinnedStrengths from '../hooks/usePinnedStrengths';
import usePinnedCapabilities from '../hooks/usePinnedCapabilities';
import usePinnedProcess from '../hooks/usePinnedProcess';
import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Calculator, Smartphone, Workflow, Database } from 'lucide-react';
import { SiteFooter } from '../components/PartnershipSections';
import { publicAsset } from '../utils/publicAsset';
import shared from '../components/PartnershipPage.module.css';
import styles from './WebDevelopment.module.css';
import closingStyles from './EmailSms.module.css';

const capabilities = [
  [Calculator, 'Web Applications', '#00ba91'],
  [Smartphone, 'Mobile Applications', '#3b6df7'],
  [Workflow, 'Workflow Automation', '#3b6df7'],
  [Database, 'CRM & ERP Systems', '#0bb9dc'],
  ['Icon Container.png', 'Admin Dashboards'],
  ['Icon Container (1).png', 'SaaS Products'],
  ['Icon Container (2).png', 'API Development'],
  ['Icon Container (3).png', 'E-Commerce Platforms'],
];
const processSteps = [
  ['01', 'Discover', 'We understand your business, goals, and challenges.', 'Group 40316.png'],
  ['02', 'Plan', 'We define the strategy, features, and roadmap for success.', 'Group 40317.png'],
  ['03', 'Design', 'We create intuitive UI/UX designs focused on user experience.', 'Group 40318.png'],
  ['04', 'Develop', 'We build clean, scalable, and secure solutions using modern technologies.', 'Group 40319.png'],
  ['05', 'Test', 'We test thoroughly to ensure quality, security, and performance.', 'Group 40320.png'],
  ['06', 'Deploy & Support', 'We deploy your solution and provide continuous support and updates.', 'Group 40321.png'],
];
const webAsset = file => publicAsset(`/image/WebDevelopment/${file}`);
const strengths = [
  ['Engineering Business Impact', 'We develop custom solutions tailored to your workflows and business goals, delivering efficiency, simplicity, and measurable results.', 'Channel image.png', 'A team reviewing business workflows and digital solutions.'],
  ['End-to-End Digital Excellence', 'From strategy and UI/UX design to development, testing, and deployment, we manage the complete product lifecycle.', 'digital-excellence.webp', 'A team planning a digital product together.'],
  ['Innovation Built to Scale', 'Our scalable solutions adapt to your needs, support growth, and integrate evolving technologies.', 'innovation-scale.webp', 'Modern server infrastructure built to scale.'],
  ['Your Long-Term Technology Partner', 'We provide ongoing support, maintenance, and improvements to keep your solutions performing at their best.', 'technology-partner.webp', 'A technology specialist providing ongoing support.'],
];

export default function WebDevelopment() {
  usePageScroll();
  const strengthsSection = useRef(null);
  const strengthsFrame = useRef(null);
  const strengthsTrack = useRef(null);
  usePinnedStrengths(strengthsSection, strengthsFrame, strengthsTrack);
  const capabilitiesSection = useRef(null);
  const capabilitiesFrame = useRef(null);
  usePinnedCapabilities(capabilitiesSection, capabilitiesFrame);
  const processTrackRef = useRef(null);
  const processSectionRef = useRef(null);
  const processFrameRef = useRef(null);
  const [processIndex, setProcessIndex] = useState(0);
  const navigatePinnedProcess = usePinnedProcess(processSectionRef, processFrameRef, processTrackRef, processSteps.length, setProcessIndex);
  const processSwipe = useRef(null);
  const scrollProcess = direction => {
    if (navigatePinnedProcess(direction)) return;
    if (matchMedia('(max-width:767px)').matches) {
      setProcessIndex(index => Math.max(0, Math.min(processSteps.length - 1, index + direction)));
      return;
    }
    const track = processTrackRef.current;
    if (!track?.firstElementChild) return;
    const step = track.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
    track.scrollBy({ left:direction * step, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };

  useEffect(() => {
    const strengthsRoot = strengthsSection.current;
    const capabilitiesRoot = capabilitiesSection.current;
    if (!strengthsRoot || !capabilitiesRoot || !window.IntersectionObserver || !Element.prototype.animate) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const elements = [...capabilitiesRoot.querySelectorAll('[data-capability-heading],[data-capability-card]')];
    const revealed = new Set();
    const animations = new Map();
    const cancel = element => {
      animations.get(element)?.forEach(animation => animation.cancel());
      animations.delete(element);
    };
    const reveal = element => {
      cancel(element);
      const animation = element.animate([
        {opacity:0, translate:'0 28px'},
        {opacity:1, translate:'0 0'},
      ], {duration:700, easing:'cubic-bezier(.22,1,.36,1)'});
      const group = [animation];
      const image = element.matches('[data-strength-reveal]') ? element.querySelector('img') : null;
      if (image) group.push(image.animate([
        {translate:'12px 0', scale:'.98'},
        {translate:'0 0', scale:'1'},
      ], {duration:850, easing:'cubic-bezier(.22,1,.36,1)'}));
      animations.set(element, group);
      Promise.all(group.map(item => item.finished.catch(() => {}))).then(() => {
        if (animations.get(element) === group) animations.delete(element);
      });
    };
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.target.closest('[data-capability-pinned]')) { cancel(entry.target); revealed.delete(entry.target); return; }
        if (!entry.isIntersecting) {
          revealed.delete(entry.target);
          cancel(entry.target);
        } else if (entry.intersectionRatio >= .12 && !revealed.has(entry.target) && !motion.matches) {
          revealed.add(entry.target);
          reveal(entry.target);
        }
      });
    }, {threshold:[0,.12], rootMargin:'0px 0px -32px 0px'});
    const configure = () => {
      observer.disconnect();
      animations.forEach(group => group.forEach(animation => animation.cancel()));
      animations.clear(); revealed.clear();
      if (!motion.matches) elements.forEach(element => observer.observe(element));
    };
    configure();
    motion.addEventListener('change', configure);
    return () => {
      observer.disconnect();
      animations.forEach(group => group.forEach(animation => animation.cancel()));
      motion.removeEventListener('change', configure);
    };
  }, []);
  useEffect(() => {
    const previous = document.title;
    document.title = 'Web Development | Leads Garage';
    return () => { document.title = previous; };
  }, []);
  return <div className={`${shared.page} ${styles.page}`}>
    <main id="web-development-main">
      <section data-list-hero className={`${shared.hero} ${styles.hero}`} data-page-hero aria-labelledby="web-title">
        <a className={`${shared.specialist} ${styles.specialist}`} href="#contact">Connect with our Specialist <ArrowRight size={14} /></a>
        <div className={shared.heroCopy}>
          <span className={shared.eyebrow}>Web Development</span>
          <h1 id="web-title">Transforming Ideas In<br /><span><TypingHighlight>Digital Solutions</TypingHighlight></span></h1>
          <p>At Leadsgarage, we help organizations turn ideas into scalable digital products that improve efficiency, enhance customer experiences, and accelerate business growth.</p>
          <div className={styles.heroButtons}>
            <a data-cta="primary" className={styles.button} href="#contact">Start Your Project</a>
            <a data-cta="secondary" className={styles.secondaryButton} href="#contact">Get Expert Guidance</a>
          </div>
        </div>
        <div data-hero-art className={styles.heroVisual}>
          <div className={styles.floorGrid} aria-hidden="true" />
          <div className={styles.visualInner}>
          <img className={styles.developmentArt} src={webAsset('Group 40244.png')} width="979" height="736" alt="A development team building modern web and mobile experiences." fetchPriority="high" />
            <div className={`${styles.heroBadge} ${styles.scalable}`}>
              <img src={webAsset('Frame3.png')} alt="" className={styles.badgeIcon} width="21" height="21" />
              <span>Scalable & Future-Ready</span>
            </div>
            <div className={`${styles.heroBadge} ${styles.security}`}>
              <img src={webAsset('Frame (1).png')} alt="" className={styles.badgeIcon} width="21" height="21" />
              <span>Secure & Reliable</span>
            </div>
            <div className={`${styles.heroBadge} ${styles.delivery}`}>
              <img src={webAsset('Frame.png')} alt="" className={styles.badgeIcon} width="21" height="21" />
              <span>On-Time Delivery</span>
            </div>
            <div className={`${styles.heroBadge} ${styles.technology}`}>
              <img src={webAsset('Frame3.png')} alt="" className={styles.badgeIcon} width="21" height="21" />
              <span>Modern Technology Stack</span>
            </div>
            <div className={`${styles.heroBadge} ${styles.conversion}`}>
              <img src={webAsset('Frame (2).png')} alt="" className={styles.badgeIcon} width="21" height="21" />
              <span>Conversion Focused UI/UX</span>
            </div>
          </div>
        </div>
      </section>

      <div className={styles.curvedArea}>
        <section ref={strengthsSection} className={styles.strengths} aria-labelledby="strengths-title" data-native-page-scroll><div ref={strengthsFrame} className={styles.strengthFrame}>
          <header className={styles.strengthHeading}><h2 id="strengths-title">Our Core Strengths</h2>
          <p>Everything you need to fill your sales pipeline with ready-to-buy prospects.</p></header>
          <div className={styles.strengthWindow}><div ref={strengthsTrack} className={styles.strengthList} data-native-scroll role="region" aria-label="Core strengths" tabIndex={0}>{strengths.map(([title, description, image, alt], index) => <article key={title} className={`${styles.strengthCard} ${styles[`strength${index}`]}`}>
            <div><h3>{title}</h3><p>{description}</p></div>
            <img src={webAsset(image)} width="410" height="302" alt={alt} loading="lazy" />
          </article>)}</div></div></div>
        </section>

        <section ref={capabilitiesSection} data-native-scroll tabIndex={0} className={styles.capabilities} aria-labelledby="capabilities-title" data-native-page-scroll><div ref={capabilitiesFrame} className={styles.capabilitiesFrame}>
          <div className={styles.capabilityHeading} data-capability-heading><h2 id="capabilities-title">What We <br />Can Develop</h2><p>Flexible solutions tailored to<br />your goals and KPIs.</p></div>
          {capabilities.map(([icon, title, color], i) => <article data-capability-card key={title} style={{'--capability-row':Math.floor(i / 2)}} className={styles[`capability${i}`]}><span style={color ? { background: color } : undefined}>{typeof icon === 'string' ? <img src={webAsset(icon)} width="126" height="126" alt="" /> : React.createElement(icon, { size: 34, strokeWidth: 1.8, 'aria-hidden': true })}</span><h3>{title}</h3><p>High-impact strategies designed to deliver consistent results for your specific business goals.</p></article>)}</div>
        </section>
      </div>

      <section ref={processSectionRef} data-native-page-scroll className={styles.processSection} aria-labelledby="process-title">
       <div ref={processFrameRef} className={styles.processFrame}>
        <div className={styles.processHeader}>
          <h2 id="process-title">Our Development Process</h2>
        </div>
        <div
          ref={processTrackRef}
          className={styles.processTrack}
          tabIndex={0}
          aria-label="Development process steps"
          data-native-scroll
          onKeyDown={event => {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault(); scrollProcess(event.key === 'ArrowRight' ? 1 : -1);
            }
          }}
          onPointerDown={event => { if (event.pointerType === 'touch') processSwipe.current = { x:event.clientX, y:event.clientY }; }}
          onPointerCancel={() => { processSwipe.current = null; }}
          onPointerUp={event => {
            const start = processSwipe.current;
            processSwipe.current = null;
            if (!start || !matchMedia('(max-width:767px)').matches) return;
            const dx = event.clientX - start.x, dy = event.clientY - start.y;
            if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) scrollProcess(dx < 0 ? 1 : -1);
          }}
        >
          {processSteps.map(([num, title, copy, image], index) => (
            <article key={title} className={styles.processCard} data-selected={index === processIndex} aria-current={index === processIndex ? 'step' : undefined}>
              <span className={styles.processStepNumber}>{num}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
              <img
                className={styles.processStepArt}
                src={webAsset(image)}
                alt=""
                loading="lazy"
              />
            </article>
          ))}
        </div>
        <nav className={styles.processArrows} aria-label="Development process navigation">
          <button type="button" aria-label="Previous development step" disabled={processIndex === 0} onClick={() => scrollProcess(-1)}><ArrowLeft size={20} /></button>
          <span aria-live="polite">{String(processIndex + 1).padStart(2,'0')} / 06</span>
          <button type="button" aria-label="Next development step" disabled={processIndex === processSteps.length - 1} onClick={() => scrollProcess(1)}><ArrowRight size={20} /></button>
        </nav>
       </div>
      </section>
    </main>

    <div className={closingStyles.closing}>
      <SiteFooter page="webDevelopment" title={<>Unlock the Power of<br />Digital Solutions</>} description="Let's discuss how we can help your business reach new heights" buttonText="Let’s connect" />
    </div>
    
  </div>;
}
