"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CircleCheckBig, Loader2, TriangleAlert } from "lucide-react";
import { AppShell } from "@/components/prototype/app-shell";
import { ProtectedRoute } from "@/components/prototype/protected-route";
import { StatusBadge, SurfaceCard } from "@/components/prototype/ui";
import { Button } from "@/components/ui/button";
import { usePrototype } from "@/components/providers/prototype-provider";
import { type CheckinResult, type RiskStatus } from "@/lib/prototype-data";
import { readCheckinResultStore } from "@/lib/prototype-storage";
import { recommendDoctorsForSymptoms } from "@/lib/health-analytics";

function ResultContent() {
  const router = useRouter();
  const { lang } = usePrototype();
  const [result, setResult] = React.useState<CheckinResult | null>(null);

  React.useEffect(() => {
    const latest = readCheckinResultStore();
    if (!latest) {
      router.replace("/checkin");
      return;
    }
    setResult(latest);
  }, [router]);

  if (!result) {
    return null;
  }

  const riskLabels: Record<RiskStatus, { bn: string; en: string }> = {
    good: { bn: "ভালো", en: "Good" },
    watch: { bn: "মনোযোগ প্রয়োজন", en: "Watch" },
    consult: { bn: "ডাক্তার দেখান", en: "Consult Doctor" }
  };

  const guidanceByStatus: Record<RiskStatus, { bn: string; en: string }> = {
    good: {
      bn: "বর্তমান তথ্য অনুযায়ী জরুরি ঝুঁকি দেখা যাচ্ছে না। স্বাস্থ্যকর অভ্যাস চালিয়ে যান।",
      en: "No urgent risk is detected from current data. Continue healthy habits."
    },
    watch: {
      bn: "কিছু বিষয়ে নজর দেওয়া প্রয়োজন। ঘুম, ব্যায়াম ও নিয়মিত পর্যবেক্ষণ বাড়ান।",
      en: "Some areas need attention. Improve sleep, exercise, and regular monitoring."
    },
    consult: {
      bn: "উপসর্গ বিবেচনায় চিকিৎসকের পরামর্শ নেওয়া উচিত।",
      en: "Based on symptoms, consulting a doctor is recommended."
    }
  };

  const emailStatusLabel =
    result.webhookStatus === "failed"
      ? lang === "bn"
        ? "ইমেইল স্ট্যাটাস: ব্যর্থ"
        : "Email status: failed"
      : result.webhookStatus === "processing"
        ? lang === "bn"
          ? "ইমেইল স্ট্যাটাস: প্রসেসিং"
          : "Email status: processing"
        : lang === "bn"
          ? "ইমেইল স্ট্যাটাস: পাঠানো হয়েছে"
          : "Email status: sent";

  const doctors = recommendDoctorsForSymptoms(result.symptoms);

  return (
    <AppShell
      active="checkin"
      title={lang === "bn" ? "চেক-ইন ফলাফল" : "Check-in Result"}
      subtitle={lang === "bn" ? "লোকাল সেভ সম্পন্ন হয়েছে" : "Local save completed"}
    >
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <SurfaceCard className="rounded-3xl border-0 p-6 shadow-sm">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CircleCheckBig className="h-6 w-6" />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <StatusBadge status={result.riskStatus} label={riskLabels[result.riskStatus][lang]} />
            <p className="text-sm text-slate-600">BMI {result.bmi.toFixed(1)}</p>
            <p className="text-sm text-slate-600">
              {lang === "bn" ? "হেলথ স্কোর" : "Health Score"} {result.healthScore}
            </p>
            {result.requestId ? <p className="text-xs text-slate-500">#{result.requestId}</p> : null}
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            {guidanceByStatus[result.riskStatus][lang]}
          </p>

          <div
            className={`mt-4 rounded-2xl border p-4 text-sm ${
              result.webhookStatus === "failed"
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : result.webhookStatus === "processing"
                  ? "border-sky-200 bg-sky-50 text-sky-900"
                  : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            <p className="flex items-start gap-2 font-medium">
              {result.webhookStatus === "failed" ? (
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              ) : result.webhookStatus === "processing" ? (
                <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin" />
              ) : (
                <CircleCheckBig className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{emailStatusLabel}</span>
            </p>
            {result.webhookMessage ? <p className="mt-2 text-xs">{result.webhookMessage}</p> : null}
          </div>

          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-500">
              {lang === "bn" ? "উপসর্গ" : "Symptoms"}
            </p>
            <p className="mt-2 text-sm text-slate-700">
              {result.symptoms.length
                ? result.symptoms.join(", ")
                : lang === "bn"
                  ? "কোনো উপসর্গ উল্লেখ করা হয়নি"
                  : "No symptoms were provided"}
            </p>
          </div>

          {doctors.length ? (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="text-sm font-semibold text-slate-900">
                {lang === "bn" ? "সাজেস্টেড ডিপার্টমেন্ট/রেফারেন্স" : "Suggested Department/Reference"}
              </h3>
              <ul className="mt-2 space-y-2">
                {doctors.map((doctor) => (
                  <li key={doctor.id} className="text-sm text-slate-700">
                    {doctor.specialty} - {doctor.hospital}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/dashboard">{lang === "bn" ? "ড্যাশবোর্ডে ফিরে যান" : "Back to Dashboard"}</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/history">{lang === "bn" ? "হিস্টোরি দেখুন" : "View History"}</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/checkin">{lang === "bn" ? "আবার চেক-ইন" : "New Check-in"}</Link>
            </Button>
          </div>
        </SurfaceCard>
      </motion.section>
    </AppShell>
  );
}

export default function CheckinResultPage() {
  return (
    <ProtectedRoute>
      <ResultContent />
    </ProtectedRoute>
  );
}
