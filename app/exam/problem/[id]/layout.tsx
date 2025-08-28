'use client';

import RoleProtectedLayout from '@/components/core/layouts/RoleProtectedLayout/RoleProtectedLayout';

function ContestLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleProtectedLayout allow={['user']}>
      <div className="flex">{children}</div>
    </RoleProtectedLayout>
  );
}

export default ContestLayout;
