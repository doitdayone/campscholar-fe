"use client";

import React from "react";

import { ModeToggle } from "@/components/core/common/theme";
import { Button } from "@/components/core/common/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/core/common/dropdown-menu";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/core/common/avatar";
import PlatformNavbar from "../../common/nav-bar/platform-nav";
import UserAvatar from "../../common/nav-bar/user-avatar";

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background">
      <div className="container flex h-16 items-center space-x-4 sm:justify-between sm:space-x-0">
        <div className="flex flex-1 items-center justify-end space-x-4">
          <nav className="flex items-center space-x-1">
            <ModeToggle />
            <UserAvatar />
          </nav>
        </div>
      </div>
    </header>
  );
}
