"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Users } from "lucide-react";
import { AppBackdrop, AppTopBar, SurfaceCard } from "@/components/prototype/ui";
import { usePrototype } from "@/components/providers/prototype-provider";

const members = [
  {
    name: "Md Mobasher Hossen Mithu",
    role: { bn: "টিম মেম্বার", en: "Team Member" },
    contribution: {
      bn: "প্রজেক্ট সাপোর্ট ও টিম কোলাবোরেশন",
      en: "Project support and collaboration"
    }
  },
  {
    name: "Nahid Alom",
    role: { bn: "টিম মেম্বার", en: "Team Member" },
    contribution: {
      bn: "প্রজেক্ট সাপোর্ট ও টিম কোলাবোরেশন",
      en: "Project support and collaboration"
    }
  },
  {
    name: "Mahmud Sadik",
    role: { bn: "টিম মেম্বার", en: "Team Member" },
    contribution: {
      bn: "প্রজেক্ট সাপোর্ট ও টিম কোলাবোরেশন",
      en: "Project support and collaboration"
    }
  },
  {
    name: "Fathema Jannat",
    role: { bn: "টিম মেম্বার", en: "Team Member" },
    contribution: {
      bn: "প্রজেক্ট সাপোর্ট ও টিম কোলাবোরেশন",
      en: "Project support and collaboration"
    }
  },
  {
    name: "Faisal Al Arju",
    role: { bn: "টিম মেম্বার", en: "Team Member" },
    contribution: {
      bn: "প্রজেক্ট সাপোর্ট ও টিম কোলাবোরেশন",
      en: "Project support and collaboration"
    }
  }
];

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function TeamPage() {
  const { lang, setLang } = usePrototype();

  return (
    <AppBackdrop>
      <main className={lang === "bn" ? "bn" : "en"}>
        <AppTopBar
          brand="HealthCareAI"
          lang={lang}
          onLangChange={setLang}
          backHref="/"
          backLabel={lang === "bn" ? "হোমে ফিরে যান" : "Back to Home"}
        />

        <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 md:py-12 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <p className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
              <Users className="h-3.5 w-3.5" />
              {lang === "bn" ? "টিম প্রোফাইল" : "Team Profile"}
            </p>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              {lang === "bn" ? "টিম পরিচিতি" : "Meet the Team"}
            </h1>
            <p className="mt-3 max-w-3xl text-slate-600">
              {lang === "bn"
                ? "এই প্ল্যাটফর্মটি একটি সহযোগিতামূলক টিমের কাজ, যেখানে স্বাস্থ্যসেবা-ভিত্তিক একটি কার্যকর সমাধান তৈরিতে সবাই একসাথে কাজ করছে।"
                : "This platform is built through collaborative teamwork to create a practical health-focused solution."}
            </p>
          </motion.div>

          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.03 }}
            className="mt-8"
          >
            <SurfaceCard className="rounded-3xl border-0 bg-gradient-to-br from-white to-sky-50/80 p-7 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sky-700">
                {lang === "bn" ? "টিম লিড" : "Team Lead"}
              </p>
              <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="relative h-24 w-24 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                  <Image
                    src="/team/Maruf-Islam.jpg"
                    alt="Maruf Islam"
                    fill
                    sizes="96px"
                    className="object-cover"
                    priority
                  />
                </div>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900">Maruf Islam</h2>
                  <p className="mt-1 text-sm font-medium text-sky-700">
                    {lang === "bn" ? "প্রজেক্ট লিডার" : "Project Leader"}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    {lang === "bn"
                      ? "প্রজেক্টের পরিকল্পনা, সমন্বয় এবং বাস্তবায়নে নেতৃত্ব দিচ্ছেন।"
                      : "Leading the project planning, coordination, and execution."}
                  </p>
                </div>
              </div>
            </SurfaceCard>
          </motion.section>

          <section className="mt-8">
            <h3 className="text-xl font-semibold text-slate-900">
              {lang === "bn" ? "কোর টিম মেম্বারস" : "Core Team Members"}
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {members.map((member, index) => (
                <motion.article
                  key={member.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 + index * 0.02 }}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-sm font-semibold text-slate-700">
                    {initials(member.name)}
                  </div>
                  <h4 className="mt-4 text-base font-semibold text-slate-900">{member.name}</h4>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.1em] text-sky-700">
                    {member.role[lang]}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">{member.contribution[lang]}</p>
                </motion.article>
              ))}
            </div>
          </section>

          <section className="mt-8">
            <SurfaceCard className="rounded-3xl border-0 bg-slate-900 p-6 text-slate-100 shadow-sm">
              <h3 className="text-xl font-semibold">
                {lang === "bn" ? "কোলাবোরেশন ও মিশন" : "Collaboration & Mission"}
              </h3>
              <p className="mt-3 text-sm text-slate-300">
                {lang === "bn"
                  ? "HealthCareAI টিম একটি নির্ভরযোগ্য, ব্যবহারবান্ধব এবং ডেটা-চালিত স্বাস্থ্য প্ল্যাটফর্ম গঠনে কাজ করছে, যাতে স্থানীয় পর্যায়ে নিয়মিত স্বাস্থ্য পর্যবেক্ষণ আরও সহজ হয়।"
                  : "The HealthCareAI team is building a reliable, user-friendly, and data-driven health platform to make periodic health monitoring easier at a local level."}
              </p>
            </SurfaceCard>
          </section>
        </section>
      </main>
    </AppBackdrop>
  );
}
