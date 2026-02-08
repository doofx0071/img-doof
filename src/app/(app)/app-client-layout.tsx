"use client";

import AdminPanelLayout from "@/components/admin-panel/admin-panel-layout";
import { Navbar } from "@/components/admin-panel/navbar";
import { usePathname } from "next/navigation";

export function AppClientLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    const getTitle = () => {
        if (pathname.startsWith("/admin")) return "Admin Panel";
        if (pathname.startsWith("/dashboard")) return "Dashboard";
        if (pathname === "/") return "Upload";
        return "UpFlare";
    };

    return (
        <AdminPanelLayout>
            <Navbar title={getTitle()} />
            <div>
                {children}
            </div>
        </AdminPanelLayout>
    );
}
