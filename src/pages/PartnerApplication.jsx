import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import PartnerApplicationForm from '../components/PartnerApplicationForm';
import styles from '../components/PartnerApplicationForm.module.css';
import { publicAsset } from '../utils/publicAsset';
import { pageUrl } from '../utils/pageRoutes';

export function PublisherApplication() { return <PartnerApplication variant="publisher"/>; }
export function AdvertiserApplication() { return <PartnerApplication variant="advertiser"/>; }

export default function PartnerApplication({ variant = 'advertiser' }) {
  const advertiser=variant==='advertiser';
  const [footerPolicy,setFooterPolicy]=useState(null);
  useEffect(()=>{
    if(location.hash !== '#application-details') return;
    let disposed=false, frame=0;
    const reveal=()=>{ if(!disposed) frame=requestAnimationFrame(()=>document.getElementById('application-details')?.scrollIntoView({block:'start',behavior:'instant'})); };
    reveal();
    document.fonts?.ready.then(reveal);
    return()=>{disposed=true;cancelAnimationFrame(frame);};
  },[]);
  useEffect(()=>{const previous=document.title;document.title=`${variant === 'publisher' ? 'Publisher' : 'Advertiser'} Application | Leads Garage`;return()=>{document.title=previous;};},[variant]);
  return <main className={`${styles.page} ${styles.referencePage} ${advertiser ? styles.advertiserPage : ''}`} data-polish-static>
    <section className={styles.hero} aria-labelledby="partner-application-title">
      <div className={styles.heroCopy}><span className={styles.eyebrow}>PARTNER APPLICATION</span><h1 id="partner-application-title">Let’s grow<br/>something <span>great.</span></h1><p>Tell us a little about you and your business. Our partnerships team will review your application and be in touch shortly.</p><ul className={styles.benefits}><li><Check size={21} aria-hidden="true"/>Takes about 5 minutes</li><li><Check size={21} aria-hidden="true"/>Secure & confidential</li></ul></div>
      <div className={styles.heroArt} aria-hidden="true">
        <div className={styles.growthCard}><small>PARTNERSHIP</small><strong>Built to scale</strong><img className={styles.chartAsset} src={publicAsset('/image/Container_margin.png')} width="215" height="146" alt=""/></div>
        <div className={styles.partnerCard}><div className={styles.avatars}>{['blue','peach','green'].map((color,index)=><img className={styles.avatarAsset} key={color} src={publicAsset(`/image/Italic Text_margin${index ? ` (${index})` : ''}.png`)} width="57" height="57" alt=""/>)}</div><strong>Join 500+<br/>partners</strong><small>Growing together</small></div>
      </div>
    </section>
    <PartnerApplicationForm variant={variant} policyRequest={footerPolicy}/>
    <footer className={styles.pageFooter}><a className={styles.footerBrand} href={pageUrl('home')} aria-label="Leads Garage home"><img src={publicAsset('/image/Home/footer/Leads_Garage_Logo.svg')} width="205" height="34" alt="Leads Garage"/></a><p>© {new Date().getFullYear()} Leads Garage. All rights reserved.</p><div className={styles.footerPolicies}><button type="button" onClick={()=>setFooterPolicy({name:'Privacy Policy'})}>Privacy</button><button type="button" onClick={()=>setFooterPolicy({name:'Terms of Service'})}>Terms</button></div></footer>
  </main>;
}
