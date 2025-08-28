import RoleProtectedLayout from '@/components/core/layouts/RoleProtectedLayout/RoleProtectedLayout';
import AdministrationLayout from '@/components/core/layouts/AdminstrationLayout';

export default function AdministrationRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleProtectedLayout allow={['instructor', 'supporter']}>
      <AdministrationLayout>{children}</AdministrationLayout>
    </RoleProtectedLayout>
  );
}
