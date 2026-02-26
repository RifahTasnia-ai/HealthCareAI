"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AppShell } from "@/components/prototype/app-shell";
import { LoadingStatusModal } from "@/components/prototype/loading-status-modal";
import { ProtectedRoute } from "@/components/prototype/protected-route";
import { SurfaceCard } from "@/components/prototype/ui";
import { Button } from "@/components/ui/button";
import { usePrototype } from "@/components/providers/prototype-provider";
import {
  type CheckinResult,
  type HealthHistoryRecord,
  type SubmissionStatus
} from "@/lib/prototype-data";
import {
  addDaysISO,
  appendHistoryRecord,
  findUserById,
  getHistoryByUserId,
  updateHistoryRecordById,
  updateUserById,
  upsertAiJobStatus,
  writeCheckinResultStore
} from "@/lib/prototype-storage";
import {
  bmiCategory,
  calculateBmi,
  computeHealthScore,
  deriveRiskStatus,
  normalizeBooleanInput,
  resolveAgeFromAgeGroup,
  splitCommaSeparatedText
} from "@/lib/health-analytics";
import {
  buildHealthSubmitPayload,
  createRequestId,
  n8nFetch,
  wait
} from "@/lib/n8n";

type FormState = {
  age: string;
  sex: "Male" | "Female" | "Other" | "";
  heightCm: string;
  weightKg: string;
  waistCm: string;
  bloodPressureSystolic: string;
  bloodPressureDiastolic: string;
  sleepHours: string;
  exerciseDaysPerWeek: string;
  smoking: "true" | "false" | "";
  alcohol: "true" | "false" | "";
  symptoms: string;
  knownConditions: string;
  medications: string;
  notes: string;
};

type FormErrors = {
  heightCm?: string;
  weightKg?: string;
  sleepHours?: string;
  exerciseDaysPerWeek?: string;
};

type ModalState = {
  open: boolean;
  status: "loading" | "success" | "warning";
  title: string;
  subtitle: string;
};

function parseOptionalNumber(value: string) {
  if (!value.trim()) {
    return null;
  }
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseRequiredNumber(value: string) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function CheckinContent() {
  const router = useRouter();
  const { lang, user } = usePrototype();
  const [form, setForm] = React.useState<FormState>({
    age: "",
    sex: "",
    heightCm: "",
    weightKg: "",
    waistCm: "",
    bloodPressureSystolic: "",
    bloodPressureDiastolic: "",
    sleepHours: "",
    exerciseDaysPerWeek: "",
    smoking: "",
    alcohol: "",
    symptoms: "",
    knownConditions: "",
    medications: "",
    notes: ""
  });
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [modal, setModal] = React.useState<ModalState>({
    open: false,
    status: "loading",
    title: "",
    subtitle: ""
  });

  const webhookUrl = React.useMemo(() => {
    return process.env.NEXT_PUBLIC_N8N_HEALTH_SUBMIT_WEBHOOK_URL?.trim() || "";
  }, []);

  React.useEffect(() => {
    if (!user) {
      return;
    }
    const records = getHistoryByUserId(user.id);
    const latest = records[0];
    const inferredAge =
      latest?.measurements.age ?? user.age ?? resolveAgeFromAgeGroup(user.ageGroup) ?? null;

    setForm((prev) => ({
      ...prev,
      age: inferredAge ? String(inferredAge) : "",
      sex: (latest?.measurements.sex ?? user.gender ?? "") as FormState["sex"],
      heightCm: latest?.measurements.heightCm ? String(latest.measurements.heightCm) : "",
      weightKg: latest?.measurements.weightKg ? String(latest.measurements.weightKg) : "",
      waistCm: latest?.measurements.waistCm ? String(latest.measurements.waistCm) : "",
      bloodPressureSystolic: latest?.measurements.bloodPressureSystolic
        ? String(latest.measurements.bloodPressureSystolic)
        : "",
      bloodPressureDiastolic: latest?.measurements.bloodPressureDiastolic
        ? String(latest.measurements.bloodPressureDiastolic)
        : "",
      sleepHours: latest?.measurements.sleepHours ? String(latest.measurements.sleepHours) : "",
      exerciseDaysPerWeek: latest?.measurements.exerciseDays
        ? String(latest.measurements.exerciseDays)
        : "",
      smoking:
        latest?.measurements.smoking === undefined
          ? ""
          : normalizeBooleanInput(latest.measurements.smoking)
            ? "true"
            : "false",
      alcohol:
        latest?.measurements.alcohol === undefined
          ? ""
          : latest.measurements.alcohol
            ? "true"
            : "false",
      knownConditions: latest?.existingConditions?.join(", ") ?? "",
      medications:
        latest?.measurements.medicationsText || latest?.medicationChanges || prev.medications,
      symptoms: latest?.symptoms?.join(", ") ?? "",
      notes: ""
    }));
  }, [user]);

  if (!user) {
    return null;
  }

  const copy = {
    processing: {
      bn: "তথ্য বিশ্লেষণ চলছে...",
      en: "Analyzing your health data..."
    },
    sendingEmail: {
      bn: "ইমেইল পাঠানো হচ্ছে...",
      en: "Sending email..."
    },
    waitTwoSec: {
      bn: "দয়া করে ২ সেকেন্ড অপেক্ষা করুন",
      en: "Please wait 2 seconds"
    },
    webhookFail: {
      bn: "তথ্য সেভ হয়েছে, কিন্তু এই মুহূর্তে ইমেইল পাঠানো যায়নি",
      en: "Your data was saved, but the email could not be sent right now"
    },
    webhookOk: {
      bn: "ধন্যবাদ",
      en: "Thank you"
    }
  } as const;

  const validate = () => {
    const required = lang === "bn" ? "এই ফিল্ডটি পূরণ করুন" : "This field is required";
    const next: FormErrors = {};

    if (!form.heightCm || parseRequiredNumber(form.heightCm) <= 0) {
      next.heightCm = required;
    }
    if (!form.weightKg || parseRequiredNumber(form.weightKg) <= 0) {
      next.weightKg = required;
    }
    if (!form.sleepHours || parseRequiredNumber(form.sleepHours) <= 0) {
      next.sleepHours = required;
    }
    if (!form.exerciseDaysPerWeek || parseRequiredNumber(form.exerciseDaysPerWeek) < 0) {
      next.exerciseDaysPerWeek = required;
    }

    return next;
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || !user) {
      return;
    }

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);

    const heightCm = parseRequiredNumber(form.heightCm);
    const weightKg = parseRequiredNumber(form.weightKg);
    const waistCm = parseOptionalNumber(form.waistCm);
    const age = parseOptionalNumber(form.age);
    const bloodPressureSystolic = parseOptionalNumber(form.bloodPressureSystolic);
    const bloodPressureDiastolic = parseOptionalNumber(form.bloodPressureDiastolic);
    const sleepHours = parseRequiredNumber(form.sleepHours);
    const exerciseDaysPerWeek = parseRequiredNumber(form.exerciseDaysPerWeek);
    const smoking = normalizeBooleanInput(form.smoking);
    const alcohol = normalizeBooleanInput(form.alcohol);
    const symptomsList = splitCommaSeparatedText(form.symptoms);
    const knownConditionsList = splitCommaSeparatedText(form.knownConditions);
    const requestId = createRequestId();
    const nowIso = new Date().toISOString();

    const bmi = calculateBmi(weightKg, heightCm);
    const riskStatus = deriveRiskStatus({
      bmi,
      sleepHours,
      exerciseDays: exerciseDaysPerWeek,
      symptoms: symptomsList,
      existingConditions: knownConditionsList,
      smoking,
      bloodPressureSystolic: bloodPressureSystolic ?? undefined,
      bloodPressureDiastolic: bloodPressureDiastolic ?? undefined
    });
    const healthScore = computeHealthScore({
      bmi,
      sleepHours,
      exerciseDays: exerciseDaysPerWeek,
      symptomsCount: symptomsList.length,
      smoking
    });

    const historyRecord: HealthHistoryRecord = {
      id: `rec_${Date.now().toString(36)}`,
      userId: user.id,
      type: "checkin",
      submittedAt: new Date().toISOString(),
      measurements: {
        age: age ?? undefined,
        sex: form.sex || undefined,
        heightCm,
        weightKg,
        waistCm: waistCm ?? undefined,
        bloodPressureSystolic: bloodPressureSystolic ?? undefined,
        bloodPressureDiastolic: bloodPressureDiastolic ?? undefined,
        sleepHours,
        exerciseDays: exerciseDaysPerWeek,
        smoking,
        alcohol,
        knownConditionsText: form.knownConditions.trim() || undefined,
        medicationsText: form.medications.trim() || undefined,
        symptomsText: form.symptoms.trim() || undefined
      },
      symptoms: symptomsList,
      existingConditions: knownConditionsList,
      primarySymptoms: symptomsList,
      medicationChanges: form.medications.trim() || undefined,
      notes: form.notes.trim() || undefined,
      derived: {
        bmi,
        bmiCategory: bmiCategory(bmi),
        riskStatus,
        healthScore
      },
      submission: {
        requestId,
        emailStatus: "processing",
        webhookTitle: copy.processing[lang],
        webhookMessage: copy.sendingEmail[lang],
        updatedAt: nowIso
      }
    };

    appendHistoryRecord(user.id, historyRecord);

    const storedUser = findUserById(user.id);
    if (storedUser) {
      updateUserById(user.id, (current) => ({
        ...current,
        age: age ?? current.age,
        gender: form.sex || current.gender,
        nextCheckinAt: addDaysISO(new Date().toISOString(), current.reminderCycleDays)
      }));
    }

    const payload = buildHealthSubmitPayload({
      requestId,
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      language: user.language ?? lang,
      age,
      sex: form.sex,
      heightCm,
      weightKg,
      waistCm,
      bloodPressureSystolic,
      bloodPressureDiastolic,
      sleepHours,
      exerciseDaysPerWeek,
      smoking,
      alcohol,
      symptoms: form.symptoms.trim(),
      knownConditions: form.knownConditions.trim(),
      medications: form.medications.trim()
    });

    setModal({
      open: true,
      status: "loading",
      title: `${copy.processing[lang]} ${copy.sendingEmail[lang]}`,
      subtitle: copy.waitTwoSec[lang]
    });

    try {
      const [webhook] = await Promise.all([
        n8nFetch<
          typeof payload,
          {
            ok?: boolean;
            status?: string;
            title?: string;
            message?: string;
            requestId?: string;
          }
        >(webhookUrl, payload, 15_000),
        wait(2000)
      ]);

      const responseBody = webhook.data;
      const responseStatusRaw = responseBody?.status;
      const isProcessingResponse = responseStatusRaw === "processing";
      const nextStatus: SubmissionStatus = webhook.ok
        ? isProcessingResponse
          ? "processing"
          : "sent"
        : "failed";
      const resolvedRequestId = responseBody?.requestId || requestId;
      const nextTitle = webhook.ok ? responseBody?.title || copy.webhookOk[lang] : copy.webhookOk[lang];
      const nextMessage = webhook.ok
        ? responseBody?.message || copy.sendingEmail[lang]
        : copy.webhookFail[lang];
      const updateAt = new Date().toISOString();

      updateHistoryRecordById(user.id, historyRecord.id, (current) => ({
        ...current,
        submission: {
          requestId: resolvedRequestId,
          emailStatus: nextStatus,
          webhookOk: webhook.ok,
          webhookStatusCode: webhook.status ?? undefined,
          webhookTitle: nextTitle,
          webhookMessage: nextMessage,
          updatedAt: updateAt
        }
      }));

      upsertAiJobStatus({
        requestId: resolvedRequestId,
        userId: user.id,
        recordId: historyRecord.id,
        status: nextStatus,
        ok: webhook.ok,
        title: nextTitle,
        message: nextMessage,
        statusCode: webhook.status ?? undefined,
        createdAt: historyRecord.submittedAt,
        updatedAt: updateAt
      });

      const result: CheckinResult = {
        id: historyRecord.id,
        userId: user.id,
        createdAt: historyRecord.submittedAt,
        requestId: resolvedRequestId,
        riskStatus,
        bmi,
        symptoms: symptomsList,
        healthScore,
        webhookOk: webhook.ok,
        webhookStatus: nextStatus,
        webhookTitle: nextTitle,
        webhookMessage: nextMessage
      };

      if (webhook.ok) {
        setModal({
          open: true,
          status: "success",
          title: nextTitle,
          subtitle: nextMessage
        });
        await wait(800);
      } else {
        setModal({
          open: true,
          status: "warning",
          title: nextTitle,
          subtitle: nextMessage
        });
        await wait(1000);
      }

      writeCheckinResultStore(result);
      setModal((prev) => ({ ...prev, open: false }));
      router.push("/checkin/result");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      active="checkin"
      title={lang === "bn" ? "পিরিয়ডিক চেক-ইন" : "Periodic Check-in"}
      subtitle={
        lang === "bn"
          ? "স্বাস্থ্য তথ্য আপডেট করুন, আমরা বিশ্লেষণ করে n8n প্রসেসিং শুরু করব"
          : "Update health details and trigger analysis + n8n processing"
      }
    >
      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <SurfaceCard className="rounded-3xl border-0 shadow-sm">
            <form className="space-y-4" onSubmit={onSubmit} noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="heightCm" className="text-sm font-medium text-slate-800">
                    {lang === "bn" ? "উচ্চতা (সেমি)" : "Height (cm)"}
                  </label>
                  <input
                    id="heightCm"
                    type="number"
                    min={1}
                    value={form.heightCm}
                    onChange={(event) => setForm((prev) => ({ ...prev, heightCm: event.target.value }))}
                    className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  {errors.heightCm ? <p className="text-xs text-rose-600">{errors.heightCm}</p> : null}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="weightKg" className="text-sm font-medium text-slate-800">
                    {lang === "bn" ? "ওজন (কেজি)" : "Weight (kg)"}
                  </label>
                  <input
                    id="weightKg"
                    type="number"
                    min={1}
                    value={form.weightKg}
                    onChange={(event) => setForm((prev) => ({ ...prev, weightKg: event.target.value }))}
                    className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  {errors.weightKg ? <p className="text-xs text-rose-600">{errors.weightKg}</p> : null}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="waistCm" className="text-sm font-medium text-slate-800">
                    {lang === "bn" ? "কোমর (সেমি)" : "Waist (cm)"}
                  </label>
                  <input
                    id="waistCm"
                    type="number"
                    min={1}
                    value={form.waistCm}
                    onChange={(event) => setForm((prev) => ({ ...prev, waistCm: event.target.value }))}
                    className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="age" className="text-sm font-medium text-slate-800">
                    {lang === "bn" ? "বয়স" : "Age"}
                  </label>
                  <input
                    id="age"
                    type="number"
                    min={1}
                    value={form.age}
                    onChange={(event) => setForm((prev) => ({ ...prev, age: event.target.value }))}
                    className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="sex" className="text-sm font-medium text-slate-800">
                    {lang === "bn" ? "লিঙ্গ" : "Sex"}
                  </label>
                  <select
                    id="sex"
                    value={form.sex}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        sex: event.target.value as FormState["sex"]
                      }))
                    }
                    className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">{lang === "bn" ? "নির্বাচন করুন" : "Select"}</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="sleepHours" className="text-sm font-medium text-slate-800">
                    {lang === "bn" ? "ঘুম (ঘন্টা)" : "Sleep (hours)"}
                  </label>
                  <input
                    id="sleepHours"
                    type="number"
                    min={1}
                    value={form.sleepHours}
                    onChange={(event) => setForm((prev) => ({ ...prev, sleepHours: event.target.value }))}
                    className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  {errors.sleepHours ? <p className="text-xs text-rose-600">{errors.sleepHours}</p> : null}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="exerciseDaysPerWeek" className="text-sm font-medium text-slate-800">
                    {lang === "bn" ? "ব্যায়াম (দিন/সপ্তাহ)" : "Exercise (days/week)"}
                  </label>
                  <input
                    id="exerciseDaysPerWeek"
                    type="number"
                    min={0}
                    max={7}
                    value={form.exerciseDaysPerWeek}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, exerciseDaysPerWeek: event.target.value }))
                    }
                    className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  {errors.exerciseDaysPerWeek ? (
                    <p className="text-xs text-rose-600">{errors.exerciseDaysPerWeek}</p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bloodPressureSystolic" className="text-sm font-medium text-slate-800">
                    {lang === "bn" ? "সিস্টোলিক BP" : "Systolic BP"}
                  </label>
                  <input
                    id="bloodPressureSystolic"
                    type="number"
                    min={50}
                    value={form.bloodPressureSystolic}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, bloodPressureSystolic: event.target.value }))
                    }
                    className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bloodPressureDiastolic" className="text-sm font-medium text-slate-800">
                    {lang === "bn" ? "ডায়াস্টোলিক BP" : "Diastolic BP"}
                  </label>
                  <input
                    id="bloodPressureDiastolic"
                    type="number"
                    min={30}
                    value={form.bloodPressureDiastolic}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, bloodPressureDiastolic: event.target.value }))
                    }
                    className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="smoking" className="text-sm font-medium text-slate-800">
                    {lang === "bn" ? "ধূমপান" : "Smoking"}
                  </label>
                  <select
                    id="smoking"
                    value={form.smoking}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        smoking: event.target.value as FormState["smoking"]
                      }))
                    }
                    className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">{lang === "bn" ? "নির্বাচন করুন" : "Select"}</option>
                    <option value="false">{lang === "bn" ? "না" : "No"}</option>
                    <option value="true">{lang === "bn" ? "হ্যাঁ" : "Yes"}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="alcohol" className="text-sm font-medium text-slate-800">
                    {lang === "bn" ? "অ্যালকোহল" : "Alcohol"}
                  </label>
                  <select
                    id="alcohol"
                    value={form.alcohol}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        alcohol: event.target.value as FormState["alcohol"]
                      }))
                    }
                    className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">{lang === "bn" ? "নির্বাচন করুন" : "Select"}</option>
                    <option value="false">{lang === "bn" ? "না" : "No"}</option>
                    <option value="true">{lang === "bn" ? "হ্যাঁ" : "Yes"}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="symptoms" className="text-sm font-medium text-slate-800">
                  {lang === "bn" ? "উপসর্গ" : "Symptoms"}
                </label>
                <textarea
                  id="symptoms"
                  rows={3}
                  value={form.symptoms}
                  onChange={(event) => setForm((prev) => ({ ...prev, symptoms: event.target.value }))}
                  placeholder={
                    lang === "bn"
                      ? "কমা দিয়ে লিখুন (যেমন: weakness, breathing issue)"
                      : "Comma separated values (e.g., weakness, breathing issue)"
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="knownConditions" className="text-sm font-medium text-slate-800">
                  {lang === "bn" ? "পূর্বের রোগসমূহ" : "Known Conditions"}
                </label>
                <textarea
                  id="knownConditions"
                  rows={3}
                  value={form.knownConditions}
                  onChange={(event) => setForm((prev) => ({ ...prev, knownConditions: event.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="medications" className="text-sm font-medium text-slate-800">
                  {lang === "bn" ? "নিয়মিত ওষুধ" : "Current Medications"}
                </label>
                <textarea
                  id="medications"
                  rows={3}
                  value={form.medications}
                  onChange={(event) => setForm((prev) => ({ ...prev, medications: event.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="notes" className="text-sm font-medium text-slate-800">
                  {lang === "bn" ? "মন্তব্য (ঐচ্ছিক)" : "Notes (optional)"}
                </label>
                <textarea
                  id="notes"
                  rows={3}
                  value={form.notes}
                  onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <Button type="submit" className="h-12 w-full sm:w-auto" disabled={submitting}>
                {lang === "bn" ? "সাবমিট করুন" : "Submit Check-in"}
              </Button>
            </form>
          </SurfaceCard>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.03 }}
          className="space-y-4"
        >
          <SurfaceCard className="rounded-3xl border-0 bg-pink-50 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">
              {lang === "bn" ? "সাবমিট ফ্লো" : "Submit Flow"}
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              <li>1. {lang === "bn" ? "লোকাল হিস্টোরি তাৎক্ষণিক সেভ" : "Local history is saved first"}</li>
              <li>2. {lang === "bn" ? "n8n webhook-এ স্ট্রাকচারড payload পাঠানো" : "Structured payload is posted to n8n webhook"}</li>
              <li>3. {lang === "bn" ? "কমপক্ষে ২ সেকেন্ড প্রসেসিং স্টেট দেখানো" : "Processing modal stays for at least 2 seconds"}</li>
              <li>4. {lang === "bn" ? "ইমেইল প্রসেসিং স্ট্যাটাসসহ রেজাল্ট পেজ" : "Result page shows email processing status"}</li>
            </ul>
          </SurfaceCard>

          <SurfaceCard className="rounded-3xl border-0 bg-emerald-50 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">
              {lang === "bn" ? "গুরুত্বপূর্ণ নোট" : "Important Note"}
            </h2>
            <p className="mt-2 text-sm text-slate-700">
              {lang === "bn"
                ? "Webhook ব্যর্থ হলেও আপনার রেকর্ড হারাবে না। লোকাল হিস্টোরি সেভ হয়ে যাবে।"
                : "Even if webhook fails, your local history is preserved and your flow continues."}
            </p>
          </SurfaceCard>
        </motion.section>
      </div>

      <LoadingStatusModal
        open={modal.open}
        status={modal.status}
        title={modal.title}
        subtitle={modal.subtitle}
      />
    </AppShell>
  );
}

export default function CheckinPage() {
  return (
    <ProtectedRoute>
      <CheckinContent />
    </ProtectedRoute>
  );
}
