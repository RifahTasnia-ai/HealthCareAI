"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, ChevronRight, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/prototype/app-shell";
import { ProtectedRoute } from "@/components/prototype/protected-route";
import { MetricWidget, StatusBadge, SurfaceCard } from "@/components/prototype/ui";
import { Button } from "@/components/ui/button";
import { usePrototype } from "@/components/providers/prototype-provider";
import {
  type AiJobStatusRecord,
  type CheckinResult,
  type HealthHistoryRecord,
  type TrendDirection
} from "@/lib/prototype-data";
import {
  buildFuturePayloadPreview,
  computeDashboardAnalytics,
  recommendDoctorsForSymptoms
} from "@/lib/health-analytics";
import {
  findUserById,
  getHistoryByUserId,
  getLatestAiJobStatusForUser,
  readCheckinResultStore
} from "@/lib/prototype-storage";

function formatDate(lang: "bn" | "en", iso: string) {
  return new Date(iso).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function trendLabel(lang: "bn" | "en", trend: TrendDirection) {
  if (trend === "up") {
    return lang === "bn" ? "ঊর্ধ্বমুখী" : "Up";
  }
  if (trend === "down") {
    return lang === "bn" ? "নিম্নমুখী" : "Down";
  }
  return lang === "bn" ? "স্থিতিশীল" : "Stable";
}

function DashboardContent() {
  const { lang, user } = usePrototype();
  const [records, setRecords] = React.useState<HealthHistoryRecord[]>([]);
  const [latestResult, setLatestResult] = React.useState<CheckinResult | null>(null);
  const [latestAiStatus, setLatestAiStatus] = React.useState<AiJobStatusRecord | null>(null);

  React.useEffect(() => {
    if (!user) {
      return;
    }

    const hydrate = () => {
      setRecords(getHistoryByUserId(user.id));
      setLatestResult(readCheckinResultStore());
      setLatestAiStatus(getLatestAiJobStatusForUser(user.id));
    };

    const onHistoryUpdated = (event: Event) => {
      const detail = (event as CustomEvent<{ userId?: string }>).detail;
      if (!detail?.userId || detail.userId === user.id) {
        hydrate();
      }
    };

    const onResultUpdated = () => {
      setLatestResult(readCheckinResultStore());
    };

    const onAiStatusUpdated = () => {
      setLatestAiStatus(getLatestAiJobStatusForUser(user.id));
    };

    hydrate();
    window.addEventListener("shastho_history_updated", onHistoryUpdated as EventListener);
    window.addEventListener("shastho_checkin_result_updated", onResultUpdated);
    window.addEventListener("shastho_ai_status_updated", onAiStatusUpdated);

    return () => {
      window.removeEventListener("shastho_history_updated", onHistoryUpdated as EventListener);
      window.removeEventListener("shastho_checkin_result_updated", onResultUpdated);
      window.removeEventListener("shastho_ai_status_updated", onAiStatusUpdated);
    };
  }, [user]);

  if (!user) {
    return null;
  }

  const t = (bn: string, en: string) => (lang === "bn" ? bn : en);

  const analytics = computeDashboardAnalytics(records);
  const storedUser = findUserById(user.id);
  const payloadPreview = buildFuturePayloadPreview(user, records);
  const suggestions = recommendDoctorsForSymptoms(analytics.latest?.symptoms ?? []);

  const daysLeft = storedUser
    ? Math.max(
        0,
        Math.ceil((new Date(storedUser.nextCheckinAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      )
    : 30;

  const completionScore = Math.round(
    ((user.fullName ? 1 : 0) +
      (user.email ? 1 : 0) +
      (user.ageGroup ? 1 : 0) +
      (user.district ? 1 : 0) +
      (storedUser?.onboardingCompleted ? 1 : 0)) *
      20
  );

  const greeting =
    lang === "bn"
      ? `সুপ্রভাত, ${user.fullName.split(" ")[0] ?? user.fullName}`
      : `Good morning, ${user.fullName.split(" ")[0] ?? user.fullName}`;

  const riskLabels = {
    good: { bn: "ভালো", en: "Good" },
    watch: { bn: "মনোযোগ প্রয়োজন", en: "Watch" },
    consult: { bn: "ডাক্তার দেখান", en: "Consult Doctor" }
  } as const;

  const latestCheckinSubmission = records.find(
    (record) => record.type === "checkin" && Boolean(record.submission)
  )?.submission;
  const emailStatus =
    latestCheckinSubmission?.emailStatus ?? latestAiStatus?.status ?? latestResult?.webhookStatus;
  const emailStatusMessage =
    latestCheckinSubmission?.webhookMessage ?? latestAiStatus?.message ?? latestResult?.webhookMessage;
  const emailStatusRequestId =
    latestCheckinSubmission?.requestId ?? latestAiStatus?.requestId ?? latestResult?.requestId;

  const emailStatusStyle =
    emailStatus === "failed"
      ? "border-amber-200 bg-amber-50 text-amber-900"
      : emailStatus === "processing"
        ? "border-sky-200 bg-sky-50 text-sky-900"
        : emailStatus === "sent"
          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
          : "border-slate-200 bg-slate-50 text-slate-700";

  const emailStatusLabel =
    emailStatus === "failed"
      ? t("ইমেইল স্ট্যাটাস: ব্যর্থ", "Email status: failed")
      : emailStatus === "processing"
        ? t("ইমেইল স্ট্যাটাস: প্রসেসিং", "Email status: processing")
        : emailStatus === "sent"
          ? t("ইমেইল স্ট্যাটাস: পাঠানো হয়েছে", "Email status: sent")
          : t("ইমেইল স্ট্যাটাস: অপেক্ষমান", "Email status: pending");

  const changeLabel =
    analytics.changeVsPrevious === "improved"
      ? t("উন্নতি হয়েছে", "Improved")
      : analytics.changeVsPrevious === "worse"
        ? t("কমেছে", "Declined")
        : t("স্থিতিশীল", "Stable");

  return (
    <AppShell
      active="dashboard"
      title={greeting}
      subtitle={t(
        "স্বাস্থ্য স্ট্যাটাস, ট্রেন্ড, রিমাইন্ডার এবং দ্রুত অ্যাকশন এক জায়গায়",
        "View health status, trends, reminders, and quick actions in one place"
      )}
      actionSlot={
        <Button asChild className="hidden h-10 sm:inline-flex">
          <Link href="/checkin">{t("চেক-ইন শুরু করুন", "Start Check-in")}</Link>
        </Button>
      }
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricWidget
          label={t("পরবর্তী চেক-ইন", "Next Check-in")}
          value={lang === "bn" ? `${daysLeft} দিন বাকি` : `${daysLeft} days left`}
          helper={storedUser ? formatDate(lang, storedUser.nextCheckinAt) : "-"}
          tone="blue"
        />
        <MetricWidget
          label={t("প্রোফাইল সম্পূর্ণতা", "Profile Completeness")}
          value={`${completionScore}%`}
          tone="green"
        />
        <MetricWidget
          label={t("হেলথ স্কোর", "Health Score")}
          value={`${analytics.healthScore}`}
          helper={riskLabels[analytics.riskStatus][lang]}
          tone={
            analytics.riskStatus === "good"
              ? "green"
              : analytics.riskStatus === "watch"
                ? "yellow"
                : "pink"
          }
        />
        <MetricWidget
          label={t("ওয়াচ ফ্ল্যাগ", "Watch Flags")}
          value={`${analytics.riskFlagCount}`}
          tone={analytics.riskFlagCount > 1 ? "pink" : "yellow"}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <SurfaceCard className="rounded-3xl border-0 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900">{t("সর্বশেষ স্বাস্থ্য সারাংশ", "Latest Health Snapshot")}</h2>
              <StatusBadge status={analytics.riskStatus} label={riskLabels[analytics.riskStatus][lang]} />
            </div>

            {analytics.latest ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">BMI</p>
                  <p className="mt-1 text-xl font-semibold text-slate-900">{analytics.latest.derived.bmi}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">{t("ঘুম", "Sleep")}</p>
                  <p className="mt-1 text-xl font-semibold text-slate-900">{analytics.latest.measurements.sleepHours}h</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">{t("ব্যায়াম", "Exercise")}</p>
                  <p className="mt-1 text-xl font-semibold text-slate-900">{analytics.latest.measurements.exerciseDays}/7</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">{t("উপসর্গ", "Symptoms")}</p>
                  <p className="mt-1 text-xl font-semibold text-slate-900">{analytics.latest.symptoms.length}</p>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-600">{t("এখনও কোনো রেকর্ড নেই। অনবোর্ডিং সম্পন্ন করুন।", "No records yet. Complete onboarding first.")}</p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild size="sm">
                <Link href="/checkin">{t("চেক-ইন শুরু করুন", "Start Check-in")}</Link>
              </Button>
              <Button asChild size="sm" variant="secondary">
                <Link href="/history">{t("হিস্টোরি দেখুন", "View History")}</Link>
              </Button>
              <Button asChild size="sm" variant="ghost">
                <Link href="/profile">{t("প্রোফাইল আপডেট", "Update Profile")}</Link>
              </Button>
            </div>
          </SurfaceCard>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <SurfaceCard className="rounded-3xl border-0 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">{t("ট্রেন্ড ও পরিবর্তন", "Trends & Changes")}</h2>
            <p className="mt-2 text-sm text-slate-600">
              {t("আগের রেকর্ডের তুলনায়", "Compared to previous record")}: {changeLabel}
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">BMI</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{trendLabel(lang, analytics.trends.bmi)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">{t("ঘুম", "Sleep")}</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{trendLabel(lang, analytics.trends.sleep)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">{t("ব্যায়াম", "Exercise")}</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{trendLabel(lang, analytics.trends.exercise)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">{t("উপসর্গ", "Symptoms")}</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{trendLabel(lang, analytics.trends.symptoms)}</p>
              </div>
            </div>
          </SurfaceCard>
        </motion.section>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <SurfaceCard className="rounded-3xl border-0 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">{t("সাম্প্রতিক হিস্টোরি", "Recent History")}</h2>
          <div className="mt-4 space-y-3">
            {records.slice(0, 6).map((record) => (
              <article
                key={record.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {record.type === "onboarding"
                      ? t("বেসলাইন অনবোর্ডিং", "Baseline Onboarding")
                      : t("পিরিয়ডিক চেক-ইন", "Periodic Check-in")}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatDate(lang, record.submittedAt)} - BMI {record.derived.bmi}
                  </p>
                </div>
                <StatusBadge status={record.derived.riskStatus} label={riskLabels[record.derived.riskStatus][lang]} />
              </article>
            ))}
          </div>
          <div className="mt-4">
            <Button asChild size="sm" variant="secondary">
              <Link href="/history">
                {t("হিস্টোরি দেখুন", "View History")}
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </SurfaceCard>

        <div className="space-y-4">
          <SurfaceCard className="rounded-3xl border-0 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <Activity className="h-5 w-5 text-primary" />
              {t("অ্যালার্ট ও ওয়াচ ফ্ল্যাগ", "Alerts & Watch Flags")}
            </h2>
            <ul className="mt-3 space-y-2">
              {analytics.alerts.map((alert) => (
                <li key={alert} className="rounded-xl border border-amber-200 bg-amber-50 p-2 text-xs text-amber-900">
                  {alert}
                </li>
              ))}
            </ul>
          </SurfaceCard>

          <SurfaceCard className="rounded-3xl border-0 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">{t("ডাক্তার রেফারেন্স প্রস্তুতি", "Doctor Recommendation Readiness")}</h2>
            <div className="mt-3 space-y-2">
              {suggestions.length ? (
                suggestions.map((doctor) => (
                  <article key={doctor.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-sm font-semibold text-slate-900">{doctor.specialty}</p>
                    <p className="text-xs text-slate-600">{doctor.hospital}</p>
                  </article>
                ))
              ) : (
                <p className="text-sm text-slate-600">
                  {t(
                    "বর্তমান উপসর্গ থেকে নির্দিষ্ট রেফারেন্স পাওয়া যায়নি",
                    "No recommendation candidate from current symptoms"
                  )}
                </p>
              )}
            </div>
            <div className="mt-3">
              <Button asChild variant="ghost" size="sm">
                <Link href="/doctors">{t("ডাক্তার ডিরেক্টরি", "Doctor Directory")}</Link>
              </Button>
            </div>
          </SurfaceCard>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <SurfaceCard className="rounded-3xl border-0 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">{t("AI ইমেইল স্ট্যাটাস প্রিভিউ", "AI Email Status Preview")}</h2>
          <div className={`mt-3 rounded-2xl border px-3 py-2 text-xs ${emailStatusStyle}`}>
            <p className="font-medium">{emailStatusLabel}</p>
            {emailStatusRequestId ? <p className="mt-1">#{emailStatusRequestId}</p> : null}
            {emailStatusMessage ? <p className="mt-1">{emailStatusMessage}</p> : null}
          </div>
          <pre className="mt-3 max-h-72 overflow-auto rounded-2xl border border-slate-200 bg-slate-950 p-3 text-[11px] leading-relaxed text-slate-100">
            {JSON.stringify(payloadPreview, null, 2)}
          </pre>
        </SurfaceCard>

        <SurfaceCard className="rounded-3xl border-0 bg-slate-900 text-slate-100 shadow-sm">
          <h2 className="text-lg font-semibold">{t("রিমাইন্ডার স্ট্যাটাস", "Reminder Status")}</h2>
          <p className="mt-2 text-sm text-slate-300">
            {storedUser
              ? lang === "bn"
                ? `পরবর্তী রিমাইন্ডার: ${formatDate(lang, storedUser.nextCheckinAt)}`
                : `Next reminder: ${formatDate(lang, storedUser.nextCheckinAt)}`
              : "-"}
          </p>
          <p className="mt-3 flex items-center gap-2 text-xs text-amber-200">
            <ShieldAlert className="h-4 w-4" />
            {t(
              "এটি প্রাথমিক অ্যানালিটিক্স গাইডলাইন, চূড়ান্ত ডায়াগনসিস নয়।",
              "This is preliminary analytics guidance, not a final diagnosis."
            )}
          </p>
        </SurfaceCard>
      </div>
    </AppShell>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
