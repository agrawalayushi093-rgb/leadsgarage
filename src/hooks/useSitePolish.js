import { useEffect } from 'react';

// Entrance effects never hide content or take ownership of page scrolling.
export default function useSitePolish(page, ready) {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.sitePage = page;
    if (!ready) return () => { delete root.dataset.sitePage; };
    // Static sections follow their content; scroll stories keep their measured travel.
    const spacingSections = ['home', 'partnerApplication'].includes(page) ? [] :
      [...document.querySelectorAll('main section')].filter(section =>
        !section.parentElement.closest('section, [data-polish-static], .pin-spacer') &&
        !section.querySelector('h1') &&
        !section.matches('[data-native-page-scroll], [aria-labelledby="career-values-title"]')
      );
    spacingSections.forEach(section => section.setAttribute('data-section-spacing', section.matches('[data-cloud-stage]') ? 'cloud' : section.matches('[data-spacing-composition]') ? 'composition' : 'content'));
    const reduced = matchMedia('(prefers-reduced-motion:reduce)');
    const animations = new Set();
    const excluded = '[data-polish-static],[data-list-hero],[data-page-hero],[data-native-page-scroll],[data-cloud-stage],[data-process-reveal],.pin-spacer,footer,#showcase,[aria-labelledby="market-cta-title"],[aria-labelledby="partnership-cta-title"],[aria-labelledby="social-cta-title"]';
    const headings = page === 'home' ? [] : [...document.querySelectorAll('main h2')].filter(el => !el.closest(excluded));
    headings.forEach(heading => {
      heading.setAttribute('data-polish-heading', '');
      const copy = heading.nextElementSibling;
      if (copy?.matches('p')) copy.setAttribute('data-polish-copy', '');
    });
    const cards = [...document.querySelectorAll('[data-polish-card]')].filter(el => !el.closest(excluded));
    cards.forEach(card => card.querySelectorAll('p').forEach(copy => copy.setAttribute('data-polish-copy', '')));
    const elements = [...headings, ...cards];
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        if (reduced.matches || !target.animate || target.getAnimations().length) return;
        const animation = target.animate([
          { opacity: .5, translate: '0 14px' },
          { opacity: 1, translate: '0 0' },
        ], { duration: 460, easing: 'cubic-bezier(.22,1,.36,1)' });
        animations.add(animation);
        animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
      });
    }, { threshold: .12 });
    elements.forEach(element => observer.observe(element));
    const stop = () => { if (reduced.matches) animations.forEach(animation => animation.cancel()); };
    reduced.addEventListener('change', stop);
    return () => {
      observer.disconnect(); animations.forEach(animation => animation.cancel());
      reduced.removeEventListener('change', stop);
      headings.forEach(heading => heading.removeAttribute('data-polish-heading'));
      document.querySelectorAll('[data-polish-copy]').forEach(copy => copy.removeAttribute('data-polish-copy'));
      spacingSections.forEach(section => section.removeAttribute('data-section-spacing'));
      delete root.dataset.sitePage;
    };
  }, [page, ready]);
}
