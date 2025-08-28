import { editor } from "monaco-editor";
export const sidebarNavItems = [
  {
    title: "Profile",
    href: "/platform/admin",
  },
  {
    title: "Problems",
    href: "/platform/admin/problems",
  },
  {
    title: "Contests",
    href: "/platform/admin/contests",
  },
];

export const links = [
  {
    label: "Admin",
    href: "/platform/admin",
    dropdown: true,
    dropdownLinks: [
      {
        label: "Profile",
        href: "/platform/admin",
      },
      {
        label: "Problems",
        href: "/platform/admin/problems",
      },
      {
        label: "Contests",
        href: "/platform/admin/contests",
      },
    ],
  },
];

interface RouteProps {
  href: string;
  label: string;
}

export const routeList: RouteProps[] = [
  {
    href: "/",
    label: "Docs",
  },
  {
    href: "/#services",
    label: "Services",
  },
  {
    href: "/#features",
    label: "Features",
  },
  {
    href: "/#early-access",
    label: "Early Access",
  },
  {
    href: "/#faq",
    label: "FAQ",
  },
  {
    href: "/sign-in",
    label: "Sign-in",
  },
];

export const platformRoutes: RouteProps[] = [
  {
    href: "/",
    label: "Home",
  },
  {
    href: "/contest",
    label: "Contests",
  },
  {
    href: "/teams",
    label: "Teams",
  },
  {
    href: "/classrooms",
    label: "Classrooms",
  },
  {
    href: "/practice",
    label: "Practice Areas",
  },
  {
    href: "/sign-in",
    label: "Sign-in",
  },
];

export const instructorRoutes: RouteProps[] = [
  {
    href: "/contest",
    label: "Contests",
  },
  {
    href: "/administration/contests",
    label: "Administration",
  },
];

export const SupporterRoutes: RouteProps[] = [
  {
    href: "/contest",
    label: "Contests",
  },
  {
    href: "/administration/contests",
    label: "Contest Management",
  },
  {
    href: "/admin/manage-accounts",
    label: "Students Management",
  },
];


export const defaultEditorOptions: editor.IStandaloneEditorConstructionOptions =
  {
    formatOnPaste: true,
    formatOnType: true,
    showUnused: true,
    fontSize: 14,
    cursorStyle: "line",
    cursorSmoothCaretAnimation: "on",
    cursorBlinking: "smooth",
    cursorWidth: 1,
    cursorSurroundingLines: 1,
    multiCursorModifier: "ctrlCmd",
    scrollBeyondLastLine: true,
  };
