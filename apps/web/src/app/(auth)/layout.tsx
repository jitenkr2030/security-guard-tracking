"use client";

import { useRouter } from "next/navigation";
import { db } from "@/lib/instant";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, isLoading } = db.useAuth();

  if (isLoading) return null;

  if (user) {
    router.replace("/overview");
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      {children}
    </div>
  );
}
