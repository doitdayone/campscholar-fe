'use client';

import MainLayout from "@/components/core/layouts/MainLayout";
import RoleProtectedLayout from "@/components/core/layouts/RoleProtectedLayout/RoleProtectedLayout";

function PracticeRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleProtectedLayout allow={['user','instructor']}>
      <MainLayout>{children}</MainLayout>
    </RoleProtectedLayout>
  );
}

export default PracticeRootLayout;
