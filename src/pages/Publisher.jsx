import React, { useEffect } from 'react';
import { ArrowRight, BadgeDollarSign, Rocket, TrendingUp, CreditCard, Headphones, ShieldCheck, MessageSquare, Target, CheckCircle2, Expand } from 'lucide-react';
import { contactUrl, MediaSlot, PublisherDashboard, MarketIndustries, MarketFooter } from '../components/MarketPageSections';
import styles from './MarketPages.module.css';
import faqStyles from './Advertisers.module.css';
import shared from '../components/PartnershipPage.module.css';
import TypingHighlight from '../components/TypingHighlight';
import { publicAsset } from '../utils/publicAsset';

const asset = file => `/image/Publisher/${file}`;
const images = {
 hero:asset('Group 40335.png'), scale:asset('publisher-scale-clean.png'), partner:asset('Publisher at work.png'),
 closing:asset('image 114.png'), watermark:asset('Group 40201.png'),
 industries:{
  'Finance':asset('Rectangle (4).png'),
  'Insurance':asset('Insurance.png'),
  'Home Services':asset('Rectangle (2).png'),
  'Dating':asset('Rectangle (1).png'),
  'E-Commerce':asset('E-Commerce.png'),
  'Health & Beauty':asset('Frame 1000004803.png'),
  'I-Gaming':asset('Frame 1000004803 (1).png'),
  'Real Estate':asset('Frame 1000004803 (2).png'),
  'Warranty':asset('Frame 1000004803 (3).png'),
  'Legal':asset('Frame 1000004803 (4).png'),
 },
};
const featureIcons = ['Feature symbol.png','Feature symbol (2).png','Feature symbol (4).png','Feature symbol (1).png','Feature symbol (3).png','Feature symbol (5).png'].map(asset);
const dashboardIcons = {target:asset('Icon bg (2).png'),shield:asset('Icon bg (1).png'),insights:asset('Icon bg.png')};
const partnerIcons = ['Icon tile.png','Icon tile (1).png','Icon tile (3).png','Icon tile (2).png'].map(asset);
const benefits = [
 [BadgeDollarSign,'Competitive Payouts','Maximize your earnings with performance-driven campaigns.'],
 [Rocket,'Exclusive Offers','Access high-converting campaigns across multiple verticals.'],
 [TrendingUp,'Real-Time Tracking','Monitor clicks, leads, calls and conversions instantly.'],
 [CreditCard,'Fast Payments','Reliable payouts with transparent payment schedules.'],
 [Headphones,'Dedicated Support','A dedicated account manager focused on your growth.'],
 [ShieldCheck,'Trusted Partnership','Long-term relationships built on transparency and performance.'],
];
const benefitLines = [
 ['Maximize your earnings with','performance-driven campaigns.'],
 ['Access high-converting campaigns','across multiple verticals.'],
 ['Monitor clicks, leads, calls and','conversions instantly.'],
 ['Reliable payouts with transparent','payment schedules.'],
 ['A dedicated account manager focused on','your growth.'],
 ['Long-term relationships built on','transparency and performance.'],
];
const questions = [
 ['Who can join Leadsgarage?', 'Affiliate marketers, media buyers, and performance marketers can contact our team to discuss their traffic sources, audience, and campaign opportunities.'],
 ['How often are payments made?', 'Our team will confirm the payment schedule and payout terms for your approved campaigns before you get started.'],
 ['Which traffic sources are accepted?', 'We work across multiple traffic channels. Contact our team to confirm which sources are approved for your selected campaigns.'],
 ['How long does approval take?', 'Approval depends on reviewing your details and traffic sources. Our team will explain the next steps after you get in touch.'],
];

export default function Publisher() {
 useEffect(()=>{const previous=document.title;document.title='Publishers | Leads Garage';return()=>{document.title=previous;};},[]);
 return <div className={styles.page}><main id="publisher-main">
  <section className={`${styles.hero} ${styles.publisherHero}`} data-desktop-list-hero aria-labelledby="publisher-title"><a className={`${shared.specialist} ${styles.publisherSpecialist}`} href={contactUrl()}>Connect with our Specialist <ArrowRight size={18}/></a><div><span className={styles.eyebrow}>PUBLISHER</span><h1 id="publisher-title">Run what you’re best at.<br/><strong><TypingHighlight>We’ll help you scale it.</TypingHighlight></strong></h1><p>However you drive traffic, we’re here to help you grow. With valuable insight from our internal teams, as well as top publishers in every channel, we know how to make them work and scale.</p><div className={styles.actions}><a data-cta="primary" className={styles.mintButton} href={contactUrl()}>Become a Publisher</a><a data-cta="secondary" className={styles.outlineButton} href={contactUrl()}>Talk to Our Team</a></div></div><PublisherDashboard src={images.hero} icons={dashboardIcons}/></section>
  <section className={`${styles.screen} ${styles.benefits}`} aria-labelledby="publisher-benefits-title"><h2 id="publisher-benefits-title" className={styles.center}>Why Publishers Choose Leadsgarage</h2><div className={styles.benefitGrid}>{benefits.map(([Icon,title,copy],i)=><article data-polish-card className={styles.benefitCard} key={title}><img className={styles.iconAsset} src={publicAsset(featureIcons[i])} width="80" height="80" alt=""/><h3>{title}</h3><p>{benefitLines[i].map((line,index)=><React.Fragment key={line}>{index > 0 && ' '}<span className={styles.benefitLine}>{line}</span></React.Fragment>)}</p></article>)}</div></section>
  <section className={`${styles.screen} ${styles.split}`} aria-labelledby="publisher-scale-title"><div className={styles.copy}><h2 id="publisher-scale-title">Everything You<br/>Need to Scale</h2><p>Whether you’re an affiliate, media buyer, or performance marketer, we provide the tools and campaigns to help you grow faster.</p><p>Whether your requirement is based on location, audience profile, targeting criteria, or campaign volume, our data solutions are designed to help you focus your efforts on the people who matter.</p><a data-cta="brand" className={styles.blueButton} href={contactUrl()}>Explore Opportunities <ArrowRight size={18}/></a></div><div className={`${styles.scaleVisual} ${styles.publisherScale}`}><MediaSlot src={images.scale} alt="Publisher dashboard with performance optimization and high-converting offers"/><span className={`${styles.featureBadge} ${styles.feature0}`}><img src={publicAsset(asset('Benefit symbol (2).png'))} width="32" height="32" alt=""/><span>Dedicated Account<br/>Managers</span></span><span className={`${styles.featureBadge} ${styles.feature1}`}><img src={publicAsset(asset('Benefit symbol (3).png'))} width="32" height="32" alt=""/>Smart Tracking</span><span className={`${styles.featureBadge} ${styles.feature2}`}><img src={publicAsset(asset('Benefit symbol (1).png'))} width="32" height="32" alt=""/>Performance Optimization</span><span className={`${styles.featureBadge} ${styles.feature3}`}><img src={publicAsset(asset('Benefit symbol.png'))} width="32" height="32" alt=""/>High-Converting Offers</span><img className={styles.scaleLaptopLayer} src={publicAsset(images.scale)} width="1600" height="978" alt="" aria-hidden="true"/></div></section>
  <MarketIndustries images={images.industries} matchInsurance autoLoop cardVariant="partnership"/>
  <section className={`${styles.screen} ${styles.split} ${styles.partner}`} aria-labelledby="publisher-partner-title"><div className={styles.copy}><h2 id="publisher-partner-title">Grow With<br/><strong>a Partner</strong></h2><p>We're more than a network—we’re a performance partner focused on helping you maximize every opportunity.</p><a data-cta="brand" className={styles.blueButton} href={contactUrl()}>Join Leadsgarage <ArrowRight size={18}/></a></div><div className={styles.partnerPhotoVisual}><MediaSlot src={images.partner} alt="Publisher working on a laptop with campaign support"/><span className={`${styles.featureBadge} ${styles.feature0}`}><img src={publicAsset(partnerIcons[0])} width="42" height="42" alt=""/><span><strong>Exclusive Campaigns</strong><small>Access premium, hand-picked offers.</small></span></span><span className={`${styles.featureBadge} ${styles.feature1}`}><img src={publicAsset(partnerIcons[1])} width="42" height="42" alt=""/><span><strong>Transparent Reporting</strong><small>Clear data and real-time insights.</small></span></span><span className={`${styles.featureBadge} ${styles.feature2}`}><img src={publicAsset(partnerIcons[2])} width="42" height="42" alt=""/><span><strong>Higher Conversions</strong><small>Quality offers that convert better.</small></span></span><span className={`${styles.featureBadge} ${styles.feature3}`}><img src={publicAsset(partnerIcons[3])} width="42" height="42" alt=""/><span><strong>Dedicated Growth Support</strong><small>A team that helps you scale consistently.</small></span></span></div></section>
 </main>
 <MarketFooter page="publisher" title={<>Have questions or need<br/>a custom solution?</>} art={images.closing} watermark={images.watermark}>
  <section className={`${faqStyles.faq} ${styles.publisherFaq}`} aria-labelledby="publisher-faq-title"><h2 id="publisher-faq-title">Frequently Asked Questions</h2><div className={faqStyles.questions}>{questions.map(([question,answer])=><details key={question}><summary>{question}<span aria-hidden="true" /></summary><p>{answer}</p></details>)}</div><div className={faqStyles.faqActions}><a data-cta="secondary" className={styles.outlineButton} href={contactUrl()}>Talk to Our Team</a></div></section>
 </MarketFooter>
 </div>;
}
