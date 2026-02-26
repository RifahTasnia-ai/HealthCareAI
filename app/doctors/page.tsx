"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/prototype/app-shell";
import { ProtectedRoute } from "@/components/prototype/protected-route";
import { SurfaceCard } from "@/components/prototype/ui";
import { usePrototype } from "@/components/providers/prototype-provider";
import { sylhetDoctorsSeed } from "@/data/sylhet-doctors";
import { recommendDoctorsForSymptoms, splitCommaSeparatedText } from "@/lib/health-analytics";
import { getHistoryByUserId } from "@/lib/prototype-storage";

function DoctorsContent() {
  const { lang, user } = usePrototype();
  const [query, setQuery] = React.useState("");
  const [specialty, setSpecialty] = React.useState("all");
  const [hospital, setHospital] = React.useState("all");
  const [department, setDepartment] = React.useState("all");

  if (!user) {
    return null;
  }

  const records = getHistoryByUserId(user.id);
  const latest = records[0];
  const symptomText = latest?.measurements.symptomsText || latest?.symptoms?.join(", ") || "";
  const symptoms = splitCommaSeparatedText(symptomText);
  const recommended = recommendDoctorsForSymptoms(symptoms, sylhetDoctorsSeed);

  const specialties = Array.from(new Set(sylhetDoctorsSeed.map((doc) => doc.specialty)));
  const hospitals = Array.from(new Set(sylhetDoctorsSeed.map((doc) => doc.hospital)));
  const departments = Array.from(new Set(sylhetDoctorsSeed.map((doc) => doc.department)));

  const filtered = sylhetDoctorsSeed.filter((doctor) => {
    const bySpecialty = specialty === "all" ? true : doctor.specialty === specialty;
    const byHospital = hospital === "all" ? true : doctor.hospital === hospital;
    const byDepartment = department === "all" ? true : doctor.department === department;

    const normalizedQuery = query.trim().toLowerCase();
    const byQuery =
      normalizedQuery.length === 0
        ? true
        : doctor.specialty.toLowerCase().includes(normalizedQuery) ||
          doctor.hospital.toLowerCase().includes(normalizedQuery) ||
          doctor.department.toLowerCase().includes(normalizedQuery) ||
          doctor.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery));

    return bySpecialty && byHospital && byDepartment && byQuery;
  });

  return (
    <AppShell
      active="doctors"
      title={lang === "bn" ? "সিলেট ডাক্তার ডিরেক্টরি" : "Sylhet Doctor Directory"}
      subtitle={
        lang === "bn"
          ? "স্পেশালটি, হাসপাতাল, ডিপার্টমেন্ট ও উপসর্গ-ভিত্তিক ব্রাউজ"
          : "Browse by specialty, hospital, department, and symptom keywords"
      }
    >
      <div className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <SurfaceCard className="rounded-3xl border-0 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">
              {lang === "bn" ? "রেকমেন্ডেশন প্লেসহোল্ডার" : "Recommendation Placeholder"}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {lang === "bn"
                ? "সর্বশেষ উপসর্গ থেকে সম্ভাব্য স্পেশালটি/হাসপাতাল রেফারেন্স প্রস্তুত করা হয়েছে।"
                : "Potential specialty/hospital references are derived from your latest symptom text."}
            </p>

            <div className="mt-3 space-y-2">
              {recommended.length ? (
                recommended.map((doctor) => (
                  <article key={doctor.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-sm font-semibold text-slate-900">{doctor.specialty}</p>
                    <p className="text-xs text-slate-600">{doctor.department}</p>
                    <p className="text-xs text-slate-600">{doctor.hospital}</p>
                    <p className="mt-2 text-[11px] uppercase tracking-wide text-slate-500">
                      {lang === "bn" ? "Placeholder Entry" : "Placeholder Entry"}
                    </p>
                  </article>
                ))
              ) : (
                <p className="text-sm text-slate-600">
                  {lang === "bn"
                    ? "বর্তমান উপসর্গ থেকে কোনো রেফারেন্স পাওয়া যায়নি"
                    : "No recommendation candidate from current symptoms"}
                </p>
              )}
            </div>
          </SurfaceCard>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <SurfaceCard className="rounded-3xl border-0 shadow-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={
                  lang === "bn"
                    ? "উপসর্গ/স্পেশালটি/হাসপাতাল সার্চ করুন"
                    : "Search symptom keyword/specialty/hospital"
                }
                className="h-11 rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring sm:col-span-2"
              />

              <select
                value={specialty}
                onChange={(event) => setSpecialty(event.target.value)}
                className="h-11 rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="all">{lang === "bn" ? "সব স্পেশালটি" : "All Specialties"}</option>
                {specialties.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={hospital}
                onChange={(event) => setHospital(event.target.value)}
                className="h-11 rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="all">{lang === "bn" ? "সব হাসপাতাল" : "All Hospitals"}</option>
                {hospitals.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={department}
                onChange={(event) => setDepartment(event.target.value)}
                className="h-11 rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring sm:col-span-2"
              >
                <option value="all">{lang === "bn" ? "সব ডিপার্টমেন্ট" : "All Departments"}</option>
                {departments.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 space-y-3">
              {filtered.map((doctor) => (
                <article key={doctor.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-slate-900">{doctor.specialty}</p>
                  <p className="mt-1 text-xs text-slate-600">{doctor.department}</p>
                  <p className="mt-1 text-xs text-slate-600">{doctor.hospital}</p>
                  <p className="mt-2 text-[11px] text-slate-500">{doctor.sourceNote}</p>
                </article>
              ))}
            </div>
          </SurfaceCard>
        </motion.section>
      </div>
    </AppShell>
  );
}

export default function DoctorsPage() {
  return (
    <ProtectedRoute>
      <DoctorsContent />
    </ProtectedRoute>
  );
}
