import RoleProtectedLayout from '@/components/core/layouts/RoleProtectedLayout/RoleProtectedLayout';
import ClassroomLayout from "@/components/core/layouts/ClassroomLayout";

function ClassroomRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleProtectedLayout allow={['user']}>
      <ClassroomLayout>{children}</ClassroomLayout>
    </RoleProtectedLayout>
  );
}

export default ClassroomRootLayout;
