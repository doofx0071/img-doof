import {
  LayoutDashboard,
  Upload,
  BarChart3,
  ImageIcon,
  Users,
  Settings,
  LucideIcon
} from "lucide-react";

type Submenu = {
  href: string;
  label: string;
  active?: boolean;
};

type Menu = {
  href: string;
  label: string;
  active?: boolean;
  icon: LucideIcon;
  submenus: Submenu[];
};

type Group = {
  groupLabel: string;
  menus: Menu[];
};

export function getMenuList(pathname: string, role?: string): Group[] {
  const menuList: Group[] = [
    {
      groupLabel: "Platform",
      menus: [
        {
          href: "/dashboard",
          label: "Dashboard",
          active: pathname === "/dashboard",
          icon: LayoutDashboard,
          submenus: []
        },
        {
          href: "/",
          label: "Upload",
          active: pathname === "/",
          icon: Upload,
          submenus: []
        }
      ]
    }
  ];

  if (role === "admin") {
    menuList.push({
      groupLabel: "Admin Panel",
      menus: [
        {
          href: "/admin",
          label: "Overview",
          active: pathname === "/admin" && !pathname.includes("tab="),
          icon: BarChart3,
          submenus: []
        },
        {
          href: "/admin?tab=images",
          label: "All Images",
          active: pathname === "/admin" && pathname.includes("tab=images"),
          icon: ImageIcon,
          submenus: []
        },
        {
          href: "/admin?tab=users",
          label: "Users",
          active: pathname === "/admin" && pathname.includes("tab=users"),
          icon: Users,
          submenus: []
        },
        {
          href: "/admin?tab=settings",
          label: "Settings",
          active: pathname === "/admin" && pathname.includes("tab=settings"),
          icon: Settings,
          submenus: []
        }
      ]
    });
  }

  return menuList;
}
