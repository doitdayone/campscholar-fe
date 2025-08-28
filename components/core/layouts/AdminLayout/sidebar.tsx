"use client";

import { LayoutDashboard, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSelector } from "react-redux";

import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/core/common/admin/sidebar";
import { Button } from "@/components/core/common/button";
import { cn } from "@/utils/cn";
import Back from "../../common/back";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const scope = useSelector((state: any) => state.user.scope);
  const isSupporter = scope?.some((s: string) => s.startsWith("Supporter_"));

  const menuItems = isSupporter
    ? [
        { icon: Users, label: "Users", href: "/admin/manage-accounts" },
        {
          icon: UserPlus,
          label: "Import Accounts",
          href: "/admin/gen-accounts",
        },
      ]
    : [
        { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
        {
          icon: Users,
          label: "Manage Accounts",
          href: "/admin/manage-accounts",
        },
        {
          icon: UserPlus,
          label: "Import Accounts",
          href: "/admin/gen-accounts",
        },
      ];

  return (
    <ShadcnSidebar>
      <SidebarHeader>
        <Button className="w-full justify-start" variant="ghost">
          <LayoutDashboard className="mr-2 h-4 w-4" />
          {isSupporter ? "Supporter Dashboard" : "Admin Dashboard"}
        </Button>
      </SidebarHeader>

      <SidebarContent>
        <SidebarMenu>
          {isSupporter && (
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={false}>
                <Back onClick={() => router.push("/administration/contests")} />
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}

          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton asChild isActive={pathname === item.href}>
                <Link
                  className={cn(
                    "flex items-center",
                    pathname === item.href && "font-semibold text-primary",
                  )}
                  href={item.href}
                >
                  <item.icon className="mr-2 h-4 w-4" />
                  {item.label}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </ShadcnSidebar>
  );
}
