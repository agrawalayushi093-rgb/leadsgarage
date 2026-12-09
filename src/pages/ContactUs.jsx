import React, { useEffect, useState } from 'react';
import { ArrowRight, Megaphone, Mails, PhoneCall, PanelsTopLeft } from 'lucide-react';
import Footer from '../components/Footer';
import { publicAsset } from '../utils/publicAsset';
import styles from './ContactUs.module.css';

const asset = file => publicAsset(`/image/Contact/${file}`);
const serviceOptions = [[Megaphone, 'Affiliate Marketing'], [Mails, 'Email & SMS'], [PhoneCall, 'PPC'], [PanelsTopLeft, 'Web Development + SMM']];

export default function ContactUs() {
 const [service, setService] = useState('Affiliate Marketing');
 const [status, setStatus] = useState('');
 useEffect(() => {
  const previous = document.title;
  document.title = 'Contact Us | Leads Garage';
  return () => { document.title = previous; };
 }, []);
 const submit = event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const body = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\nCompany: ${data.get('company') || 'Not provided'}\nService: ${service}\n\n${data.get('message')}`;
  const link = document.createElement('a');
  link.href = `mailto:info@leadsgarage.com?subject=${encodeURIComponent(`Website enquiry: ${service}`)}&body=${encodeURIComponent(body)}`;
  link.hidden = true;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setStatus('Your email app will open with your message. Send it there to contact our team, or email info@leadsgarage.com directly.');
 };
 return <div className={styles.page}>
  <main id="contact-us-main">
   <section data-list-hero className={styles.hero} aria-labelledby="contact-title">
    <a className={styles.specialist} href="#contact-form">Connect with our Specialist <ArrowRight size={17}/></a>
    <div className={styles.heroCopy}>
     <h1 id="contact-title">Let’s Build<br/>Something That<br/>Performs.</h1>
     <p>We're marketers, builders, and problem-solvers who believe great marketing starts with the right people and the right approach.</p>
     <a data-cta="primary" className={styles.mintButton} href="#contact-form">Let's Work Together</a>
    </div>
    <img className={styles.heroArt} src={asset('image 163.png')} width="836" height="717" alt="Contact our team through chat, email, phone, or a message" fetchPriority="high"/>
    <img className={styles.cornerArt} src={asset('image 164.png')} width="216" height="241" alt="" aria-hidden="true"/>
   </section>

   <section id="contact-form" className={styles.contactSection} aria-labelledby="connect-title">
    <aside className={styles.details} aria-labelledby="get-in-touch-title">
     <header><h2 id="get-in-touch-title">Get in Touch</h2><p>We're here to help! Reach out to us<br/>or send us a message.</p></header>
     <div className={styles.contactCards}>
      <a data-polish-card className={styles.contactCard} href="mailto:info@leadsgarage.com"><img src={asset('mail.png')} alt=""/><div><h3>Email Us</h3><span>info@leadsgarage.com</span></div></a>
      <a data-polish-card className={styles.contactCard} href="tel:+919630020888"><img src={asset('phone.png')} alt=""/><div><h3>Phone</h3><span>+91 96300 20888</span></div></a>
      <div className={styles.contactCard}><img src={asset('map.png')} alt=""/><div><h3>Address</h3><address>H No 65 Shiv Kasturi Vatika<br/>Gram Barrai Bag Mungalia Huzur,<br/>Madhya Pradesh, 462043, India</address></div></div>
     </div>
     <div className={styles.socials}><h3>Let’s connect</h3><div>
      {[['Facebook','Frame 1000004832.png','https://www.facebook.com/'],['Twitter','Frame 1000004834.png','https://twitter.com/'],['Instagram','Frame 1000004833.png','https://www.instagram.com/']].map(([name,image,url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name}><img src={asset(image)} width="88" height="83" alt=""/></a>)}
     </div></div>
    </aside>
    <form className={styles.form} onSubmit={submit}>
     <header><h2 id="connect-title">Let’s Connect</h2><p>Fill out the form below and we’ll get back to you shortly.</p></header>
     <label className={styles.field}>Name<input name="name" autoComplete="name" placeholder="Your Full Name" required maxLength={120}/></label>
     <label className={styles.field}>Email<input name="email" type="email" autoComplete="email" placeholder="Your Email Address" required maxLength={254}/></label>
     <label className={styles.field}>Company<input name="company" autoComplete="organization" placeholder="Your Company Name" maxLength={160}/></label>
     <label className={styles.field}>How can we help you?<textarea name="message" placeholder="Tell us about your Goal, Projects or how can we help..." required maxLength={4000}/></label>
     <fieldset className={styles.services}><legend>Service Interested In</legend><div>{serviceOptions.map(([Icon, name]) => <button type="button" key={name} aria-pressed={service === name} onClick={() => setService(name)}><Icon size={19} aria-hidden="true"/>{name}</button>)}</div></fieldset>
     <button data-cta="brand" className={styles.submit} type="submit">Let’s Connect</button>
     {status && <p role="status" className={styles.status}>{status}</p>}
    </form>
   </section>
  </main>
  <div className={styles.footerShell}>
   <section className={styles.cta} aria-labelledby="contact-cta-title">
    <div className={styles.floatingIcons} aria-hidden="true">{['Group 40197.png','Group 40195.png','Group 40198.png','Group 40196.png'].map(file => <img key={file} src={asset(file)} alt="" width="150" height="150"/>)}</div>
    <h2 id="contact-cta-title">Unlock the Power of<br/>Quality Leads</h2>
    <p>Let's discuss how we can help your business reach new heights</p>
    <a data-cta="brand" className={styles.connectButton} href="#contact-form">Let’s connect <span><ArrowRight size={22}/></span></a>
    <img className={styles.footerArt} src={publicAsset('/image/Home/Frame 1000004766.png')} width="1620" height="440" alt="Quality traffic, real leads, customer insights and global opportunities" loading="lazy"/>
   </section>
   <Footer page="contact"/>
  </div>
 </div>;
}
