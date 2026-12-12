import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, FileCheck2, Mail } from 'lucide-react';
import Footer from '../components/Footer';
import { publicAsset } from '../utils/publicAsset';
import shared from './ContactUs.module.css';
import styles from './Career.module.css';

const asset = file => publicAsset(`/image/Career/${file}`);
const values = [
 ['Make an Impact', 'Your ideas matter here. Take ownership, solve real problems, and create meaningful impact.', 'image 169 (1).png'],
 ['Keep Learning', 'We encourage curiosity and growth. Learn new skills, explore new ideas and stay ahead of the curve.', 'image 170.png'],
 ['Work Together', 'We value collaboration over hierarchy. Open minds, honest feedback and strong teamwork make us better.', 'image 171.png'],
 ['Move Fast', "We’re agile, hands-on and action-oriented. You’ll have the freedom to experiment, take initiative and make things happen.", 'image 172.png'],
 ['Grow With Us', 'As we grow, you grow. New opportunities, new challenges and long-term career possibilities await.', 'performance-first-arrow 1.png'],
];
const badges = [['sparkles.png','Positive & Ambitious'],['contact-round.png','Focused on Results'],['user-group.png','Transparent & Supportive'],['edit-01.png','Creative & Data-Driven']];
const applyHref = 'mailto:info@leadsgarage.com?subject=Career%20application';

function CareerValues() {
 const section = useRef(null);
 const rail = useRef(null);
 const swipeStart = useRef(null);
 const manual = useRef(false);
 const activeRef = useRef(-1);
 const [active, setActive] = useState(-1);
 const count = values.length;
 const select = index => {
  manual.current = true;
  const next = Math.max(0, Math.min(count - 1, index));
  activeRef.current = next;
  setActive(next);
 };
 useEffect(() => {
  const element = section.current;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  const update = () => {
   frame = 0;
   if (matchMedia('(max-width:767px)').matches) {
    if (activeRef.current < 0) { activeRef.current = 0; setActive(0); }
    return;
   }
   if (manual.current || preference.matches) return;
   const top = parseFloat(getComputedStyle(element.firstElementChild).top) || 100;
   const rect = element.getBoundingClientRect();
   if (rect.top > top + 4) { activeRef.current = -1; setActive(-1); return; }
   const travel = Math.max(1, rect.height - innerHeight + top + 24);
   const progress = Math.max(0, Math.min(1, (top - rect.top) / travel));
   const next = Math.min(count - 1, Math.floor(progress * count));
   activeRef.current = next;
   setActive(next);
  };
  const scroll = () => { if (!frame) frame = requestAnimationFrame(update); };
  const resume = event => {
   if (event.type === 'touchstart' && event.target instanceof Element && event.target.closest('[data-values-navigation]')) return;
   manual.current = false;
  };
  const key = event => { if (['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key)) manual.current = false; };
  window.addEventListener('scroll', scroll, { passive:true });
  window.addEventListener('wheel', resume, { passive:true });
  window.addEventListener('touchstart', resume, { passive:true });
  window.addEventListener('keydown', key);
  window.addEventListener('resize', scroll);
  preference.addEventListener('change', scroll);
  update();
  return () => {
   cancelAnimationFrame(frame);
   window.removeEventListener('scroll', scroll); window.removeEventListener('wheel', resume);
   window.removeEventListener('touchstart', resume); window.removeEventListener('keydown', key);
   window.removeEventListener('resize', scroll); preference.removeEventListener('change', scroll);
  };
 }, []);
 useEffect(() => {
  if (matchMedia('(max-width:767px)').matches) return;
  const track = rail.current;
  const index = Math.max(0, active);
  const card = track.children[index];
  const left = card.offsetLeft - track.children[0].offsetLeft;
  track.scrollTo({left, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
 }, [active]);
 return <section ref={section} className={styles.values} aria-labelledby="career-values-title">
  <div className={styles.valuesPanel}>
   <header className={styles.valuesHeader}>
    <div><span className={styles.eyebrow}>Why Work With Us</span><h2 id="career-values-title">Good People. Great Work. Bigger Impact.</h2></div>
    <nav className={styles.valueControls} aria-label="Career values navigation" data-values-navigation>
     <button type="button" aria-label="Previous career value" disabled={active <= 0} onClick={() => select(active - 1)}><ArrowLeft size={22}/></button>
     <button type="button" aria-label="Next career value" disabled={active === count - 1} onClick={() => select(Math.max(0,active) + 1)}><ArrowRight size={22}/></button>
    </nav>
   </header>
   <div ref={rail} className={styles.valueRail} role="region" aria-label="Why work with us cards" tabIndex={0} data-native-scroll data-values-navigation
    onTouchStart={event => {
     if (!matchMedia('(max-width:767px)').matches || event.touches.length !== 1) { swipeStart.current = null; return; }
     const touch = event.touches[0];
     swipeStart.current = { x:touch.clientX, y:touch.clientY, index:Math.max(0,activeRef.current) };
    }}
    onTouchCancel={() => { swipeStart.current = null; }}
    onTouchEnd={event => {
     const start = swipeStart.current;
     swipeStart.current = null;
     if (!start || event.touches.length || !matchMedia('(max-width:767px)').matches) return;
     const touch = event.changedTouches[0];
     if (!touch) return;
     const dx = touch.clientX - start.x, dy = touch.clientY - start.y;
     if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.2) select(start.index + (dx < 0 ? 1 : -1));
    }}
    onKeyDown={event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); select(Math.max(0,active) + (event.key === 'ArrowRight' ? 1 : -1)); } }}>
    {values.map(([title,copy,image],index) => <article className={styles.valueCard} data-active={active === index} key={title} aria-current={active === index ? 'step' : undefined}>
     <h3>{title}</h3><p>{copy}</p><img src={asset(image)} width="264" height="260" alt="" loading="lazy"/>
    </article>)}
   </div>
   <span className={styles.valueCount} aria-live="polite">{String(Math.max(0,active) + 1).padStart(2,'0')} / 05</span>
  </div>
 </section>;
}

export default function Career() {
 useEffect(() => { const previous = document.title; document.title = 'Careers | Leads Garage'; return () => { document.title = previous; }; }, []);
 return <div className={`${shared.page} ${styles.page}`}>
  <main id="career-main">
   <section className={`${shared.hero} ${styles.hero}`} aria-labelledby="career-title">
    <a className={shared.specialist} href="#career-apply">Connect with our Specialist <ArrowRight size={17}/></a>
    <div className={shared.heroCopy}>
     <h1 id="career-title">Build. Learn.<br/>Grow. Together.</h1>
     <p>We're a team of marketers, builders, creators and problem-solvers who believe great work happens when people have the freedom to think, learn and make an impact.</p>
     <a data-cta="primary" className={shared.mintButton} href="#career-apply">Let's Work Together</a>
    </div>
    <img className={shared.heroArt} src={publicAsset('/image/Contact/image 163.png')} width="836" height="717" alt="Connect with the Leads Garage team" fetchPriority="high"/>
    <img className={shared.cornerArt} src={publicAsset('/image/Contact/image 164.png')} width="216" height="241" alt="" aria-hidden="true"/>
   </section>
   <CareerValues/>
   <section className={styles.culture} aria-labelledby="career-culture-title">
    <div className={styles.cultureCopy}>
     <h2 id="career-culture-title">Challenging Work.<br/>Creative Minds.<br/><strong>Real Rewards.</strong></h2>
     <p>From Affiliate Marketing and PPC to Email &amp; SMS, Web Development and Social Media Marketing, our team works across different areas of digital growth.</p>
     <p>That means there's always something new to explore, a fresh challenge to solve and an opportunity to turn ideas into impact.</p>
    </div>
    <div className={styles.cultureVisual}>
     <img className={styles.teamPhoto} src={asset('Group 40335.png')} width="741" height="578" alt="A team collaborating around a laptop" loading="lazy"/>
     {badges.map(([image,text],index) => <div key={text} className={`${styles.cultureBadge} ${styles[`badge${index}`]}`}><img src={asset(image)} alt="" width="32" height="32"/><span>{text}</span></div>)}
    </div>
   </section>
   <section id="career-apply" className={styles.applySection} aria-labelledby="career-apply-title">
    <div className={styles.applyVisual}>
     <div className={styles.applyCard}><h2>Think You'd Be<br/>a Great Fit?</h2><p>Send us your CV and let's start a conversation about what's possible.</p><a data-cta="brand" className={styles.cvButton} href={applyHref}>Send Your CV <FileCheck2 size={24}/></a><a className={styles.email} href="mailto:info@leadsgarage.com"><Mail size={20}/>info@leadsgarage.com</a></div>
     <div className={`${styles.sticker} ${styles.communication}`}><img src={asset('Figure [careers-values-card-image-wrap].png')} width="242" height="174" alt="" loading="lazy"/><p>Clear<br/><span>Communication</span></p></div>
     <div className={`${styles.sticker} ${styles.customer}`}><img src={asset('Figure [careers-values-card-image-wrap] (1).png')} width="250" height="174" alt="" loading="lazy"/><p>Customer<br/><span>Focus</span></p></div>
    </div>
    <div className={styles.applyCopy}>
     <h2 id="career-apply-title">We're Always Looking<br/>for Great People</h2><h3>Don't See the Right Role? Let's Still Talk.</h3><p>We're always excited to connect with passionate people who are eager to learn, create and build something amazing with us.</p>
     <div className={`${styles.sticker} ${styles.energy}`}><img src={asset('Figure [careers-values-card-image-wrap] (2).png')} width="254" height="193" alt="" loading="lazy"/><p>Positive <span>Energy</span></p></div>
    </div>
   </section>
  </main>
  <div className={shared.footerShell}>
   <section className={shared.cta} aria-labelledby="career-cta-title">
    <div className={shared.floatingIcons} aria-hidden="true">{['Group 40197.png','Group 40195.png','Group 40198.png','Group 40196.png'].map(file => <img key={file} src={asset(file)} alt="" width="150" height="150"/>)}</div>
    <h2 id="career-cta-title">Unlock the Power of<br/>Quality Leads</h2><p>Let's discuss how we can help your business reach new heights</p>
    <a data-cta="brand" className={shared.connectButton} href={publicAsset('/company/contact-us')}>Let’s connect <span><ArrowRight size={22}/></span></a>
    <img className={shared.footerArt} src={asset('Frame 1000004766.png')} width="1620" height="440" alt="Quality traffic, real leads, customer insights and global opportunities" loading="lazy"/>
   </section>
   <Footer page="career"/>
  </div>
 </div>;
}
