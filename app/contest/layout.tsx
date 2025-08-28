import MainLayout from "@/components/core/layouts/MainLayout";
import RoleProtectedLayout from '@/components/core/layouts/RoleProtectedLayout/RoleProtectedLayout';

function PracticeRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleProtectedLayout allow={["supporter", "instructor", "user"]}>
      <MainLayout>{children}</MainLayout>
    </RoleProtectedLayout>
  );
}

export default PracticeRootLayout;
