import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import TypingHighlight from '../components/TypingHighlight';
import { SiteFooter } from '../components/PartnershipSections';
import usePageScroll from '../hooks/usePageScroll';
import stableViewportResize from '../utils/stableViewportResize';
import { publicAsset } from '../utils/publicAsset';
import shared from '../components/PartnershipPage.module.css';
import s from './EmailSms.module.css';
const asset = name => publicAsset('/image/Email & SMS/' + name);
const uses = [
 ['Notification','Send timely updates and alerts to keep customers informed and engaged.'],
 ['Promote Offers','Share discounts, deals, and special offers that drive more sales.'],
 ['Nurture Leads','Send relevant content to nurture leads and move them down the sales funnel.'],
 ['Abandoned Cart','Recover lost sales by reminding customers about their abandoned carts.'],
 ['Send Updates','Keep your audience updated about orders, events, or important announcements.'],
 ['Build Loyalty','Strengthen relationships with personalized messages and loyalty programs.'],
 ['Drive Conversions','Use powerful calls-to-action to encourage clicks, replies, and purchases.'],
];
function AutomationArt(){return <div className={s.flow} aria-label="Customer behavior triggers personalized email and SMS messages">
 <svg className={s.connector} viewBox="0 0 500 300" aria-hidden="true"><path d="M130 70 H350 Q380 70 380 100 V160 Q380 190 350 190 H180 Q140 190 140 220 V250"/></svg>
 <div className={s.behavior}><img src={asset('Caller symbol.png')} alt=""/><span>Customer behavior</span><img className={s.cursor} src={asset('Group 40286.png')} alt=""/></div>
 <div className={s.trigger}><img src={asset('Caller symbol (1).png')} alt=""/><span>Personalized trigger</span><img className={s.person} src={asset('Group 40286 (1).png')} alt=""/></div>
 <div className={s.sendEmail}><img src={asset('Email icon.png')} alt=""/><span>Send email</span></div>
 <div className={s.sendSms}><img src={asset('message-circle.png')} alt=""/><span>Send SMS</span></div>
 </div>;}

const definitions = [
 ['email-definition','What Is Email Marketing?','Email marketing is the practice of sending targeted emails to a group of people to inform, engage, and convert them into loyal customers. It helps you nurture leads, promote offers, share updates, and build long-term relationships.','Group 40298.png'],
 ['sms-definition','What Is SMS Marketing?',"SMS marketing is the process of sending short, personalized messages directly to customers on their mobile phones. It’s fast, direct, and highly effective for reaching customers instantly and driving quick actions.",'Group 40298 (1).png'],
 ];
function DefinitionStory() {
 const storyRef = useRef(null);
 const frameRef = useRef(null);
 useLayoutEffect(() => {
  const story = storyRef.current, frame = frameRef.current;
  const slides = [...frame.querySelectorAll('[data-definition-slide]')];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let metrics = null, paintId = 0, layoutId = 0, disposed = false;
  let shown = 0, desired = 0, switching = false, animations = [];
  const show = (index, immediate = false) => {
   desired = index;
   if (switching && !immediate) return;
   const apply = selected => slides.forEach((slide,i) => {
    slide.style.opacity = i === selected ? '1' : '0';
    slide.style.transform = 'translate3d(0,0,0)';
    slide.setAttribute('aria-hidden',String(i !== selected));
    slide.toggleAttribute('inert',i !== selected);
   });
   if (immediate) { animations.forEach(a=>a.cancel()); animations=[]; switching=false; shown=index; apply(index); }
   else if (index !== shown) {
    switching=true;
    const outgoing=slides[shown], incoming=slides[index];
    const out=outgoing.animate([{opacity:1,transform:'translate3d(0,0,0)'},{opacity:0,transform:'translate3d(0,-10px,0)'}],{duration:180,easing:'ease-in',fill:'forwards'});
    animations=[out];
    out.finished.then(()=>{
     if(disposed || !metrics) return;
     shown=index; apply(index); incoming.style.opacity='0';
     out.cancel();
     const enter=incoming.animate([{opacity:0,transform:'translate3d(0,10px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],{duration:320,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
     animations=[enter];
     return enter.finished.then(()=>{
      if(disposed || !metrics) return;
      apply(shown); enter.cancel(); animations=[]; switching=false;
      if(desired !== shown) show(desired);
     });
    }).catch(()=>{});
   }
   story.dataset.definitionState=index ? 'sms' : 'email';
  };
  const reset = () => {
   cancelAnimationFrame(paintId); paintId=0;
   metrics = null;
   animations.forEach(a=>a.cancel()); animations=[]; switching=false;
   story.removeAttribute('data-definition-pinned');
   ['--definition-height','--definition-top','--definition-distance'].forEach(name => story.style.removeProperty(name));
   slides.forEach(slide => { slide.removeAttribute('aria-hidden'); slide.removeAttribute('inert'); slide.style.removeProperty('opacity'); slide.style.removeProperty('transform'); });
  };
  const paint = () => {
   paintId = 0;
   if (!metrics) return;
   const progress = Math.max(0, Math.min(1, (scrollY - metrics.start) / metrics.distance));
   // A small dead band prevents trackpad jitter from repeatedly reversing slides.
   show(progress>.56 ? 1 : progress<.44 ? 0 : desired);
  };
  const layout = () => {
   layoutId = 0;
   if (disposed) return;
   reset();
   if (reduced.matches) return;
   const top = Math.ceil(document.querySelector('.site-header-spacer')?.getBoundingClientRect().height || 80) + 12;
   const height = innerHeight - top - 16;
   if (height < 360) return;
   const distance = Math.max(420, Math.round(height * 1.15));
   story.style.setProperty('--definition-top', top + 'px');
   story.style.setProperty('--definition-height', height + 'px');
   story.style.setProperty('--definition-distance', distance + 'px');
   story.setAttribute('data-definition-pinned', '');
   if (slides.some(slide => slide.scrollHeight > height + 2)) { reset(); return; }
   metrics = {start:scrollY + story.getBoundingClientRect().top - top, distance};
   show((scrollY-metrics.start)/distance>.5 ? 1 : 0,true);
  };
  const requestLayout = () => { if (!disposed && !layoutId) layoutId = requestAnimationFrame(layout); };
  const scroll = () => { if (metrics && !paintId) paintId = requestAnimationFrame(paint); };
  const resize = stableViewportResize(requestLayout);
  const observer = new ResizeObserver(requestLayout);
  const nav = document.querySelector('.site-header-spacer');
  if (nav) observer.observe(nav);
  const images = [...frame.querySelectorAll('img')];
  images.forEach(image => image.addEventListener('load', requestLayout));
  window.addEventListener('scroll', scroll, {passive:true});
  window.addEventListener('resize', resize);
  reduced.addEventListener('change', requestLayout);
  document.fonts?.ready.then(requestLayout);
  layout();
  return () => {
   disposed = true; reset(); observer.disconnect(); cancelAnimationFrame(paintId); cancelAnimationFrame(layoutId);
   images.forEach(image => image.removeEventListener('load', requestLayout));
   window.removeEventListener('scroll', scroll); window.removeEventListener('resize', resize); reduced.removeEventListener('change', requestLayout);
  };
 }, []);
 return <section ref={storyRef} className={s.explanations} data-definition-story data-native-page-scroll aria-label="Email and SMS marketing explained">
  <div ref={frameRef} className={s.definitionFrame}>
   {definitions.map(([id,title,copy,image]) => <article data-definition-slide className={`${s.split} ${s.definitionSlide}`} aria-labelledby={id} key={id}>
    <img className={s.definitionArt} src={asset(image)} alt={title + ' Campaign dashboard and mobile message'} loading="eager"/>
    <div><h2 id={id}>{title}</h2><p>{copy}</p></div>
   </article>)}
  </div>
 </section>;
}

export default function EmailSms(){
 usePageScroll();
 useEffect(()=>{const previous=document.title;document.title='Email & SMS Marketing | Leads Garage';return()=>{document.title=previous;};},[]);
 return <div className={`${shared.page} ${s.page}`}><main id="email-sms-main">
 <section className={s.hero} data-page-hero aria-labelledby="email-hero-title">
 <a className={s.specialist} href="#contact">Connect with our Specialist <ArrowRight size={15}/></a>
 <div className={s.heroCopy}><span className={s.eyebrow}>EMAIL & SMS MARKETING SOLUTIONS</span><h1 id="email-hero-title">Email & SMS That<br/>Engages Customers &<br/><span><TypingHighlight>Drives Conversions</TypingHighlight></span></h1><p>Connect with customers who are actively looking for the products and services you offer.</p><a data-cta="primary" className={s.button} href="#contact">Launch Your Campaign</a></div>
 <img className={s.heroArt} src={asset('Group 40265.png')} alt="Email and SMS campaign dashboard with performance metrics and messaging" fetchPriority="high"/>
 </section>
 <DefinitionStory/>

 <section className={`${s.screen} ${s.useCases}`} aria-labelledby="email-uses"><h2 id="email-uses">How Businesses Use Email &<br/>SMS Marketing</h2><div className={s.cards}>{uses.map(([title,copy],i)=><article key={title}><img src={asset(i===0?'Use case icon.png':`Use case icon (${i}).png`)} alt="" loading="lazy"/><h3>{title}</h3><p>{copy}</p></article>)}</div></section>
 <section className={`${s.screen} ${s.automationScreen}`} aria-labelledby="email-automation"><div className={s.automation}><div><span className={s.tag}>THE RIGHT MESSAGE, ON TIME</span><h2 id="email-automation">Automation That Saves<br/>Time & Delivers</h2><p>Automate emails and SMS based on customer behavior and triggers. Save time, reduce manual work, and ensure the right message reaches the right person at the perfect time.</p></div><AutomationArt/></div></section>
 <section className={`${s.screen} ${s.split} ${s.personal}`} aria-labelledby="email-personal"><div className={s.portrait}><img src={asset('Customer portrait.png')} alt="A customer smiling while reading a message on her phone" loading="lazy"/><div className={s.notification}><span><img src={asset('Email icon.png')} alt=""/></span><div><strong>Hi Alex,</strong><small>Your application is almost complete.</small></div><Heart size={21}/></div></div><div><span className={s.tag}>MAKE IT PERSONAL</span><h2 id="email-personal">Personalized Messages. Real Connections.</h2><p>Create personalized email and SMS experiences that resonate with your audience. Build trust, boost engagement, and turn one-time buyers into lifelong customers.</p></div></section>
 </main><div className={s.closing}><SiteFooter page="emailSms"/></div></div>;
}
