import React, { useEffect } from 'react';
import { Check, UserRound } from 'lucide-react';
import PartnerApplicationForm from '../components/PartnerApplicationForm';
import styles from '../components/PartnerApplicationForm.module.css';

export default function PartnerApplication() {
  useEffect(()=>{const previous=document.title;document.title='Partner Application Preview | Leads Garage';return()=>{document.title=previous;};},[]);
  return <main className={styles.page} data-polish-static>
    <section className={styles.hero} aria-labelledby="partner-application-title">
      <div className={styles.heroCopy}><span className={styles.eyebrow}>PARTNER APPLICATION</span><h1 id="partner-application-title">Let’s grow<br/>something <span>great.</span></h1><p>Tell us a little about you and your business. Our partnerships team will review your application and be in touch shortly.</p><ul className={styles.benefits}><li><Check size={21} aria-hidden="true"/>Takes about 5 minutes</li><li><Check size={21} aria-hidden="true"/>Secure & confidential</li></ul></div>
      <div className={styles.heroArt} aria-hidden="true"><div className={styles.growthCard}><small>PARTNERSHIP</small><strong>Built to scale</strong><div className={styles.chart}><i/><i/><i/><i/></div></div><div className={styles.partnerCard}><div className={styles.avatars}>{['blue','peach','green'].map(color=><span key={color} className={styles[color]}><UserRound size={24}/></span>)}</div><strong>Join 500+<br/>partners</strong><small>Growing together</small></div></div>
    </section>
    <PartnerApplicationForm/>
  </main>;
}
