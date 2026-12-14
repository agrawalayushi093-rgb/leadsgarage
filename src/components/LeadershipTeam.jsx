import { publicAsset } from '../utils/publicAsset';
import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import styles from './LeadershipTeam.module.css';

function ContactAction({ href, label, children }) {
  return href ? <a className={styles.extraContact} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>{children}</a>
    : <button type="button" className={styles.extraContact} disabled aria-label={`${label} — link coming soon`} title="Contact link coming soon">{children}</button>;
}

export default function LeadershipTeam() {
  const [hoveredLeader, setHoveredLeader] = useState(null);
  const [selectedLeader, setSelectedLeader] = useState(null);
  const lastPointerType = useRef(null);
  useEffect(() => {
    [publicAsset("/image/Home/harshit_s.png"), publicAsset("/image/Home/kunal_s.png")].forEach(src => {
      const image = new Image();
      image.src = src;
    });
  }, []);
  const leaders = [
    {
      name: 'Kunal Shrivastava',
      role: 'Co-Founder & CEO',
      image: publicAsset("/image/Home/kunal.png"),
      hoverImage: publicAsset("/image/Home/kunal_s.png"),
      linkedin: 'https://www.linkedin.com/in/kunalshrivastava-crm/',
      telegram: 'https://t.me/kunal27sh',
      teams: 'https://teams.live.com/l/invite/FEAxxp_UkA1Mj-jDQ?v=g1',
      email: 'mailto:kunal@leadsgarage.com',
    },
    {
      name: 'Harshit Shrivastava',
      role: 'Co-Founder & CEO',
      image: publicAsset("/image/Home/Harshit.png"),
      hoverImage: publicAsset("/image/Home/harshit_s.png"),
      linkedin: 'https://linkedin.com',
      email: 'mailto:harshit@leadsgarage.com',
    },
  ];

  return (
    <section id="team" className={`${styles.section} relative overflow-hidden w-full`}>
      
      <div className={`${styles.rail} mx-auto relative z-10`}>
        
        {/* Section Header */}
        <div className={`${styles.heading} text-center mx-auto`}>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
            The Faces Behind Our Success
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-slate-600 font-normal mt-3 leading-relaxed sm:whitespace-nowrap">
            Our leadership team brings a wealth of experience, innovation, and passion to Leads Garage.
          </p>
        </div>

        {/* 2 Leadership Cards — White card & details appear strictly on hover for both leaders */}
        <div className={`${styles.cards} mx-auto`}>
          {leaders.map((leader, idx) => (
            <motion.div
              key={leader.name}
              initial={{ opacity: 0, y: 0 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.15 }}
              tabIndex={0}
              onPointerDown={(event) => { lastPointerType.current = event.pointerType; }}
              onPointerEnter={(event) => { if (event.pointerType === 'mouse' && window.matchMedia('(hover: hover)').matches) setHoveredLeader(leader.name); }}
              onPointerLeave={(event) => { if (event.pointerType === 'mouse') setHoveredLeader(null); }}
              onFocus={() => setHoveredLeader(leader.name)}
              onClick={(event) => {
                if (event.target.closest('a')) return;
                if (lastPointerType.current === 'touch' || lastPointerType.current === 'pen' || !window.matchMedia('(hover: hover)').matches) {
                  setHoveredLeader(null);
                  setSelectedLeader(current => current === leader.name ? null : leader.name);
                }
              }}
              onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setHoveredLeader(null); }}
              data-active={selectedLeader === leader.name || hoveredLeader === leader.name} className={`leader-card ${styles.card}`}
            >
              {/* Photo Container */}
              <div className={`portrait-container ${styles.portrait}`}>
                <img
                  src={selectedLeader === leader.name || hoveredLeader === leader.name ? leader.hoverImage : leader.image}
                  alt={leader.name}
                  className="w-full h-auto block object-contain"
                />
              </div>

              {/* Leader Name */}
              <h3 className="text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">
                {leader.name}
              </h3>

              <p className="leader-role">{leader.role}</p>

              {/* Hidden initially, smooth reveal when hovered */}
              <div data-expanded={selectedLeader === leader.name || hoveredLeader === leader.name} className="leader-details overflow-hidden transition-all duration-300 ease-in-out">

                {/* Divider Line */}
                <div className="w-24 h-[1px] bg-slate-200/80 mx-auto mb-3" />

                {/* Let's Connect Label */}
                <p className="text-xs font-semibold text-slate-500 mb-3">
                  Let's Connect
                </p>

                {/* Blue Social Icons matching Image 2 1:1 */}
                <div className={`${styles.socialLinks} flex items-center justify-center gap-3 pb-1`}>
                  <a
                    href={leader.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-11 h-11 rounded-full bg-[#1866E5] hover:bg-[#1253BE] text-white flex items-center justify-center shadow-md transition-transform duration-200 hover:scale-110"
                    aria-label={`${leader.name} LinkedIn`}
                  >
                    <svg className={styles.linkedinGlyph} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5.4 3a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2ZM3.6 9H7v12H3.6V9Zm5.7 0h3.3v1.6h.1c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.3 4.3 5.3v7H17v-6.2c0-1.5 0-3.3-2-3.3s-2.3 1.6-2.3 3.2V21H9.3V9Z"/></svg>
                  </a>
                  <ContactAction href={leader.teams} label={`Chat with ${leader.name} on Microsoft Teams`}><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="19" cy="8" r="4" fill="currentColor"/><circle cx="27" cy="11" r="3" fill="currentColor"/><path d="M16 14h9v8a5 5 0 0 1-10 0v-7a1 1 0 0 1 1-1Zm10 1h4v6a4 4 0 0 1-4 4V15Z" fill="currentColor"/><rect x="2" y="11" width="16" height="17" rx="3" fill="var(--profile-contact-blue)" stroke="currentColor" strokeWidth="1.5"/><path d="M6 16h8M10 16v8" stroke="currentColor" strokeWidth="2"/></svg></ContactAction>
                  <ContactAction href={leader.telegram} label={`Message ${leader.name} on Telegram`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21 4-3.4 16-5.5-4.2-2.8 2.7.6-5.4L19 6.3 7.7 12.5 3 11 21 4Z" fill="currentColor" stroke="currentColor" strokeLinejoin="round"/></svg></ContactAction>

                  <a
                    href={leader.email}
                    className="w-11 h-11 rounded-full bg-[#1866E5] hover:bg-[#1253BE] text-white flex items-center justify-center shadow-md transition-transform duration-200 hover:scale-110"
                    aria-label={`Email ${leader.name}`}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="m4 7 6.6 5a2.3 2.3 0 0 0 2.8 0L20 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </a>
                </div>
              </div>

            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}

