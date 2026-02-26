"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ChevronLeft, ShieldCheck } from "lucide-react";
import { LanguageToggle } from "@/components/language-toggle";
import { Button } from "@/components/ui/button";
import type { Language, RiskStatus } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

type SurfaceCardProps = {
  children: ReactNode;
  className?: string;
};

type AppTopBarProps = {
  brand: string;
  lang: Language;
  onLangChange: (lang: Language) => void;
  rightSlot?: ReactNode;
  backHref?: string;
  backLabel?: string;
};

type StatusBadgeProps = {
  status: RiskStatus;
  label: string;
  className?: string;
};

export function AppBackdrop({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-8rem] h-80 w-[42rem] -translate-x-1/2 rounded-full bg-sky-100/70 blur-3xl" />
        <div className="absolute right-[-10rem] top-[28%] h-72 w-72 rounded-full bg-teal-100/60 blur-3xl" />
      </div>
      {children}
    </div>
  );
}

export function AppTopBar({
  brand,
  lang,
  onLangChange,
  rightSlot,
  backHref = "/",
  backLabel
}: AppTopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            {backLabel ?? "Back"}
          </Link>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <p className="text-sm font-semibold tracking-tight text-slate-900 sm:text-base">{brand}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {rightSlot}
          <LanguageToggle lang={lang} onToggle={onLangChange} />
        </div>
      </div>
    </header>
  );
}

export function SurfaceCard({ children, className }: SurfaceCardProps) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card",
        className
      )}
    >
      {children}
    </section>
  );
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const styles: Record<RiskStatus, string> = {
    good: "border-emerald-200 bg-emerald-50 text-emerald-700",
    watch: "border-amber-200 bg-amber-50 text-amber-700",
    consult: "border-rose-200 bg-rose-50 text-rose-700"
  };

  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold", styles[status], className)}>
      {label}
    </span>
  );
}

export function AppSectionTitle({
  title,
  description,
  action
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        {description ? <p className="mt-1 text-sm text-slate-600">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function QuickActionLink({
  href,
  label,
  variant = "primary"
}: {
  href: string;
  label: string;
  variant?: "primary" | "secondary" | "ghost";
}) {
  return (
    <Button asChild variant={variant} className="w-full justify-center sm:w-auto">
      <Link href={href}>{label}</Link>
    </Button>
  );
}

export function SidebarNavItem({
  label,
  icon: Icon,
  active = false,
  href,
  onClick,
  danger = false
}: {
  label: string;
  icon: LucideIcon;
  active?: boolean;
  href?: string;
  onClick?: () => void;
  danger?: boolean;
}) {
  const classes = cn(
    "group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
    active
      ? "bg-white/10 text-white"
      : danger
        ? "text-rose-200 hover:bg-rose-500/10 hover:text-rose-100"
        : "text-slate-300 hover:bg-white/5 hover:text-white"
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        <Icon className="h-4 w-4" />
        <span>{label}</span>
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={classes}>
      <Icon className="h-4 w-4" />
      <span>{label}</span>
    </button>
  );
}

export function MetricWidget({
  label,
  value,
  tone,
  helper
}: {
  label: string;
  value: string;
  tone: "pink" | "yellow" | "green" | "blue";
  helper?: string;
}) {
  const toneMap = {
    pink: "border-pink-200 bg-pink-50 text-pink-700",
    yellow: "border-amber-200 bg-amber-50 text-amber-700",
    green: "border-emerald-200 bg-emerald-50 text-emerald-700",
    blue: "border-sky-200 bg-sky-50 text-sky-700"
  } as const;

  return (
    <div className={cn("rounded-2xl border p-4 shadow-sm", toneMap[tone])}>
      <p className="text-xs font-medium">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
      {helper ? <p className="mt-1 text-xs opacity-80">{helper}</p> : null}
    </div>
  );
}
