"use client";

import type React from "react";
import { useEffect } from "react";
import { useDispatch } from "react-redux";

import { initializeUser } from "@/store/slices/auth/userSlice/userSlice";
import PlatformNavbar from "../../common/nav-bar/platform-nav";
import UserAvatar from "../../common/nav-bar/user-avatar";
import AdministrationSideBar from "../AdministrationSideBar/AdministrationSideBar";

export default function AdministrationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(initializeUser());
  }, [dispatch]);

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <div className="z-10 w-full border-b border-gray-200 dark:border-gray-800">
        <PlatformNavbar>
          <div className="flex items-center gap-2">
            <UserAvatar />
          </div>
        </PlatformNavbar>
      </div>

      <AdministrationSideBar>{children}</AdministrationSideBar>
    </div>
  );
}
