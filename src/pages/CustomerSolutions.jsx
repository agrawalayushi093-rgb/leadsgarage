import React, { useState, useEffect, useRef } from 'react';
import '../components/CloudSections.css';
import { ArrowLeft, ArrowRight, Compass } from 'lucide-react';
import useHorizontalWheel from '../hooks/useHorizontalWheel';
import { FloatingIcons, SiteFooter } from '../components/PartnershipSections';
import { publicAsset } from '../utils/publicAsset';
import shared from '../components/PartnershipPage.module.css';
import s from './CustomerSolutions.module.css';
import closingStyles from './EmailSms.module.css';
const asset = file => publicAsset('/image/CRM/' + file);
function PageTitle({title}) { useEffect(()=>{const old=document.title;document.title=title+' | Leads Garage';return()=>{document.title=old;};},[title]);return null; }
function Hero({label,title,description,children,button='Let’s Connect'}) { return <section data-list-hero className={`${shared.hero} ${s.hero}`}><a className={`${shared.specialist} ${s.specialist}`} href="#contact">Connect with our Specialist <ArrowRight size={14}/></a><div><span className={shared.eyebrow}>{label}</span><h1>{title}</h1><p>{description}</p><div className={s.heroButtons}><a data-cta="primary" className={s.button} href="#contact">{button}</a><a data-cta="secondary" className={s.secondaryButton} href="#contact">Get Expert Guidance</a></div></div><div className={s.heroArt}>{children}</div></section>; }
function Closing({crm=false}) { return <div className={closingStyles.closing}><SiteFooter page={crm ? 'crmConsultation' : 'emailSms'} assetFolder={crm ? 'CRM' : 'Home'} title={crm ? <>Let’s Build a CRM<br/>That Works for You</> : <>Ready to Start Buying<br/>Quality Leads?</>} description="Let’s discuss how we can help your business reach new heights" buttonText="Let’s connect" /></div>; }
export function CRMConsultation(){ const services=[['CRM Implementation','Icon Container (1).png','High-impact strategies designed to deliver consistent results for your specific business goals.'],['Data Migration','Icon Container (2).png','High-impact strategies designed to deliver consistent results for your specific business goals.'],['Automation','Icon Container (4).png','High-impact strategies designed to deliver consistent results for your specific business goals.'],['Analytics Setup','Icon Container (6).png','High-impact strategies designed to deliver consistent results for your specific business goals.']];
const stepsTrackRef = useRef(null);
const [activeStep, setActiveStep] = useState(0);
const programmaticUntil = useRef(0);
const cancelStepWheel = useHorizontalWheel(stepsTrackRef, {speed:.7});

const scrollToStep = (index) => {
  cancelStepWheel();
  const el = stepsTrackRef.current;
  if (!el) return;
  const next = Math.max(0, Math.min(steps.length - 1, index));
  const card = el.children[next];
  if (card) {
    programmaticUntil.current = performance.now() + 650;
    const left = card.offsetLeft - el.children[0].offsetLeft;
    el.scrollTo({ left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    setActiveStep(next);
  }
};

const syncStep = () => {
  if (performance.now() < programmaticUntil.current) return;
  const el = stepsTrackRef.current;
  if (!el) return;
  const maxScroll = el.scrollWidth - el.clientWidth;
  const progress = maxScroll > 0 ? el.scrollLeft / maxScroll : 0;
  const nearest = Math.max(0, Math.min(steps.length - 1, Math.round(progress * (steps.length - 1))));
  setActiveStep(nearest);
};

// Mouse dragging complements native touch/trackpad horizontal scrolling.
useEffect(() => {
  const track = stepsTrackRef.current;
  if (!track) return;
  let drag = null;
  let lastDrag = -Infinity;
  const down = event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    programmaticUntil.current = 0;
    drag = { id: event.pointerId, x: event.clientX, left: track.scrollLeft, moved: false };
  };
  const move = event => {
    if (!drag || event.pointerId !== drag.id) return;
    const distance = event.clientX - drag.x;
    if (!drag.moved && Math.abs(distance) < 5) return;
    if (!drag.moved) {
      drag.moved = true;
      track.setPointerCapture(event.pointerId);
      track.setAttribute('data-dragging', '');
    }
    event.preventDefault();
    track.scrollLeft = drag.left - distance;
  };
  const end = event => {
    if (!drag || event.pointerId !== drag.id) return;
    if (drag.moved) lastDrag = performance.now();
    if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId);
    track.removeAttribute('data-dragging');
    drag = null;
  };
  const click = event => {
    if (performance.now() - lastDrag < 250) { event.preventDefault(); event.stopPropagation(); }
  };
  const preventImageDrag = event => event.preventDefault();
  track.addEventListener('pointerdown', down);
  track.addEventListener('pointermove', move);
  track.addEventListener('pointerup', end);
  track.addEventListener('pointercancel', end);
  track.addEventListener('click', click, true);
  track.addEventListener('dragstart', preventImageDrag);
  return () => {
    track.removeAttribute('data-dragging');
    track.removeEventListener('pointerdown', down);
    track.removeEventListener('pointermove', move);
    track.removeEventListener('pointerup', end);
    track.removeEventListener('pointercancel', end);
    track.removeEventListener('click', click, true);
    track.removeEventListener('dragstart', preventImageDrag);
  };
}, []);

const steps=[
  ['Group 40304.png', 'Business-First Approach', 'We put your business goals first and create CRM strategies that support your growth.'],
  ['Group 40305.png', 'Tailored Solutions', 'No one-size-fits-all approach. We customize CRM solutions around your unique processes and needs.'],
  ['Group 40306.png', 'Industry Expertise', 'Our cross-industry experience helps us deliver proven strategies and practical solutions.'],
  ['Group 40315.png', 'End-to-End Support', 'From strategy and setup to automation and optimization, we support you at every stage.'],
  ['Group 40314.png', 'Data Security & Quality', 'We help keep your CRM data organized, reliable, and secure.'],
  ['Group 40313.png', 'Long-Term Partnership', 'We go beyond implementation, working with you to continuously improve your CRM.']
];return <div className={`${shared.page} ${s.page}`}><PageTitle title="CRM Consultation"/><main id="crm-main"><Hero label="CRM Consultation" title={<>Smarter{' '}<span>Customer<br/>Management</span>{' '}Starts Here</>} description="We help you choose and optimize the right CRM to build stronger customer relationships, streamline operations, and drive growth."><img src={asset('crm-hero-complete.png')} alt="CRM tools and customer management team" fetchPriority="high"/></Hero><div className={s.crmOverview}><section className={s.section}><h2 className={s.center}>Expert CRM Services</h2><p className={s.intro}>We help you master your customer data and streamline your operations for maximum efficiency.</p><div className={s.serviceGrid}>{services.map(([t,icon,desc])=><article key={t}><span className={s.icon}><img src={asset(icon)} alt={t} width="48" height="48"/></span><h3>{t}</h3><p>{desc}</p></article>)}</div></section><section className={`${s.section} ${s.split}`}>
  <div className={s.customerArt}>
    <img src={asset('image 144.png')} alt="Customers sharing a positive experience" />
    <div className={s.profileCard}>
      <div className={s.profileHeader}>
        <div className={s.profileUser}>
          <span className={s.profileAvatar}>AM</span>
          <div className={s.profileMeta}>
            <strong className={s.profileName}>Alex Morgan</strong>
            <span className={s.profileTagline}>Every interaction. One clear view.</span>
          </div>
        </div>
        <span className={s.profileBadge}>Relationship active</span>
      </div>

      <div className={s.profileNav}>
        <span className={`${s.profileTab} ${s.activeTab}`}>Activity timeline</span>
        <span className={s.profileTab}>Details</span>
        <span className={s.profileTab}>Notes</span>
      </div>

      <div className={s.activityList}>
        <div className={s.activityItem}>
          <img className={s.activityIcon} src={asset('Activity symbol.png')} alt="" width="35" height="35" />
          <div className={s.activityBody}>
            <strong className={s.activityTitle}>A new conversation begins</strong>
            <span className={s.activitySubtitle}>Initial enquiry captured</span>
          </div>
          <span className={s.activityStatus}>Connected</span>
        </div>

        <div className={s.activityItem}>
          <img className={s.activityIcon} src={asset('Activity symbol2.png')} alt="" width="35" height="35" />
          <div className={s.activityBody}>
            <strong className={s.activityTitle}>Keep the conversation moving</strong>
            <span className={s.activitySubtitle}>Follow-up email scheduled</span>
          </div>
          <span className={s.activityStatus}>Scheduled</span>
        </div>

        <div className={s.activityItem}>
          <img className={s.activityIcon} src={asset('Activity symbol (1).png')} alt="" width="35" height="35" />
          <div className={s.activityBody}>
            <strong className={s.activityTitle}>Make the next step personal</strong>
            <span className={s.activitySubtitle}>Discovery call with the team</span>
          </div>
          <span className={s.activityStatus}>Next up</span>
        </div>
      </div>
    </div>
  </div>
  <div>
    <h2>Turn Leads Into<br/>Long-Term Customers</h2>
    <p>Capture every lead, track interactions, and manage follow-ups at every stage of the customer journey. With a well-structured CRM, you can strengthen customer relationships, improve retention, and unlock more conversion opportunities.</p>
  </div>
</section></div><section className={`${s.section} ${s.cloud}`}><div data-cloud-stage className={s.cloudCanvas}><FloatingIcons assetFolder="CRM"/><div data-cloud-copy><h2>Performance<br/><strong>Marketing Solutions</strong></h2><p>Flexible solutions tailored to your goals and KPIs.</p></div>{[['24/7','Monitoring'],['2.5M+','Leads Generated'],['289%','Average ROI'],['85%','Conversion Rate']].map(([v,l],i)=><div data-cloud-tag className={`${s.stat} ${s['stat'+i]}`} key={l}><strong style={{color:'#ffffff'}}>{v}</strong><small style={{color:'#ffffff'}}>{l}</small></div>)}</div></section><section className={`${s.section} ${s.split} ${s.insights}`}><div><h2>Make Better Decisions<br/>With Real-Time Insights</h2><p>Unlock the full potential of your CRM with custom dashboards and reports. Gain real-time visibility into sales performance, pipeline health, team productivity, and customer behavior to make smarter, data-driven decisions.</p></div><div className={s.insightsArt}><img className={s.laptop} src={asset('MacBook Air (15 inch) 1.png')} alt="CRM reporting dashboard on a laptop"/><img className={s.insightsFade} src={asset('Rectangle 2425.png')} alt="" aria-hidden="true"/></div></section><section className={`${s.section} ${s.partner}`}><div className={s.partnerIntro}><h2>Why LeadsGarage<br/>Is the Right CRM<br/>Consulting Partner</h2><div className={s.partnerSymbols}><span><Compass/></span><span><img src={asset('Partnership circle.png')} alt=""/></span></div></div><div className={s.carousel}><div ref={stepsTrackRef} className={s.crmSteps} tabIndex={0} aria-label="CRM consulting approach" data-native-scroll onScroll={syncStep} onKeyDown={event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); scrollToStep(activeStep + (event.key === 'ArrowRight' ? 1 : -1)); } }}>{steps.map(([img,title,copy],i)=><article key={title} style={{'--step-art': `url("${asset(img)}")`}} className={activeStep === i ? s.activeStep : ''} role="button" tabIndex={0} aria-pressed={activeStep === i} onClick={() => scrollToStep(i)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); scrollToStep(i); } }}><span className={s.stepNumber}>0{i+1}</span><h3>{title}</h3><p>{copy}</p><img className={s.stepArt} src={asset(img)} alt="" draggable={false}/></article>)}</div><div className={s.carouselControls}><button type="button" aria-label="Previous CRM approach" disabled={activeStep === 0} onClick={() => scrollToStep(activeStep - 1)}><ArrowLeft size={18}/></button><span aria-live="polite">{String(activeStep + 1).padStart(2, '0')} / 06</span><button type="button" aria-label="Next CRM approach" disabled={activeStep === steps.length - 1} onClick={() => scrollToStep(activeStep + 1)}><ArrowRight size={18}/></button></div></div></section></main><Closing crm/></div>;}
export { default as EmailSms } from './EmailSms';
