"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { PageLoader } from "@/components/loader";
import { useAuth } from "@/components/auth-provider";
import { isAdminUser } from "@/lib/auth";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const allowed = isAdminUser(user);

  useEffect(() => {
    if (ready && !allowed) {
      router.replace("/login");
    }
  }, [ready, allowed, router]);

  if (!ready || !allowed) {
    return <PageLoader label="Checking admin access..." />;
  }

  return <AdminShell>{children}</AdminShell>;
}
