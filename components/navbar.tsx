"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { LanguageToggle } from "@/components/language-toggle";
import { cn } from "@/lib/utils";

type Language = "bn" | "en";

type NavItem = {
  label: string;
  href: string;
};

type NavbarProps = {
  brand: string;
  navItems: NavItem[];
  lang: Language;
  onLangChange: (lang: Language) => void;
  ctaLabel: string;
};

export function Navbar({ brand, navItems, lang, onLangChange, ctaLabel }: NavbarProps) {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    if (!isOpen) {
      return;
    }
    const onEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [isOpen]);

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6">
      <div
        className={cn(
          "mx-auto flex w-full max-w-7xl items-center justify-between rounded-2xl border border-slate-200/70 px-4 py-3 transition-all duration-200",
          isScrolled ? "bg-white/90 shadow-card backdrop-blur-xl" : "bg-white/70 backdrop-blur-md"
        )}
      >
        <Link href="#home" className="text-base font-bold tracking-tight text-primary" aria-label="Go to Home">
          {brand}
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-700 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageToggle lang={lang} onToggle={onLangChange} />
          <Button asChild size="sm" className="h-9 rounded-full">
            <Link href="/register">{ctaLabel}</Link>
          </Button>
        </div>

        <div className="md:hidden">
          <Button
            variant="icon"
            size="icon"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={isOpen}
            aria-controls="mobile-nav-drawer"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen ? (
          <>
            <motion.button
              aria-label="Close menu overlay"
              className="fixed inset-0 z-40 bg-slate-900/30 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              id="mobile-nav-drawer"
              className="fixed right-3 top-[4.7rem] z-50 w-[min(92vw,22rem)] rounded-2xl border border-slate-200 bg-white p-5 shadow-card md:hidden"
              initial={{ y: -8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -8, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={() => setIsOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
                <LanguageToggle lang={lang} onToggle={onLangChange} />
                <Button asChild size="sm" className="h-9 rounded-full">
                  <Link href="/register">{ctaLabel}</Link>
                </Button>
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
