import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, LockKeyhole, MessageSquareText, X } from 'lucide-react';
import styles from './PartnerApplicationForm.module.css';

const steps = ['Your details', 'Company', 'Billing', 'Agreement'];
const ids = ['application-details', 'application-company', 'application-billing', 'application-agreement'];
const names = new Intl.DisplayNames(['en'], { type: 'region' });
const countries = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ').map(code => [code, names.of(code)]).sort((a,b) => a[1].localeCompare(b[1]));

function Field({ label, name, type = 'text', required = false, wide = false, error, children, ...props }) {
  const id = `partner-${name}`;
  return <div className={`${styles.field} ${wide ? styles.wide : ''}`}>
    <label htmlFor={id}>{label}{required && <span className={styles.required} aria-hidden="true"> *</span>}</label>
    {children ? <select id={id} name={name} required={required} {...props}>{children}</select> : type === 'textarea' ?
      <textarea id={id} name={name} required={required} maxLength={3000} {...props}/> :
      <input id={id} name={name} type={type} required={required} maxLength={254} aria-invalid={error ? 'true' : undefined} aria-describedby={error ? `${id}-error` : undefined} {...props}/>}
    {error && <p className={styles.error} id={`${id}-error`}>{error}</p>}
  </div>;
}
function Heading({ index, title, description }) {
  return <header className={styles.sectionHeading}><span aria-hidden="true">0{index+1}</span><div><h2>{title}</h2><p>{description}</p></div></header>;
}
const terms = <><h3>Leads Garage partnership terms</h3><p><strong>1. Term.</strong> The duration of this Agreement is established for a period of one (1) year, during which the agreed-upon terms and conditions shall govern the relationship between Leads Garage and Partner.</p><p>This initial one-year term is subject to automatic renewal for successive one-year periods unless either party provides written notice of termination. This ensures a continuous and seamless collaboration while providing flexibility and clarity in managing the ongoing business relationship.</p><p className={styles.previewCopy}>Reference copy for this preview. Complete terms and the privacy policy will be connected before this form accepts applications.</p></>;

// Optional integration points; without onSubmit this is a validation-only preview.
// No application data is persisted or transmitted by this component itself.
export default function PartnerApplicationForm({ onSubmit, termsUrl, privacyUrl }) {
  const formRef = useRef(null), dialogRef = useRef(null);
  const [active,setActive] = useState(0), [error,setError] = useState(''), [policy,setPolicy] = useState(null), [status,setStatus] = useState(''), [busy,setBusy] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if(entry.isIntersecting) setActive(ids.indexOf(entry.target.id)); }), {rootMargin:'-15% 0px -65% 0px',threshold:0});
    ids.forEach(id => observer.observe(formRef.current.querySelector(`#${id}`)));
    return () => observer.disconnect();
  }, []);
  useEffect(() => { if(policy) dialogRef.current?.showModal(); else dialogRef.current?.close(); }, [policy]);
  const checkEmails = (show = false) => {
    const form=formRef.current, email=form.elements.namedItem('email'), confirm=form.elements.namedItem('confirmEmail');
    const message=confirm.value && confirm.value.trim().toLowerCase()!==email.value.trim().toLowerCase() ? 'Please enter the same email address in both fields.' : '';
    confirm.setCustomValidity(message); if(show || error) setError(message);
  };
  const submit = async event => {
    event.preventDefault(); checkEmails(true);
    if(!formRef.current.reportValidity()) return;
    if(!onSubmit) { setStatus('Preview validated. No application has been sent.'); return; }
    setBusy(true); setStatus('');
    try { const values=Object.fromEntries(new FormData(formRef.current)); delete values.confirmEmail; await onSubmit(values); setStatus('Your application has been submitted. Thank you for getting in touch.'); }
    catch { setStatus('Your application could not be sent. Your entries are still here; please try again.'); }
    finally { setBusy(false); }
  };
  const policyLink = (name,url) => url ? <a href={url} target="_blank" rel="noreferrer">{name}</a> : <button type="button" className={styles.policyLink} onClick={()=>setPolicy(name)}>{name}</button>;
  return <div className={styles.layout} data-polish-static>
    <form ref={formRef} className={styles.form} onSubmit={submit} onInput={event=>{ if(['email','confirmEmail'].includes(event.target.name)) checkEmails(); setStatus(''); }} aria-label="Partner application" aria-busy={busy}>
      <section className={styles.card} id={ids[0]} aria-label="Your details"><Heading index={0} title="Your details" description="Let’s start with your contact information."/><div className={styles.fields}>
        <Field label="First name" name="firstName" autoComplete="given-name" required/><Field label="Last name" name="lastName" autoComplete="family-name" required/>
        <Field label="Email address" name="email" type="email" autoComplete="email" placeholder="you@company.com" required/>
        <Field label="Confirm email" name="confirmEmail" type="email" autoComplete="off" placeholder="you@company.com" required error={error} onBlur={()=>checkEmails(true)}/>
        <Field label="Phone number" name="phone" type="tel" autoComplete="tel" placeholder="+1 (555) 000-0000" required/>
      </div></section>
      <section className={styles.card} id={ids[1]} aria-label="Company"><Heading index={1} title="Company" description="Help us understand your business and online presence."/><div className={styles.fields}>
        <Field label="Company, individual or website name" name="company" autoComplete="organization" required/><Field label="Website or social media" name="website" type="url" autoComplete="url" placeholder="https://"/>
        <Field label="Example offer or product page" name="offerPage" type="url" placeholder="https://" wide/>
      </div><h3 className={styles.subheading}>Business address</h3><div className={styles.fields}>
        <Field label="Street address" name="street" autoComplete="address-line1" required/><Field label="Apartment, suite, etc." name="unit" autoComplete="address-line2"/>
        <Field label="Country" name="country" autoComplete="country" required defaultValue=""><option value="" disabled>Select country</option>{countries.map(([code,name])=><option value={code} key={code}>{name}</option>)}</Field>
        <Field label="City" name="city" autoComplete="address-level2" required/><Field label="State / Province" name="state" autoComplete="address-level1"/>
        <Field label="ZIP / Postal code" name="postalCode" autoComplete="postal-code" required/>
      </div></section>
      <section className={styles.card} id={ids[2]} aria-label="Billing and communication"><Heading index={2} title="Billing & Communication" description="Where should we send account and payment updates?"/><div className={styles.fields}>
        <Field label="Billing contact name" name="billingName" autoComplete="section-billing name" required/><Field label="Billing contact email" name="billingEmail" type="email" autoComplete="section-billing email" required/>
        <Field label="Billing contact phone" name="billingPhone" type="tel" autoComplete="section-billing tel" required/><Field label="EIN / Tax ID" name="taxId" autoComplete="off" required/>
        <Field label="Message platform" name="platform" required defaultValue=""><option value="" disabled>Select a platform</option>{['WhatsApp','Telegram','Skype','Microsoft Teams','Slack','Other'].map(name=><option key={name}>{name}</option>)}</Field>
        <Field label="Platform username or link" name="platformUsername" autoComplete="off" required/>
        <Field label="What payment terms do you offer?" name="paymentTerms" type="textarea" placeholder="Tell us about your standard payment terms…" wide required/>
      </div></section>
      <section className={styles.card} id={ids[3]} aria-label="Terms and conditions"><Heading index={3} title="Terms & Conditions" description="One last step before sending your application."/>
        <div className={styles.terms} role="region" aria-label="Partnership terms preview" tabIndex={0}>{terms}</div>
        <div className={styles.consent}><input id="partner-agreement" name="agreement" type="checkbox" required/><label htmlFor="partner-agreement">I have read and agree to Leads Garage’s {policyLink('Terms of Service',termsUrl)} and {policyLink('Privacy Policy',privacyUrl)}.</label></div>
        <div className={styles.submitRow}><p>By applying, you confirm the information provided is accurate.{!onSubmit && <span>Preview only — submission is not connected.</span>}</p><button className={styles.submit} type="submit" disabled={busy}>{busy?'Submitting…':'Submit application'}<span><ArrowRight size={22} aria-hidden="true"/></span></button></div>
        <p className={styles.status} role="status" aria-live="polite">{status}</p>
      </section>
    </form>
    <aside className={styles.sidebar} aria-label="Application guide">
      <nav className={styles.progress} aria-label="Application sections"><ol>{steps.map((name,index)=><li key={name}><a href={`#${ids[index]}`} aria-current={active===index?'step':undefined} onClick={()=>setActive(index)}><span>{index<active?<Check size={18} aria-hidden="true"/>:index+1}</span>{name}</a></li>)}</ol></nav>
      <div className={styles.help}><h2><span><MessageSquareText size={28} aria-hidden="true"/></span>Need Help?</h2><p>Our partnership specialists are here to answer any questions about your application.</p><a href="mailto:help@leadsgarage.com">help@leadsgarage.com <ArrowRight size={19} aria-hidden="true"/></a></div>
      <div className={styles.safe}><LockKeyhole size={28} aria-hidden="true"/><div><h3>Your information is safe</h3><p>This preview does not send or store application details.</p></div></div>
    </aside>
    <p className={styles.mobileHelp}>Need help with your application? <a href="mailto:help@leadsgarage.com">help@leadsgarage.com</a></p>
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="partner-policy-title" onClose={()=>setPolicy(null)} onClick={event=>{if(event.target===event.currentTarget)setPolicy(null);}}>
      <button type="button" className={styles.close} aria-label="Close policy preview" onClick={()=>setPolicy(null)}><X size={22}/></button><h2 id="partner-policy-title">{policy}</h2>{policy==='Terms of Service'?terms:<p>The privacy policy will be connected before this form accepts applications. No application information is sent or stored in this preview.</p>}
    </dialog>
  </div>;
}
