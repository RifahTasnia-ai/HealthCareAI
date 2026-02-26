"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CalendarCheck2, HeartPulse, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionContainer } from "@/components/section-container";

type HeroProps = {
  headline: string;
  subheadline: string;
  primaryCta: string;
  secondaryCta: string;
  tertiaryCta: string;
  secondaryHref?: string;
};

export function Hero({
  headline,
  subheadline,
  primaryCta,
  secondaryCta,
  tertiaryCta,
  secondaryHref = "/checkin"
}: HeroProps) {
  return (
    <SectionContainer id="home" className="pt-10 md:pt-16">
      <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="max-w-2xl"
        >
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Trust-first preventive care
          </p>
          <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight text-slate-900 md:text-5xl">
            {headline}
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-slate-600 md:text-lg">{subheadline}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href="/register">
                {primaryCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href={secondaryHref}>{secondaryCta}</Link>
            </Button>
            <Button asChild variant="ghost" size="lg">
              <Link href="#how">{tertiaryCta}</Link>
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.03 }}
          className="relative"
        >
          <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-tr from-sky-100/60 to-teal-100/50 blur-2xl" />
          <div className="rounded-[1.6rem] border border-slate-200 bg-white p-5 shadow-card sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900">30-Day Check-in Snapshot</p>
              <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">Prototype</span>
            </div>
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-800">
                  <HeartPulse className="h-4 w-4 text-teal-600" />
                  Symptom check
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-white px-2.5 py-1 text-xs text-slate-700 shadow-sm">No fever</span>
                  <span className="rounded-full bg-white px-2.5 py-1 text-xs text-slate-700 shadow-sm">Mild fatigue</span>
                  <span className="rounded-full bg-white px-2.5 py-1 text-xs text-slate-700 shadow-sm">Sleep tracked</span>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 p-4">
                  <p className="text-xs font-medium text-slate-500">BMI</p>
                  <p className="mt-1 text-2xl font-bold text-primary">23.4</p>
                  <p className="mt-1 text-xs text-slate-500">Normal range</p>
                </div>
                <div className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <CalendarCheck2 className="h-4 w-4 text-primary" />
                    Next reminder
                  </div>
                  <p className="mt-1 text-xl font-semibold text-slate-900">30 days</p>
                  <p className="mt-1 text-xs text-slate-500">Email-scheduled follow-up</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </SectionContainer>
  );
}
