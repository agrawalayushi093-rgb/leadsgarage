import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Plus, Trash2, X } from 'lucide-react';
import styles from './PartnerApplicationForm.module.css';
import { publicAsset } from '../utils/publicAsset';

const advertiserSteps = ['Contact', 'Business', 'Promotion', 'Review'];
const advertiserIds = ['application-details', 'application-company', 'application-billing', 'application-agreement'];
const publisherSteps = ['Contact', 'Business', 'Promotion', 'Review'];
const publisherIds = ['application-details', 'application-company', 'application-billing', 'application-promotion', 'application-additional', 'application-agreement'];
const classifications = ['Affiliate network','Direct email marketer','Part of an email marketing team','SMS marketer','Other'];
const channels = ['Display','Email','SMS','Search','Banner','PPC','SEO','Social media','Network','Post','Other'];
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
function Choices({ label, name, options }) {
  return <fieldset className={styles.choices}><legend>{label}<span className={styles.required}> *</span></legend><div>{options.map((option,index)=><label key={option}><input type="checkbox" name={name} value={option} data-choice-group={name} data-choice-first={index === 0 ? 'true' : undefined}/><span>{option}</span></label>)}</div></fieldset>;
}
const terms = <><h3>Leads Garage partnership terms</h3><p><strong>1. Term.</strong> The duration of this Agreement is established for a period of one (1) year, during which the agreed-upon terms and conditions shall govern the relationship between Leads Garage and Partner.</p><p>This initial one-year term is subject to automatic renewal for successive one-year periods unless either party provides written notice of termination. This ensures a continuous and seamless collaboration while providing flexibility and clarity in managing the ongoing business relationship.</p><p className={styles.previewCopy}>Reference copy for this preview. Complete terms and the privacy policy will be connected before this form accepts applications.</p></>;
const publisherTerms = <><h3>Leads Garage publisher terms</h3><p><strong>1. Agreement.</strong> This Service Agreement is established between Leads Garage and the publisher specified in this application. Each entity may individually be referred to as a “Party,” or collectively as the “Parties.”</p><p><strong>2. Insertion orders.</strong> The terms outlined in each insertion order are tailored specifically to govern the relationship between the Company and Publisher and take precedence over any conflicting terms in this Agreement.</p><p><strong>3. Publisher standards.</strong> Publishers agree to accurately represent offers, comply with applicable regulations, and maintain the quality standards communicated by Leads Garage.</p><p className={styles.previewCopy}>Reference copy for this preview. Complete terms and the privacy policy will be connected before this form accepts applications.</p></>;

// Optional integration points; without onSubmit this is a validation-only preview.
// No application data is persisted or transmitted by this component itself.
export default function PartnerApplicationForm({ variant = 'advertiser', onSubmit, termsUrl, privacyUrl, policyRequest }) {
  const publisher = variant === 'publisher';
  const agreementTerms = publisher ? publisherTerms : terms;
  const steps = publisher ? publisherSteps : advertiserSteps;
  const ids = publisher ? publisherIds : advertiserIds;
  const navIds = publisher ? [ids[0],ids[1],ids[3],ids[5]] : ids;
  const formRef = useRef(null), dialogRef = useRef(null);
  const [active,setActive] = useState(0), [error,setError] = useState(''), [policy,setPolicy] = useState(null), [status,setStatus] = useState(''), [busy,setBusy] = useState(false);
  const [properties,setProperties] = useState([1]);
  const nextProperty = useRef(2);
  const propertyFocus = useRef(null);
  useEffect(() => { if(propertyFocus.current) { formRef.current?.elements.namedItem(`property-${propertyFocus.current}-method`)?.focus(); propertyFocus.current = null; } },[properties]);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if(entry.isIntersecting) { const index=ids.indexOf(entry.target.id); setActive(publisher ? [0,1,1,2,2,3][index] : index); } }), {rootMargin:'-15% 0px -65% 0px',threshold:0});
    ids.forEach(id => observer.observe(formRef.current.querySelector(`#${id}`)));
    const resetAboveForm=()=>{if(formRef.current.getBoundingClientRect().top>innerHeight*.35)setActive(0);};
    window.addEventListener('scroll',resetAboveForm,{passive:true});
    return () => { observer.disconnect(); window.removeEventListener('scroll',resetAboveForm); };
  }, [publisher]);
  useEffect(() => { if(policy) dialogRef.current?.showModal(); else dialogRef.current?.close(); }, [policy]);
  useEffect(() => { if(policyRequest) setPolicy(policyRequest.name); }, [policyRequest]);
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
    try { const data=new FormData(formRef.current), values=Object.fromEntries(data); delete values.confirmEmail; values.applicationType=variant;
      if(publisher) { values.affiliateClassification=data.getAll('affiliateClassification'); values.marketingChannels=data.getAll('marketingChannels'); values.properties=properties.map(id=>Object.fromEntries(['method','country','type','url'].map(key=>[key,data.get(`property-${id}-${key}`)]))); properties.forEach(id=>['method','country','type','url'].forEach(key=>delete values[`property-${id}-${key}`])); }
      await onSubmit(values); setStatus('Your application has been submitted. Thank you for getting in touch.'); }
    catch { setStatus('Your application could not be sent. Your entries are still here; please try again.'); }
    finally { setBusy(false); }
  };
  const validateChoices = () => {
    if(!publisher) return;
    ['affiliateClassification','marketingChannels'].forEach(name=>{
      const inputs=[...formRef.current.querySelectorAll(`[data-choice-group="${name}"]`)];
      inputs[0]?.setCustomValidity(inputs.some(input=>input.checked) ? '' : 'Please select at least one option.');
    });
  };
  useEffect(validateChoices, [publisher]);
  const progress = horizontal => <nav className={horizontal ? styles.topProgress : styles.progress} aria-label={horizontal ? 'Application overview' : 'Application sections'}><ol>{steps.map((name,index)=><li key={name}><a href={`#${navIds[index]}`} aria-current={active===index?'step':undefined} onClick={()=>setActive(index)}><span>{index<active?<Check size={18} aria-hidden="true"/>:index+1}</span>{name}</a></li>)}</ol></nav>;
  const policyLink = (name,url) => url ? <a href={url} target="_blank" rel="noreferrer">{name}</a> : <button type="button" className={styles.policyLink} onClick={()=>setPolicy(name)}>{name}</button>;
  return <div className={`${styles.layout} ${styles.publisherLayout} ${publisher ? '' : styles.advertiserLayout}`} data-polish-static data-application-type={variant}>
    {progress(true)}
    <form ref={formRef} className={styles.form} onSubmit={submit} onInput={event=>{ if(['email','confirmEmail'].includes(event.target.name)) checkEmails(); if(event.target.matches('[data-choice-group]')) validateChoices(); setStatus(''); }} aria-label={`${publisher ? 'Publisher' : 'Advertiser'} application`} aria-busy={busy}>
      <section className={styles.card} id={ids[0]} aria-label="Your details"><Heading index={0} title="Your details" description="Let’s start with your contact information."/><div className={styles.fields}>
        <Field label="First name" name="firstName" autoComplete="given-name" required/><Field label="Last name" name="lastName" autoComplete="family-name" required/>
        <Field label="Email address" name="email" type="email" autoComplete="email" placeholder="you@company.com" required/>
        <Field label="Confirm email" name="confirmEmail" type="email" autoComplete="off" placeholder="you@company.com" required error={error} onBlur={()=>checkEmails(true)}/>
        <Field label="Phone number" name="phone" type="tel" autoComplete="tel" placeholder="+1 (555) 000-0000" required={!publisher}/>
      </div></section>
      <section className={styles.card} id={ids[1]} aria-label="Company"><Heading index={1} title={publisher ? 'Company & address' : 'Company'} description={publisher ? 'Tell us about the entity behind your publishing activity.' : 'Help us understand your business and online presence.'}/><div className={styles.fields}>
        {publisher && <Field label="Legal entity type" name="entityType" required defaultValue=""><option value="" disabled>Select legal entity type</option>{['Individual / Sole proprietor','Partnership','Private limited company','Limited liability company','Corporation','Other'].map(name=><option key={name}>{name}</option>)}</Field>}
        <Field label="Company, individual or website name" name="company" autoComplete="organization" required/><Field label="Website or social media" name="website" type="url" autoComplete="url" placeholder="https://" required={publisher} wide={publisher}/>
        {!publisher && <Field label="Example offer or product page" name="offerPage" type="url" placeholder="https://" wide/>}
      </div><h3 className={styles.subheading}>Business address</h3><div className={styles.fields}>
        <Field label="Street address" name="street" autoComplete="address-line1" required/><Field label="Apartment, suite, etc." name="unit" autoComplete="address-line2"/>
        <Field label="Country" name="country" autoComplete="country" required defaultValue=""><option value="" disabled>Select country</option>{countries.map(([code,name])=><option value={code} key={code}>{name}</option>)}</Field>
        <Field label="City" name="city" autoComplete="address-level2" required/><Field label="State / Province" name="state" autoComplete="address-level1"/>
        <Field label="ZIP / Postal code" name="postalCode" autoComplete="postal-code" required/>
      </div></section>
      <section className={styles.card} id={ids[2]} aria-label="Billing and communication"><Heading index={2} title={publisher ? 'Billing' : 'Billing & Communication'} description={publisher ? 'Provide your tax details for publisher payments.' : 'Where should we send account and payment updates?'}/><div className={styles.fields}>
        {publisher ? <Field label="Tax ID / VAT / SSN" name="taxId" autoComplete="off" required/> : <>
        <Field label="Billing contact name" name="billingName" autoComplete="section-billing name" required/><Field label="Billing contact email" name="billingEmail" type="email" autoComplete="section-billing email" required/>
        <Field label="Billing contact phone" name="billingPhone" type="tel" autoComplete="section-billing tel" required/><Field label="EIN / Tax ID" name="taxId" autoComplete="off" required/>
        <Field label="Message platform" name="platform" required defaultValue=""><option value="" disabled>Select a platform</option>{['WhatsApp','Telegram','Skype','Microsoft Teams','Slack','Other'].map(name=><option key={name}>{name}</option>)}</Field>
        <Field label="Platform username or link" name="platformUsername" autoComplete="off" required/>
        <Field label="What payment terms do you offer?" name="paymentTerms" type="textarea" placeholder="Tell us about your standard payment terms…" wide required/>
        </>}
      </div></section>
      {publisher && <>
        <section className={styles.card} id={ids[3]} aria-label="Promotional information"><div className={styles.promotionHeading}><Heading index={3} title="Promotional information" description="Show us where and how you plan to promote our offers."/><button className={styles.addProperty} type="button" disabled={properties.length>=10} onClick={()=>{const id=nextProperty.current++; propertyFocus.current=id; setProperties(current=>[...current,id]);}}><Plus size={17}/>Add property</button></div>
          <div className={styles.properties}>{properties.map((id,index)=><fieldset className={styles.property} key={id}><legend>Promotional property {index+1}</legend><div className={styles.propertyHeading}><span><b>{String(index+1).padStart(2,'0')}</b>Promotional property</span>{properties.length>1 && <button type="button" aria-label={`Remove promotional property ${index+1}`} onClick={()=>setProperties(current=>current.filter(value=>value!==id))}><Trash2 size={17}/>Remove</button>}</div><div className={styles.fields}>
            <Field label={`Promotional method ${index+1}`} name={`property-${id}-method`} required defaultValue=""><option value="" disabled>Select method</option>{['Email marketing','SMS marketing','Paid search / PPC','Social media','Display advertising','Content / SEO','Affiliate network','Other'].map(name=><option key={name}>{name}</option>)}</Field>
            <Field label={`Countries ${index+1}`} name={`property-${id}-country`} required defaultValue=""><option value="" disabled>Select primary market</option>{countries.map(([code,name])=><option value={code} key={code}>{name}</option>)}</Field>
            <Field label={`Property type ${index+1}`} name={`property-${id}-type`} required defaultValue=""><option value="" disabled>Select property type</option>{['Website','Social media profile','Email list','Mobile app','Advertising account','Other'].map(name=><option key={name}>{name}</option>)}</Field>
            <Field label={`Property URL ${index+1}`} name={`property-${id}-url`} type="url" placeholder="https://" required/>
          </div></fieldset>)}</div><p className={styles.propertyStatus} role="status">{properties.length} promotional {properties.length===1?'property':'properties'} added{properties.length===10?' (maximum 10)':''}.</p>
        </section>
        <section className={styles.card} id={ids[4]} aria-label="Additional information"><Heading index={4} title="Additional information" description="Help us evaluate your traffic experience and best-fit offers."/><div className={styles.fields}>
          <Field label="Referral Source" name="referralSource"/>
          <div className={styles.wide}><div className={styles.fields}><Choices label="Affiliate classification" name="affiliateClassification" options={classifications}/><Choices label="Marketing channels" name="marketingChannels" options={channels}/></div></div>
          <Field label="Provide 3 active references (US only)" name="references" type="textarea" placeholder="List at least three US-based lead generation or PPC companies you have worked with." wide/>
          <Field label="Describe the sites and methods used to advertise" name="advertisingMethods" type="textarea" placeholder="Share your traffic sources, audience, and promotional approach." wide required/>
        </div><h3 className={styles.subheading}>Communication & preferences</h3><div className={styles.fields}>
          <Field label="Teams or Telegram contact information" name="messagingContact" type="textarea" placeholder="Telegram: @user or t.me link / Teams: email" wide required/>
          <Field label="Preferred verticals" name="preferredVerticals" type="textarea" placeholder="Which industries or offer types are you most interested in?" wide required/>
          <Field label="How did you hear about us?" name="heardAboutUs" type="textarea" placeholder="Search, event, referral, social media…" wide required/>
        </div></section>
      </>}
      <section className={styles.card} id={ids.at(-1)} aria-label="Terms and conditions"><Heading index={publisher ? 5 : 3} title="Terms & Conditions" description={publisher ? 'One last step before sending your publisher application.' : 'One last step before sending your application.'}/>
        <div className={styles.terms} role="region" aria-label="Partnership terms preview" tabIndex={0}>{agreementTerms}</div>
        <div className={styles.consent}><input id="partner-agreement" name="agreement" type="checkbox" required/><label htmlFor="partner-agreement">I have read and agree to Leads Garage’s {policyLink('Terms of Service',termsUrl)} and {policyLink('Privacy Policy',privacyUrl)}.</label></div>
        <div className={styles.submitRow}><p>By applying, you confirm the information provided is accurate.{!onSubmit && <span>Preview only — submission is not connected.</span>}</p><button className={styles.submit} type="submit" disabled={busy} onClick={validateChoices}>{busy?'Submitting…':'Submit application'}<span><ArrowRight size={22} aria-hidden="true"/></span></button></div>
        <p className={styles.status} role="status" aria-live="polite">{status}</p>
      </section>
    </form>
    <aside className={styles.sidebar} aria-label="Application guide">
      {publisher && progress(false)}
      <div className={styles.help}><h2><img className={styles.helpAsset} src={publicAsset('/image/Container (2).png')} width="47" height="47" alt=""/>Need Help?</h2><p>Our partnership specialists are here to answer any questions about your application.</p><a href="mailto:help@leadsgarage.com">help@leadsgarage.com <ArrowRight size={19} aria-hidden="true"/></a></div>
      <div className={styles.safe}><img className={styles.lockAsset} src={publicAsset('/image/Icon.png')} width="25" height="58" alt=""/><div><h3>Your information is safe</h3><p>This preview does not send or store application details.</p></div></div>
    </aside>
    <p className={styles.mobileHelp}>Need help with your application? <a href="mailto:help@leadsgarage.com">help@leadsgarage.com</a></p>
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="partner-policy-title" onClose={()=>setPolicy(null)} onClick={event=>{if(event.target===event.currentTarget)setPolicy(null);}}>
      <button type="button" className={styles.close} aria-label="Close policy preview" onClick={()=>setPolicy(null)}><X size={22}/></button><h2 id="partner-policy-title">{policy}</h2>{policy==='Terms of Service'?agreementTerms:<p>The privacy policy will be connected before this form accepts applications. No application information is sent or stored in this preview.</p>}
    </dialog>
  </div>;
}
