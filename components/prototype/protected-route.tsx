"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { usePrototype } from "@/components/providers/prototype-provider";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isReady, isLoggedIn } = usePrototype();

  React.useEffect(() => {
    if (isReady && !isLoggedIn) {
      router.replace("/register");
    }
  }, [isReady, isLoggedIn, router]);

  if (!isReady || !isLoggedIn) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm text-slate-600 shadow-sm">
          Loading session...
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
