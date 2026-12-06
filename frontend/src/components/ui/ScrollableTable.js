'use client';

import { useEffect, useId, useRef, useState } from 'react';

export function ScrollableTable({ children, className, label = 'Bảng dữ liệu', hint = 'Vuốt ngang để xem các cột còn lại.', style }) {
  const region = useRef(null);
  const hintId = useId();
  const [overflow, setOverflow] = useState(false);

  useEffect(() => {
    const viewport = region.current;
    const measure = () => setOverflow(viewport.scrollWidth > viewport.clientWidth + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    if (viewport.firstElementChild) observer.observe(viewport.firstElementChild);
    measure();
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {overflow && <p id={hintId} className="table-scroll-hint">{hint}</p>}
      <div ref={region} className={className} style={style} role="region" aria-label={label} aria-describedby={overflow ? hintId : undefined} tabIndex={overflow ? 0 : undefined}>
        {children}
      </div>
    </>
  );
}
