"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/prototype/app-shell";
import { HistoryDetailDrawer } from "@/components/prototype/history-detail-drawer";
import { ProtectedRoute } from "@/components/prototype/protected-route";
import { StatusBadge, SurfaceCard } from "@/components/prototype/ui";
import { usePrototype } from "@/components/providers/prototype-provider";
import { computeDashboardAnalytics } from "@/lib/health-analytics";
import { type HealthHistoryRecord, type RiskStatus } from "@/lib/prototype-data";
import { getHistoryByUserId } from "@/lib/prototype-storage";

type PeriodFilter = "all" | "30d" | "90d";
type StatusFilter = "all" | RiskStatus;
type TypeFilter = "all" | "onboarding" | "checkin";

function formatDate(lang: "bn" | "en", iso: string) {
  return new Date(iso).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function HistoryContent() {
  const { lang, user } = usePrototype();
  const [records, setRecords] = React.useState<HealthHistoryRecord[]>([]);
  const [period, setPeriod] = React.useState<PeriodFilter>("all");
  const [status, setStatus] = React.useState<StatusFilter>("all");
  const [type, setType] = React.useState<TypeFilter>("all");
  const [selected, setSelected] = React.useState<HealthHistoryRecord | null>(null);

  React.useEffect(() => {
    if (!user) {
      return;
    }

    const hydrate = () => {
      setRecords(getHistoryByUserId(user.id));
    };

    const onHistoryUpdated = (event: Event) => {
      const detail = (event as CustomEvent<{ userId?: string }>).detail;
      if (!detail?.userId || detail.userId === user.id) {
        hydrate();
      }
    };

    hydrate();
    window.addEventListener("shastho_history_updated", onHistoryUpdated as EventListener);
    return () => {
      window.removeEventListener("shastho_history_updated", onHistoryUpdated as EventListener);
    };
  }, [user]);

  if (!user) {
    return null;
  }

  const t = (bn: string, en: string) => (lang === "bn" ? bn : en);

  const now = Date.now();
  const filtered = records.filter((record) => {
    const recordTime = new Date(record.submittedAt).getTime();
    const byPeriod =
      period === "all"
        ? true
        : period === "30d"
          ? now - recordTime <= 30 * 24 * 60 * 60 * 1000
          : now - recordTime <= 90 * 24 * 60 * 60 * 1000;
    const byStatus = status === "all" ? true : record.derived.riskStatus === status;
    const byType = type === "all" ? true : record.type === type;
    return byPeriod && byStatus && byType;
  });

  const analytics = computeDashboardAnalytics(records);
  const riskLabel = {
    good: t("ভালো", "Good"),
    watch: t("মনোযোগ প্রয়োজন", "Watch"),
    consult: t("ডাক্তার দেখান", "Consult Doctor")
  } as const;

  const submissionLabelByStatus = {
    processing: {
      bn: "ইমেইল প্রসেসিং",
      en: "Email Processing",
      className: "border-sky-200 bg-sky-50 text-sky-800"
    },
    sent: {
      bn: "ইমেইল পাঠানো",
      en: "Email Sent",
      className: "border-emerald-200 bg-emerald-50 text-emerald-800"
    },
    failed: {
      bn: "ইমেইল ব্যর্থ",
      en: "Email Failed",
      className: "border-amber-200 bg-amber-50 text-amber-800"
    }
  } as const;

  return (
    <AppShell
      active="history"
      title={t("হেলথ হিস্টোরি", "Health History")}
      subtitle={t("সব অনবোর্ডিং ও চেক-ইন রেকর্ড", "All onboarding and check-in records")}
    >
      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <SurfaceCard className="rounded-3xl border-0 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <p className="mr-1 text-sm font-medium text-slate-700">{t("টাইপ", "Type")}</p>
              {(["all", "onboarding", "checkin"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setType(item)}
                  className={`rounded-full px-3 py-1 text-xs ${
                    type === item ? "bg-primary text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <p className="mr-1 text-sm font-medium text-slate-700">{t("সময়", "Range")}</p>
              {(["all", "30d", "90d"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPeriod(item)}
                  className={`rounded-full px-3 py-1 text-xs ${
                    period === item ? "bg-primary text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <p className="mr-1 text-sm font-medium text-slate-700">{t("স্ট্যাটাস", "Status")}</p>
              {(["all", "good", "watch", "consult"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setStatus(item)}
                  className={`rounded-full px-3 py-1 text-xs ${
                    status === item ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-3">
              {filtered.map((record) => (
                <button
                  type="button"
                  key={record.id}
                  onClick={() => setSelected(record)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-left transition hover:border-primary/30"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {record.type === "onboarding"
                        ? t("বেসলাইন অনবোর্ডিং", "Baseline Onboarding")
                        : t("পিরিয়ডিক চেক-ইন", "Periodic Check-in")}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(lang, record.submittedAt)} - BMI {record.derived.bmi}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={record.derived.riskStatus} label={riskLabel[record.derived.riskStatus]} />
                    {record.type === "checkin" ? (
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                          record.submission
                            ? submissionLabelByStatus[record.submission.emailStatus].className
                            : "border-slate-200 bg-slate-100 text-slate-700"
                        }`}
                      >
                        {record.submission
                          ? submissionLabelByStatus[record.submission.emailStatus][lang]
                          : t("লোকাল সেভ", "Local Save")}
                      </span>
                    ) : null}
                  </div>
                </button>
              ))}
              {filtered.length === 0 ? (
                <p className="text-sm text-slate-600">{t("কোনো রেকর্ড পাওয়া যায়নি", "No matching records")}</p>
              ) : null}
            </div>
          </SurfaceCard>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <SurfaceCard className="rounded-3xl border-0 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">{t("ট্রেন্ড সারাংশ", "Trend Summary")}</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">BMI</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{analytics.averages.bmi}</p>
                <p className="text-xs text-slate-500">Trend: {analytics.trends.bmi}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">{t("ঘুম", "Sleep")}</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{analytics.averages.sleep}</p>
                <p className="text-xs text-slate-500">Trend: {analytics.trends.sleep}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">{t("ব্যায়াম", "Exercise")}</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{analytics.averages.exercise}</p>
                <p className="text-xs text-slate-500">Trend: {analytics.trends.exercise}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">{t("উপসর্গ", "Symptoms")}</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{analytics.averages.symptoms}</p>
                <p className="text-xs text-slate-500">Trend: {analytics.trends.symptoms}</p>
              </div>
            </div>
          </SurfaceCard>
        </motion.section>
      </div>

      <HistoryDetailDrawer
        open={Boolean(selected)}
        record={selected}
        lang={lang}
        onClose={() => setSelected(null)}
      />
    </AppShell>
  );
}

export default function HistoryPage() {
  return (
    <ProtectedRoute>
      <HistoryContent />
    </ProtectedRoute>
  );
}
