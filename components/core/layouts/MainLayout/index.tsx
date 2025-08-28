"use client";

import React, { useEffect } from "react";
import { useDispatch } from "react-redux";

import PlatformNavbar from "../../common/nav-bar/platform-nav";
import UserAvatar from "../../common/nav-bar/user-avatar";

import { NotificationPopup } from "@/components/modules/NotificationModule";
import { initializeUser } from "@/store/slices/auth/userSlice/userSlice";

function MainLayout({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(initializeUser());
  }, [dispatch]);
  return (
    <main className="flex flex-col items-center justify-center">
      <PlatformNavbar>
        <UserAvatar />
        <NotificationPopup />
      </PlatformNavbar>
      {children}
    </main>
  );
}

export default MainLayout;
