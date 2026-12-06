'use client';

import { useState } from 'react';
import Image from 'next/image';

export function AvatarImage({ src, name, size, alt = '', className }) {
  const [failed, setFailed] = useState(null);
  const letter = name?.trim().split(/\s+/).pop()?.[0]?.toUpperCase() || '?';

  return src && failed !== src
    ? <Image unoptimized className={className} src={src} alt={alt} width={size} height={size} loading="lazy" onError={() => setFailed(src)} />
    : <span className={className} role={alt ? 'img' : undefined} aria-label={alt || undefined}>{letter}</span>;
}
