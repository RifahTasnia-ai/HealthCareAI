"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ClipboardCheck,
  History as HistoryIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Stethoscope,
  User
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { LanguageToggle } from "@/components/language-toggle";
import { usePrototype } from "@/components/providers/prototype-provider";
import { AppBackdrop, SidebarNavItem } from "@/components/prototype/ui";
import { Button } from "@/components/ui/button";

type ActiveKey = "dashboard" | "checkin" | "history" | "doctors" | "profile";

type AppShellProps = {
  active: ActiveKey;
  title: string;
  subtitle?: string;
  actionSlot?: React.ReactNode;
  children: React.ReactNode;
};

export function AppShell({
  active,
  title,
  subtitle,
  actionSlot,
  children
}: AppShellProps) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { lang, setLang, user, logout } = usePrototype();
  const labels = {
    dashboard: { bn: "ড্যাশবোর্ড", en: "Dashboard" },
    checkin: { bn: "চেক-ইন", en: "Check-in" },
    history: { bn: "হিস্টোরি", en: "History" },
    doctors: { bn: "ডাক্তার ডিরেক্টরি", en: "Doctor Directory" },
    profile: { bn: "প্রোফাইল", en: "Profile" },
    logout: { bn: "লগআউট", en: "Logout" }
  } as const;

  const handleLogout = () => {
    logout();
    router.push("/register");
  };

  const sidebarContent = (
    <>
      <div className="mb-6">
        <p className="text-lg font-bold tracking-tight text-white">HealthCareAI</p>
        <p className="mt-1 text-xs text-slate-300">
          {lang === "bn" ? "প্রোটোটাইপ ডেমো" : "Prototype Demo"}
        </p>
      </div>
      <nav className="space-y-2">
        <SidebarNavItem
          label={labels.dashboard[lang]}
          icon={LayoutDashboard}
          href="/dashboard"
          active={active === "dashboard"}
        />
        <SidebarNavItem
          label={labels.checkin[lang]}
          icon={ClipboardCheck}
          href="/checkin"
          active={active === "checkin"}
        />
        <SidebarNavItem
          label={labels.history[lang]}
          icon={HistoryIcon}
          href="/history"
          active={active === "history"}
        />
        <SidebarNavItem
          label={labels.doctors[lang]}
          icon={Stethoscope}
          href="/doctors"
          active={active === "doctors"}
        />
        <SidebarNavItem
          label={labels.profile[lang]}
          icon={User}
          href="/profile"
          active={active === "profile"}
        />
      </nav>
      <div className="mt-auto space-y-3">
        <div className="rounded-xl bg-white/5 p-3 text-xs text-slate-300">
          <p>{user?.fullName ?? "Rahim Uddin"}</p>
          <p className="mt-1">{user?.email ?? "rahim@example.com"}</p>
        </div>
        <SidebarNavItem
          label={labels.logout[lang]}
          icon={LogOut}
          onClick={handleLogout}
          danger
        />
      </div>
    </>
  );

  return (
    <AppBackdrop>
      <main className={`${lang === "bn" ? "bn" : "en"} min-h-screen bg-[#f7f5ef]`}>
        <div className="mx-auto flex w-full max-w-[1500px] gap-5 px-4 py-5 sm:px-6 lg:px-8">
          <aside className="hidden w-72 shrink-0 flex-col rounded-3xl bg-slate-900 p-5 shadow-card lg:flex">
            {sidebarContent}
          </aside>

          <section className="min-w-0 flex-1">
            <header className="mb-5 rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="inline-flex rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700">
                    {lang === "bn" ? "প্রোটোটাইপ ডেমো" : "Prototype Demo"}
                  </p>
                  <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {title}
                  </h1>
                  {subtitle ? <p className="mt-1 text-sm text-slate-600">{subtitle}</p> : null}
                </div>
                <div className="flex items-center gap-2">
                  {actionSlot}
                  <LanguageToggle lang={lang} onToggle={setLang} />
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleLogout}
                    className="h-9 lg:hidden"
                    aria-label={labels.logout[lang]}
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="icon"
                    size="icon"
                    className="h-9 w-9 lg:hidden"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    aria-label="Toggle navigation menu"
                  >
                    <Menu className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </header>

            {children}
          </section>
        </div>

        <AnimatePresence>
          {mobileOpen ? (
            <>
              <motion.button
                className="fixed inset-0 z-40 bg-black/30 lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                aria-label="Close mobile menu"
                onClick={() => setMobileOpen(false)}
              />
              <motion.aside
                className="fixed left-4 top-4 z-50 flex w-[min(86vw,18rem)] flex-col rounded-3xl bg-slate-900 p-4 shadow-card lg:hidden"
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                {sidebarContent}
              </motion.aside>
            </>
          ) : null}
        </AnimatePresence>
      </main>
    </AppBackdrop>
  );
}
