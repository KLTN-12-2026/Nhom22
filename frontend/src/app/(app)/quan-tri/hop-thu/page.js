'use client';

import { AdminInbox } from '@/components/admin/AdminInbox';
import { AdminPageHead } from '@/components/admin/AdminPageHead';
import { useMe } from '@/hooks/useMe';

export default function AdminInboxPage() {
  const { data: user } = useMe();
  return (
    <div className="adm-page">
      <AdminPageHead title="Thông báo quản trị" />
      {user && <AdminInbox key={user.id} userId={user.id} />}
    </div>
  );
}
