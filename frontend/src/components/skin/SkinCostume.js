'use client';

export function SkinCostume() {
  return (
    <span className="muc-costume" aria-hidden="true">
      <svg className="costume-ninja" viewBox="0 0 100 40"><path d="M14 22 Q50 8 86 22 L86 30 Q50 16 14 30 Z" fill="#2b2f3a" /><path d="M86 24 Q98 20 100 34 M86 28 Q94 34 90 40" stroke="#2b2f3a" strokeWidth="4" fill="none" strokeLinecap="round" /><circle cx="50" cy="20" r="4" fill="#c7ccd6" /></svg>
      <svg className="costume-witch" viewBox="0 0 100 70"><path d="M20 56 L56 2 L66 14 L74 56 Z" fill="#3c2a5a" /><ellipse cx="50" cy="58" rx="46" ry="9" fill="#2c1f45" /><rect x="26" y="46" width="48" height="7" fill="#f38a2a" /></svg>
      <svg className="costume-tet" viewBox="0 0 60 60">{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="30" cy="20" rx="8" ry="11" fill="#f7c531" transform={`rotate(${a} 30 30)`} />)}<circle cx="30" cy="30" r="5" fill="#d1392b" /></svg>
      <svg className="costume-lantern" viewBox="0 0 60 90"><path d="M30 0 L30 30" stroke="#7a3b12" strokeWidth="3" /><path d="M30 30 L36 46 L54 46 L40 56 L45 74 L30 63 L15 74 L20 56 L6 46 L24 46 Z" fill="#ffcd3c" stroke="#d1392b" strokeWidth="2" strokeLinejoin="round" /></svg>
    </span>
  );
}
