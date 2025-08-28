"use client";

import { Inter } from "next/font/google";
import AdminLayout from "@/components/core/layouts/AdminLayout";
import RoleProtectedLayout from '@/components/core/layouts/RoleProtectedLayout/RoleProtectedLayout';

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleProtectedLayout allow={["admin"]}>
      <AdminLayout>{children}</AdminLayout>
    </RoleProtectedLayout>
  );
}
