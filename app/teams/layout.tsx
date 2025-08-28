'use client';

import MainLayout from "@/components/core/layouts/MainLayout";
import RoleProtectedLayout from "@/components/core/layouts/RoleProtectedLayout/RoleProtectedLayout";

function TeamRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleProtectedLayout allow={['user']}>
      <MainLayout>{children}</MainLayout>
    </RoleProtectedLayout>
  );
}

export default TeamRootLayout;
