import { isAuthenticatedNextjs } from "@convex-dev/auth/nextjs/server";
import { redirect } from "next/navigation";
import { AppClientLayout } from "./app-client-layout";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const isAuth = await isAuthenticatedNextjs();

  if (!isAuth) {
    redirect("/login");
  }

  return <AppClientLayout>{children}</AppClientLayout>;
}
