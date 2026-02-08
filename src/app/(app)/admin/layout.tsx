import { isAuthenticatedNextjs } from "@convex-dev/auth/nextjs/server";
import { redirect } from "next/navigation";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/../convex/_generated/api";
import { convexAuthNextjsToken } from "@convex-dev/auth/nextjs/server";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const isAuth = await isAuthenticatedNextjs();

    if (!isAuth) {
        redirect("/login");
    }

    const token = await convexAuthNextjsToken();
    const user = await fetchQuery(api.users.currentUser, {}, { token: token ?? undefined });

    if (user?.role !== "admin") {
        redirect("/dashboard");
    }

    return <>{children}</>;
}
