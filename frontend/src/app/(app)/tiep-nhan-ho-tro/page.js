'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { RouteGuard } from '@/components/layout/RouteGuard';

function AdminSupportRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/quan-tri/tiep-nhan-ho-tro');
  }, [router]);
  return null;
}

export default function SupportIntakeRedirect() {
  return <RouteGuard requireAdmin><AdminSupportRedirect /></RouteGuard>;
}
