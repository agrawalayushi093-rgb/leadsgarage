import TypingHighlight from '../components/TypingHighlight';
import heroStyles from './AffiliateHero.module.css';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import usePageScroll from '../hooks/usePageScroll';
import useMobileStepScroll from '../hooks/useMobileStepScroll';
import stableViewportResize from '../utils/stableViewportResize';
import { ArrowLeft, ArrowRight, ChartNoAxesCombined, Expand, Gauge, Handshake, Headphones, Link, Mail, MessageSquare, PhoneCall, ShieldCheck, SlidersHorizontal, Target, UsersRound, Zap } from 'lucide-react';
import { RequirementsSection } from '../components/PartnershipSections';
import DashboardCTA from '../components/DashboardCTA';
import Footer from '../components/Footer';
import footerStyles from './HomeFooter.module.css';
import { publicAsset } from '../utils/publicAsset';
import shared from '../components/PartnershipPage.module.css';
import styles from './SolutionPages.module.css';

const paleBlue = '#e5ebff';
const benefits = [
  [Target, 'Access Better Opportunities', 'We connect partners with relevant campaigns and opportunities aligned with their audience.', paleBlue],
  [ChartNoAxesCombined, 'Scale Your Performance', 'As campaigns perform, partners can scale their traffic and explore new opportunities.', paleBlue],
  [SlidersHorizontal, 'Multiple Traffic Channels', 'We work across Email, SMS, PPC, affiliate partnerships, link-out traffic, and call transfers.', paleBlue],
  [Zap, 'Performance Insights', 'Access real-time reports and insights to understand what’s working and optimize performance.', paleBlue],
  [ChartNoAxesCombined, 'Fast & Reliable Support', 'Our team is here to help with campaign requirements, optimization, and support.', paleBlue],
  [Headphones, 'Long-Term Partnerships', 'We focus on building relationships that grow over time — not just one-off campaigns.', paleBlue],
];
const channels = [
  [Mail, 'Email Marketing', 'Reach targeted audiences with engaging emails that drive opens, engagement, and conversions.', 'Email'],
  [Handshake, 'Affiliate Partnerships', 'Leverage a network of performance partners who promote your offers and deliver measurable results.', 'Affiliate'],
  [MessageSquare, 'SMS Marketing', 'Connect instantly with your audience through direct, timely, and action-oriented SMS campaigns.', 'SMS'],
  [PhoneCall, 'Call Transfers', 'Connect high-intent prospects directly with your team through qualified call transfers.', 'Calls'],
  [Link, 'Link-Out Traffic', 'Drive relevant traffic to your landing pages and offers from trusted websites and publishers.', 'Link-Out'],
  [Target, 'PPC Advertising', 'Run high-intent paid campaigns across multiple platforms to drive targeted traffic and quality actions.', 'PPC'],
];
const reasons = [
  [ShieldCheck, 'Quality Traffic', 'We deliver high-quality, verified traffic that drives real results.'],
  [Target, 'Relevant Campaigns', 'Access campaigns that match your audience and performance goals.'],
  [Gauge, 'Performance-First Approach', 'Everything we do is built around driving measurable outcomes and ROI.'],
  [ChartNoAxesCombined, 'Real-Time Insights', 'Track performance in real time and make smarter optimization decisions.'],
  [Expand, 'Scalable Opportunities', 'Grow with us as we continually add new campaigns and opportunities.'],
  [UsersRound, 'Dedicated Support', 'A dedicated team that’s with you every step of the way.'],
];

const affiliateIcon = name => publicAsset(`/image/AffiliateMarketing/${name}`);
const benefitIcons = ['Icon bg.png', ...Array.from({ length: 5 }, (_, i) => `Icon bg (${i + 1}).png`)];
const channelIcons = ['Channel symbol.png', ...Array.from({ length: 5 }, (_, i) => `Channel symbol (${i + 1}).png`)];
const reasonIcons = ['shield-check.png', 'target.png', 'gauge.png', 'chart-line.png', 'expand.png', 'users.png'];

function ChannelShowcase() {
  const sectionRef = useRef(null), frameRef = useRef(null), viewportRef = useRef(null), trackRef = useRef(null);
  const mobileMetrics=useRef(null), mobileIndex=useRef(0);
  const selectMobileCard=index=>{const m=mobileMetrics.current;if(!m)return;const start=scrollY+sectionRef.current.getBoundingClientRect().top-m.top;scrollTo({top:start+m.distance*Math.max(0,Math.min(5,index))/m.phases,behavior:'smooth'});};
  useMobileStepScroll(sectionRef,mobileIndex,6,selectMobileCard,'--channels-pin-top');
  useLayoutEffect(() => {
    const section = sectionRef.current, frame = frameRef.current, viewport = viewportRef.current, track = trackRef.current;
    const desktop = matchMedia('(min-width:768px) and (min-height:600px)');
    const mobile = matchMedia('(max-width:767px)');
    const reduced = matchMedia('(prefers-reduced-motion:reduce)');
    const cards = [...track.children], transitions = cards.length - 1, duration = transitions + .85;
    let metrics = null, paintId = 0, layoutId = 0, disposed = false, current = 0, target = 0, previousTime = 0;
    const paint = time => {
      paintId = 0;
      if (!metrics) return;
      const elapsed = Math.min(250, previousTime ? time - previousTime : 16.67);
      previousTime = time;
      current += (target - current) * (1 - Math.exp(-elapsed / (mobile.matches ? 85 : 40)));
      if (Math.abs(target - current) < .0005) current = target;
      mobileIndex.current=Math.max(0,Math.min(transitions,Math.round(current)));
      const closing = mobile.matches ? 0 : Math.max(0, Math.min(1, (current - transitions) / .5));
      cards.forEach((card,index) => {
        const arrival = index === 0 ? 1 : Math.max(0, Math.min(1, current - index + 1));
        const y = (1 - arrival) * metrics.incoming + index * metrics.strip * arrival * (1 - closing);
        const scale = 1 - Math.max(0, Math.min(transitions - index, current - index)) * .025;
        card.style.transform = `translate3d(0,${y.toFixed(3)}px,0) scale(${scale.toFixed(5)})`;
      });
      if (current !== target) paintId = requestAnimationFrame(paint);
      else previousTime = 0;
    };
    const reset = () => {
      metrics = null;
      mobileMetrics.current=null;
      section.removeAttribute('data-channels-pinned');
      ['--channels-pin-top','--channels-pin-height','--channels-distance','--channels-window','--channels-card-height'].forEach(name => section.style.removeProperty(name));
      track.style.removeProperty('transform');
      cards.forEach(card => card.style.removeProperty('transform'));
      cancelAnimationFrame(paintId); paintId = 0; previousTime = 0;
      viewport.scrollTop = 0;
    };
    const layout = () => {
      layoutId = 0;
      if (disposed) return;
      reset();
      if ((!desktop.matches && !mobile.matches) || reduced.matches) return;
      const top = Math.ceil(document.querySelector('.site-header-spacer')?.getBoundingClientRect().height || 80) + 12;
      let height = innerHeight - top - 20;
      let tallest = Math.max(...cards.map(card => card.offsetHeight));
      if (height < tallest + 40 || frame.firstElementChild.offsetHeight > height - 40) return;
      const strip = mobile.matches ? 7 : Math.max(12, Math.min(30, innerHeight * .028));
      if(mobile.matches) tallest=Math.max(tallest,height-frame.firstElementChild.offsetHeight-18-strip*transitions-8);
      const windowHeight = tallest + strip * transitions + (mobile.matches ? 8 : 24);
      if (windowHeight > height - (mobile.matches ? 0 : 24)) return;
      if(mobile.matches && frame.firstElementChild.offsetHeight+18+windowHeight>height) return;
      if(mobile.matches) height=Math.min(height,frame.firstElementChild.offsetHeight+18+windowHeight);
      section.style.setProperty('--channels-pin-top', top + 'px');
      section.style.setProperty('--channels-pin-height', height + 'px');
      section.style.setProperty('--channels-window', windowHeight + 'px');
      section.style.setProperty('--channels-card-height', tallest + 'px');
      const distance = Math.max(240, innerHeight * .62) * transitions + Math.max(160, innerHeight * .2);
      section.style.setProperty('--channels-distance', distance + 'px');
      section.setAttribute('data-channels-pinned', '');
      metrics = {top, distance, strip, incoming:windowHeight + 180, phases:mobile.matches ? transitions : duration};
      mobileMetrics.current=metrics;
      current = target = Math.max(0, Math.min(1, (top - section.getBoundingClientRect().top) / distance)) * (mobile.matches ? transitions : duration);
      paint(performance.now());
    };
    const requestLayout = () => { if (!disposed && !layoutId) layoutId = requestAnimationFrame(layout); };
    const scroll = () => {
      if (!metrics) return;
      target = Math.max(0, Math.min(1, (metrics.top - section.getBoundingClientRect().top) / metrics.distance)) * (mobile.matches ? transitions : duration);
      if (!mobile.matches && Math.abs(target - current) > 1.25) current = target - Math.sign(target - current) * .3;
      if (!paintId) paintId = requestAnimationFrame(paint);
    };
    const observer = new ResizeObserver(requestLayout);
    cards.forEach(card => observer.observe(card)); observer.observe(frame.firstElementChild);
    const nav = document.querySelector('.site-header-spacer'); if (nav) observer.observe(nav);
    window.addEventListener('scroll', scroll, {passive:true});
    const resize = stableViewportResize(requestLayout);
    window.addEventListener('resize', resize);
    reduced.addEventListener('change', requestLayout);
    desktop.addEventListener('change', requestLayout);
    mobile.addEventListener('change', requestLayout);
    document.fonts?.ready.then(requestLayout);
    layout();
    return () => {
      disposed = true; reset(); observer.disconnect(); cancelAnimationFrame(paintId); cancelAnimationFrame(layoutId);
      window.removeEventListener('scroll', scroll); window.removeEventListener('resize', resize);
      reduced.removeEventListener('change', requestLayout); desktop.removeEventListener('change', requestLayout);
      mobile.removeEventListener('change',requestLayout);
    };
  }, []);
  return <section ref={sectionRef} data-native-page-scroll className={`${shared.container} ${styles.channels}`} aria-labelledby="channels-title">
   <div ref={frameRef} className={styles.channelFrame}>
    <div className={styles.channelCopy}>
      <h2 id="channels-title">Multiple Channels.<br />One Performance Goal.</h2>
      <p>Different audiences respond to different channels. Leadsgarage brings multiple performance channels together so you can reach the right audience, generate quality actions, and scale what works.</p>
    </div>
    <div ref={viewportRef} className={styles.channelViewport} role="group" aria-label="Six performance marketing channels">
      <div ref={trackRef} className={styles.channelTrack}>{channels.map(([, title, description], index) => <article key={title} style={{'--channel-layer':index}} className={`${styles.channelCard} ${styles[`channel${index}`]}`}>
        <img className={styles.channelIcon} src={affiliateIcon(channelIcons[index])} width="72" height="72" alt="" /><h3>{title}</h3><p>{description}</p>
      </article>)}</div>
    </div>
   </div>
  </section>;
}

export default function AffiliateMarketing() {
  usePageScroll();
  useEffect(() => {
    const previous = document.title;
    document.title = 'Affiliate Marketing | Leads Garage';
    return () => { document.title = previous; };
  }, []);
  return <div className={`${shared.page} ${styles.page}`}>
    <main id="affiliate-marketing-main">
      <section data-list-hero className={`${shared.hero} ${styles.solutionHero} ${styles.affiliateHero} ${heroStyles.hero}`} data-page-hero aria-labelledby="affiliate-marketing-title">
        <a className={shared.specialist} href="#contact">Connect with our Specialist <ArrowRight size={18} /></a>
        <div className={shared.heroCopy}>
          <span className={shared.eyebrow}>Affiliate Marketing</span>
          <h1 id="affiliate-marketing-title">Performance<br />Partnerships.<br /><span><TypingHighlight>Meaningful Results.</TypingHighlight></span></h1>
          <p>Connect with customers who are actively looking for the products and services you offer.</p>
          <div className={heroStyles.actions}><a data-cta="primary" className={heroStyles.primaryButton} href="#contact">Let’s Grow Together</a><a data-cta="secondary" className={heroStyles.secondaryButton} href="#contact">Get Expert Guidance</a></div>
        </div>
        <div data-hero-art className={`${styles.affiliateHeroArt} ${heroStyles.visual}`}>
          <img className={heroStyles.team} src={affiliateIcon('Group 40229.png')} width="642" height="474" alt="Performance marketing partners collaborating to grow customer acquisition." fetchPriority="high" />
          {[
            ['sms', 'SMS', 'Marketing', 'Channel icon.png'],
            ['link', 'Link-Out', 'Traffic', 'Channel icon (1).png'],
            ['partners', 'Affiliate', 'Partnerships', 'Channel icon (2).png'],
            ['email', 'Email', 'Marketing', 'Channel icon (3).png'],
            ['ppc', 'PPC', 'Advertising', 'Channel icon (4).png'],
            ['calls', 'Call Transfers', '', 'Channel icon (5).png'],
          ].map(([position, first, second, icon]) => <div className={`${heroStyles.channel} ${heroStyles[position]}`} key={position}>
            <img src={affiliateIcon(icon)} alt="" width="32" height="32" />
            <span>{first}{second && <><br />{second}</>}</span>
          </div>)}

        </div>
      </section>
      <RequirementsSection title="How Leadsgarage Helps Our Partners" items={benefits} iconColor="#1755f8" iconAssets={benefitIcons.map(affiliateIcon)} />
      <ChannelShowcase />
      <section className={`${shared.container} ${styles.whyPartner}`} aria-labelledby="why-partner-title">
        <h2 id="why-partner-title">Why Partner With Leadsgarage?</h2>
        <div>{reasons.map(([Icon, title, description], index) => <article key={title}><img className={styles.reasonIcon} src={affiliateIcon(reasonIcons[index])} width="29" height="29" alt="" /><div><h3>{title}</h3><p>{description}</p></div></article>)}</div>
      </section>
    </main>
    <div className={`${shared.footerShell} ${footerStyles.shell}`}>
      <DashboardCTA contactHref="#contact" assetFolder="AffiliateMarketing" />
      <Footer page="affiliateMarketing" />
    </div>
    
  </div>;
}
