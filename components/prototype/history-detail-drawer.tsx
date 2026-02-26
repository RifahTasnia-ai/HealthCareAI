"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { HealthHistoryRecord, Language } from "@/lib/prototype-data";

type HistoryDetailDrawerProps = {
  record: HealthHistoryRecord | null;
  open: boolean;
  lang: Language;
  onClose: () => void;
};

export function HistoryDetailDrawer({
  record,
  open,
  lang,
  onClose
}: HistoryDetailDrawerProps) {
  return (
    <AnimatePresence>
      {open && record ? (
        <>
          <motion.button
            className="fixed inset-0 z-[130] bg-slate-900/35"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-label="Close details"
          />
          <motion.aside
            className="fixed right-0 top-0 z-[140] h-full w-full max-w-lg overflow-y-auto border-l border-slate-200 bg-white p-5 shadow-card"
            initial={{ x: 24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 24, opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-500">
                  {record.type}
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {lang === "bn" ? "রেকর্ড ডিটেইলস" : "Record Details"}
                </h2>
              </div>
              <Button variant="icon" size="icon" onClick={onClose} aria-label="Close drawer">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="font-semibold text-slate-900">
                  {lang === "bn" ? "মেজারমেন্টস" : "Measurements"}
                </h3>
                <ul className="mt-2 space-y-1 text-slate-700">
                  <li>Height: {record.measurements.heightCm ?? "-"} cm</li>
                  <li>Weight: {record.measurements.weightKg} kg</li>
                  <li>Waist: {record.measurements.waistCm ?? "-"} cm</li>
                  <li>Sleep: {record.measurements.sleepHours} h</li>
                  <li>Exercise: {record.measurements.exerciseDays} days/week</li>
                  <li>Age: {record.measurements.age ?? "-"}</li>
                  <li>Sex: {record.measurements.sex ?? "-"}</li>
                  <li>Systolic BP: {record.measurements.bloodPressureSystolic ?? "-"}</li>
                  <li>Diastolic BP: {record.measurements.bloodPressureDiastolic ?? "-"}</li>
                </ul>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="font-semibold text-slate-900">{lang === "bn" ? "রিস্ক" : "Risk"}</h3>
                <ul className="mt-2 space-y-1 text-slate-700">
                  <li>BMI: {record.derived.bmi}</li>
                  <li>BMI Category: {record.derived.bmiCategory}</li>
                  <li>Risk Status: {record.derived.riskStatus}</li>
                  <li>Health Score: {record.derived.healthScore}</li>
                </ul>
              </section>

              {record.type === "checkin" ? (
                <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="font-semibold text-slate-900">
                    {lang === "bn" ? "সাবমিশন স্ট্যাটাস" : "Submission Status"}
                  </h3>
                  {record.submission ? (
                    <ul className="mt-2 space-y-1 text-slate-700">
                      <li>Request ID: {record.submission.requestId}</li>
                      <li>Status: {record.submission.emailStatus}</li>
                      <li>HTTP: {record.submission.webhookStatusCode ?? "-"}</li>
                      {record.submission.webhookTitle ? <li>Title: {record.submission.webhookTitle}</li> : null}
                      {record.submission.webhookMessage ? (
                        <li>Message: {record.submission.webhookMessage}</li>
                      ) : null}
                    </ul>
                  ) : (
                    <p className="mt-2 text-slate-700">
                      {lang === "bn" ? "লোকাল সেভ সম্পন্ন" : "Saved locally"}
                    </p>
                  )}
                </section>
              ) : null}

              <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="font-semibold text-slate-900">{lang === "bn" ? "উপসর্গ" : "Symptoms"}</h3>
                <p className="mt-2 text-slate-700">
                  {record.symptoms.length
                    ? record.symptoms.join(", ")
                    : lang === "bn"
                      ? "কোনোটিই না"
                      : "None"}
                </p>
                {record.existingConditions.length ? (
                  <p className="mt-2 text-slate-700">
                    <span className="font-medium">
                      {lang === "bn" ? "পূর্বের রোগ:" : "Known conditions:"}
                    </span>{" "}
                    {record.existingConditions.join(", ")}
                  </p>
                ) : null}
                {record.medicationChanges ? (
                  <p className="mt-2 text-slate-700">
                    <span className="font-medium">{lang === "bn" ? "ওষুধ:" : "Medications:"}</span>{" "}
                    {record.medicationChanges}
                  </p>
                ) : null}
                {record.notes ? (
                  <p className="mt-2 text-slate-700">
                    <span className="font-medium">{lang === "bn" ? "নোট:" : "Notes:"}</span> {record.notes}
                  </p>
                ) : null}
              </section>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
