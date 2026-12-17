'use client';

import { useEffect } from 'react';

export default function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const targets = document.querySelectorAll(
      '.carousel-section__header, .carousel-wrapper, .carousel-dots, .closing__content, .song-section__content, .reminders-section__header, .constellation-section__header, .counter-section__header'
    );
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    targets.forEach(element => {
      element.classList.add('reveal');
      observer.observe(element);
    });
    return () => {
      observer.disconnect();
      targets.forEach(element => element.classList.remove('reveal', 'visible'));
    };
  }, []);

  return null;
}
