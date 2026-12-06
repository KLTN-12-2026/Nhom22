import { useLayoutEffect, useRef } from 'react';

export function useScrollableTabs(active) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const strip = ref.current;
    if (!strip) return;
    const mobile = window.matchMedia('(max-width: 1023px)');

    const update = () => {
      strip.toggleAttribute('data-scroll-start', mobile.matches && strip.scrollLeft > 1);
      strip.toggleAttribute('data-scroll-end', mobile.matches && strip.scrollWidth - strip.clientWidth - strip.scrollLeft > 1);
    };
    const showActive = () => {
      const tab = strip.querySelector('[aria-current="page"], [aria-selected="true"]');
      if (mobile.matches && tab && strip.scrollWidth > strip.clientWidth) {
        const bounds = strip.getBoundingClientRect();
        const tabBounds = tab.getBoundingClientRect();
        const offset = tabBounds.left - bounds.left - (bounds.width - tabBounds.width) / 2;
        if (Math.abs(offset) > 1) strip.scrollLeft += offset;
      }
      update();
    };

    const observer = new ResizeObserver(showActive);
    observer.observe(strip);
    strip.querySelectorAll('a, [role="tab"]').forEach(tab => observer.observe(tab));
    strip.addEventListener('scroll', update, { passive: true });
    showActive();
    return () => {
      observer.disconnect();
      strip.removeEventListener('scroll', update);
    };
  }, [active]);

  return ref;
}
