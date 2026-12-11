'use client';
import { Suspense } from 'react';
import { PublishRequestReview } from '@/components/content/PublishRequestReview';
import { useInboxTarget } from '@/components/admin/InboxTarget';

export default function AdminPublishRequestsPage() {
  return <Suspense><AdminPublishRequests /></Suspense>;
}

function AdminPublishRequests() {
  const target = useInboxTarget();
  return <PublishRequestReview admin target={target} />;
}
