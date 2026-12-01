import React, { useEffect, useRef, useState } from 'react';
import '../components/CloudSections.css';
import { ArrowLeft, ArrowRight, Check, Headphones, Mail, MessageSquare, ShieldCheck, ShoppingBag, ShoppingCart, TrendingUp, Users, Landmark, House, Heart, Gamepad2, Building2, Target, Layers, ScanFace } from 'lucide-react';
import Footer from './Footer';
import AutoLoopRail from './AutoLoopRail';
import { FloatingIcons } from './PartnershipSections';
import { pageUrl } from '../utils/pageRoutes';
import { publicAsset } from '../utils/publicAsset';
import styles from '../pages/MarketPages.module.css';
import industryStyles from '../pages/IndustryPage.module.css';

export const contactUrl = () => pageUrl('contact');

// Supply the final image through src when the page's artwork is available.
export function MediaSlot({ src, alt, children, className = '' }) {
 return <div className={`${styles.mediaSlot} ${className}`} role={src ? undefined : 'img'} aria-label={src ? undefined : alt}>
  {src ? <img src={publicAsset(src)} alt={alt} loading="lazy"/> : children}
 </div>;
}

export function PublisherDashboard({ src, compact = false, icons = {} }) {
 const icon = (name, Icon) => icons[name] ? <img src={publicAsset(icons[name])} width="46" height="46" alt=""/> : <Icon/>;
 return <MediaSlot alt="Publisher campaign overview and performance dashboard" className={`${styles.publisherVisual} ${src ? styles.providedPublisher : ''} ${compact ? styles.compactDashboard : ''}`}>
  {src ? <img src={publicAsset(src)} alt="" fetchPriority="high"/> : <div className={styles.laptop}>
   <div className={styles.dashboard}><header><strong>Publisher Overview</strong><small>Jan – Oct</small></header>
    <div className={styles.dashboardStats}>{[['Clicks','105,230'],['Conversions','3,245'],['Revenue','$24,560'],['CPC','$2.35']].map(([label,value]) => <div key={label}><small>{label}</small><strong>{value}</strong><span>↗</span></div>)}</div>
    <div className={styles.chartArea}><div className={styles.bars}><span>Clicks</span><div>{[14,20,19,31,43,46,60,69,83,100].map((height,index) => <i key={index} style={{height:`${height}%`}}/>)}</div><small>Jan　Feb　Mar　Apr　May　Jun　Jul　Aug　Sep　Oct</small></div><div className={styles.donut}><strong>Traffic Source</strong><i/><small>Email · Native · Social</small></div></div>
   </div>
   <div className={styles.laptopBase}/>
  </div>}
  <span className={`${styles.visualBadge} ${styles.topBadge}`}>{icon('target',Target)}<span><strong>Higher Conversions</strong><small>Turn more traffic into revenue</small></span></span>
  <span className={`${styles.visualBadge} ${styles.leftBadge}`}>{icon('shield',ShieldCheck)}<span><strong>Trusted Network</strong><small>Work with top brands<br/>and grow faster</small></span></span>
  <span className={`${styles.visualBadge} ${styles.bottomBadge}`}>{icon('insights',Layers)}<span><strong>Actionable Insights</strong><small>Make smarter decisions<br/>with real-time data</small></span></span>
 </MediaSlot>;
}

export function StoreIllustration({ src, cart }) {
 if (src) return <div className={`${styles.storeVisual} ${styles.storePhotoVisual}`}>
  <img className={styles.storePhoto} src={publicAsset(src)} width="776" height="521" alt="E-Commerce storefront on a laptop with shopping bags and parcels" fetchPriority="high"/>
  <div className={styles.storeCallout}><strong>Better Audiences. Better Engagement. Better Results.</strong><p>We connect your brand with shoppers who are ready to discover, engage, and buy.</p></div>
  {cart && <img className={styles.storeCart} src={publicAsset(cart)} width="390" height="379" alt="" aria-hidden="true"/>}
 </div>;
 return <MediaSlot src={src} alt="Online store and shopping experience" className={styles.storeVisual}>
  <div className={styles.storeWindow}><header><strong>ShopNow</strong><span>Home　Shop　Categories</span><ShoppingCart size={20}/></header>
   <div className={styles.storeBanner}><div><strong>New Arrivals</strong><p>Discover your next favourite.</p><span>Shop Now →</span></div><Headphones/></div>
   <div className={styles.storeProducts}>{[ShoppingBag,Headphones,Heart,House].map((Icon,i) => <span key={i}><Icon/><small>{['Fashion','Electronics','Beauty','Home & Living'][i]}</small></span>)}</div>
  </div>
  <div className={styles.shoppingBag}><ShoppingBag/></div>
  <div className={styles.storeCallout}><strong>Better Audiences. Better Engagement. Better Results.</strong><p>We connect your brand with shoppers who are ready to discover, engage, and buy.</p></div>
 </MediaSlot>;
}

export function BenefitCloud({ title, items, icons }) {
 return <section className={`${styles.screen} ${styles.cloud}`} aria-labelledby="market-quality-title"><div data-cloud-stage className={styles.cloudCanvas}>
  <FloatingIcons/>
  <div data-cloud-copy><h2 id="market-quality-title">{title}</h2></div>
  <ul data-cloud-tags>{items.map(([Icon,text],index) => <li key={text} className={styles[`pill${index}`]}><span>{icons?.[index] ? <img src={publicAsset(icons[index])} width="46" height="46" alt=""/> : <Icon size={23}/>}</span>{text}</li>)}</ul>
 </div></section>;
}

const industries = [
 [Landmark,'Finance','Connect with prospects interested in financial products and services.'],
 [ShieldCheck,'Insurance','Reach customers exploring insurance products and coverage options.'],
 [House,'Home Services','Reach homeowners looking for trusted home improvement services.'],
 [Heart,'Dating','Connect with audiences seeking meaningful connections and relationship services.'],
 [ShoppingCart,'E-Commerce','Drive high-intent shoppers to your store and increase conversions at scale.'],
 [Heart,'Health & Beauty','Connect with customers exploring health, beauty, and wellness products.'],
 [Gamepad2,'I-Gaming','Connect with engaged audiences exploring gaming experiences.'],
 [Building2,'Real Estate','Reach customers exploring properties and real estate services.'],
];

export function MarketIndustries({ images = {}, matchInsurance = false, autoLoop = false, cardVariant }) {
 const IndustryRail = autoLoop ? AutoLoopRail : 'div';
 const cards = matchInsurance ? [...industries, [ShieldCheck,'Warranty','Reach customers exploring warranty products and coverage options.'], [Landmark,'Legal','Reach customers exploring legal services and relevant solutions.']] : industries;
 const rail = useRef(null);
 const cancelWheel = useRef(() => {});
 const [edges,setEdges] = useState({start:true,end:false});
 useEffect(() => {
  if (autoLoop) return;
  const track = rail.current;
  let frame = 0, target = track.scrollLeft;
  const cancel = () => { cancelAnimationFrame(frame); frame = 0; };
  cancelWheel.current = cancel;
  const animate = () => {
   const difference = target - track.scrollLeft;
   track.scrollLeft += Math.abs(difference) <= 3 ? difference : difference * .18;
   frame = Math.abs(target - track.scrollLeft) > 1 ? requestAnimationFrame(animate) : 0;
  };
  const onWheel = event => {
   if (event.ctrlKey || matchMedia('(max-width:767px)').matches || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
   const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? track.clientWidth : 1);
   const limit = track.scrollWidth - track.clientWidth;
   if (!delta || limit <= 0 || (delta < 0 && track.scrollLeft <= 1) || (delta > 0 && track.scrollLeft >= limit - 1)) return;
   event.preventDefault();
   if (!frame) target = track.scrollLeft;
   target = Math.max(0, Math.min(limit, target + delta));
   if (matchMedia('(prefers-reduced-motion:reduce)').matches) { cancel(); track.scrollLeft = target; }
   else if (!frame) frame = requestAnimationFrame(animate);
  };
  track.addEventListener('wheel', onWheel, {passive:false});
  track.addEventListener('pointerdown', cancel);
  return () => { cancel(); track.removeEventListener('wheel', onWheel); track.removeEventListener('pointerdown', cancel); };
 }, [autoLoop]);
 const move = direction => {
  cancelWheel.current();
  const track = rail.current;
  const step = track.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
  track.scrollBy({left:step * direction,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'});
 };
 return <section className={`${styles.screen} ${styles.industries} ${matchInsurance ? styles.referenceIndustries : ''}`} aria-labelledby="market-industries-title">
  <header className={styles.center}><h2 id="market-industries-title">Industries We Serve</h2><p className={matchInsurance ? industryStyles.industrySubtitle : undefined}>{matchInsurance ? 'Our solutions support multiple industries, helping businesses reach relevant audiences through quality traffic, lead generation, and targeted customer acquisition.' : 'Built for Your Industry. Designed for Growth.'}</p></header>
  {!matchInsurance && !autoLoop && <nav className={styles.industryControls} aria-label="Industry cards navigation"><button type="button" aria-label="Previous industry" disabled={edges.start} onClick={() => move(-1)}><ArrowLeft size={20}/></button><button type="button" aria-label="Next industry" disabled={edges.end} onClick={() => move(1)}><ArrowRight size={20}/></button></nav>}
  <IndustryRail {...(autoLoop ? {variant:cardVariant} : {})} ref={rail} className={autoLoop ? undefined : matchInsurance ? `${industryStyles.industryGrid} ${styles.referenceRail}` : styles.industryRail} tabIndex={0} data-native-scroll role="region" aria-label="Industries we serve" onScroll={event => { const t=event.currentTarget; setEdges({start:t.scrollLeft<2,end:t.scrollLeft+t.clientWidth>=t.scrollWidth-2}); }}>
   {cards.map(([Icon,title,copy],index) => matchInsurance ? <article className={industryStyles.industryItem} key={title}><img src={publicAsset(images[title])} width="345" height="240" alt={title} loading={autoLoop ? 'eager' : 'lazy'}/><div><h3>{title}</h3><p>{copy}</p></div></article> : <article className={styles.industryCard} key={title}><MediaSlot src={images[title]} alt={title} className={`${styles.industryArt} ${styles[`tone${index%3}`]}`}><Icon size={64} strokeWidth={1.4}/></MediaSlot><div><h3>{title}</h3><p>{copy}</p></div></article>)}
  </IndustryRail>
 </section>;
}

export function GrowthIllustration({ src }) {
 if (src) return <div className={`${styles.growthArt} ${styles.providedGrowth}`}>
  <img src={publicAsset(src)} width="946" height="584" alt="Quality traffic and scalable business growth" loading="lazy"/>
  <span className={`${styles.growthLabel} ${styles.trafficLabel}`}><Check aria-hidden="true"/><span>Quality Traffic<br/>You Can Trust</span></span>
  <span className={`${styles.growthLabel} ${styles.scalableLabel}`}><Check aria-hidden="true"/><span>Scalable Solutions<br/>That Grow With You</span></span>
  <span className={`${styles.growthLabel} ${styles.performanceLabel}`}><Check aria-hidden="true"/><span>Performance-Focused<br/>Approach</span></span>
 </div>;
 return <MediaSlot src={src} alt="Quality traffic and scalable business growth" className={`${styles.growthArt} ${src ? styles.providedGrowth : ''}`}>
  <div className={styles.growthOrbit}/><div className={styles.growthBars}>{[1,2,3].map(n=><i key={n}/>)}</div><div className={styles.growthBase}/>
  <span className={`${styles.growthIcon} ${styles.growthPeople}`}><Users/></span><span className={`${styles.growthIcon} ${styles.growthTrend}`}><TrendingUp/></span><span className={`${styles.growthIcon} ${styles.growthMessage}`}><MessageSquare/></span>
 </MediaSlot>;
}

export function MarketFooter({ page, title, children, art, watermark }) {
 return <div className={styles.footerShell} style={watermark ? {'--market-watermark':`url("${publicAsset(watermark)}")`} : undefined}>
  {children}
  <section className={styles.closing} aria-labelledby="market-cta-title"><div><h2 id="market-cta-title">{title}</h2><p>Tell us about your product, audience, and campaign requirements. We'll help you build a customer acquisition solution around your goals.</p><a data-cta="brand" className={styles.glowButton} href={contactUrl()}>Let’s connect <span><ArrowRight size={20}/></span></a></div><GrowthIllustration src={art}/></section>
  <Footer page={page}/>
 </div>;
}

export function ChannelGraphic({ type, assets = {} }) {
 const icon = (name, Icon) => assets[name] ? <img src={publicAsset(assets[name])} width="30" height="30" alt=""/> : <Icon/>;
 if(type==='email') return <div className={`${styles.channelArt} ${styles.tone1}`}><div className={styles.messageEmail}><Mail/><span>Email<i/></span></div><div className={styles.messageSms}><MessageSquare/><span>SMS<small>Keep the conversation going</small></span></div></div>;
 if(type==='target') return <div className={`${styles.channelArt} ${styles.tone2}`}><div className={styles.targetTags}>Location　 Audience　 Goals</div><div className={styles.audienceMatch}>{icon('audience',ScanFace)}<span><strong>Your ideal audience</strong><small>Built around your campaign</small></span></div></div>;
 return <div className={`${styles.channelArt} ${styles.tone0}`}><div className={styles.matchPanel}><strong>Audience match</strong><span>{icon('person',Users)}Relevant audience {icon('check',Check)}</span><span>{icon('target',Target)}Campaign requirements {icon('check',Check)}</span></div></div>;
}
