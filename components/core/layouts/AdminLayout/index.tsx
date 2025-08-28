"use client";

import React, { useEffect } from "react";

import { Header } from "./header";
import { Sidebar } from "./sidebar";

import { SidebarProvider } from "@/components/core/common/admin/sidebar";
import { constants } from "@/settings";
import { initializeUser } from "@/store/slices/auth/userSlice/userSlice";
import { useDispatch } from "react-redux";
function AdminLayout({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(initializeUser());
  }, [dispatch]);
  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto overflow-x-hidden bg-background">
            <div className="container mx-auto px-6 py-8">{children}</div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

export default AdminLayout;
