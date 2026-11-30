'use client';
import { METAL_PATHS, TIERS } from '@/lib/tier.mjs';

export function TierBadgeIcon({ name }) {
  return <svg className="tier-badge-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={METAL_PATHS[name]} /></svg>;
}

export function TierPlate({ tier, className = '' }) {
  const info = TIERS[tier];
  if (!info) return null;
  return <span className={`tier-badge ${className}`} data-plate={tier} title={`Gói ${info.label}`}>
    <TierBadgeIcon name={info.icon} />
    <span className="tier-badge-text">{info.label}</span>
  </span>;
}
