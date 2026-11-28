'use client';
import { usePathname } from 'next/navigation';
import { MucCompanion } from '@/components/mascot/MucCompanion';
import { OnboardingTour } from '@/components/onboarding/OnboardingTour';
import { DELETION_RESULT_PATH } from '@/lib/account-deletion';

export function SessionCompanions() {
  const pathname = usePathname();
  // The signed-out receipt must not mount companions that fetch private account data.
  if (pathname === DELETION_RESULT_PATH) return null;
  return <><MucCompanion /><OnboardingTour /></>;
}
