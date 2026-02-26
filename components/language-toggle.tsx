"use client";

import { Button } from "@/components/ui/button";

type Language = "bn" | "en";

type LanguageToggleProps = {
  lang: Language;
  onToggle: (lang: Language) => void;
};

export function LanguageToggle({ lang, onToggle }: LanguageToggleProps) {
  return (
    <div className="inline-flex items-center rounded-full border border-slate-300 bg-white p-1 shadow-sm">
      <Button
        variant={lang === "bn" ? "primary" : "ghost"}
        size="sm"
        onClick={() => onToggle("bn")}
        aria-label="Switch to Bangla"
        className="h-8 rounded-full px-3 text-xs"
      >
        BN
      </Button>
      <Button
        variant={lang === "en" ? "primary" : "ghost"}
        size="sm"
        onClick={() => onToggle("en")}
        aria-label="Switch to English"
        className="h-8 rounded-full px-3 text-xs"
      >
        EN
      </Button>
    </div>
  );
}
