"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AppShell } from "@/components/prototype/app-shell";
import { ProtectedRoute } from "@/components/prototype/protected-route";
import { SurfaceCard } from "@/components/prototype/ui";
import { Button } from "@/components/ui/button";
import { usePrototype } from "@/components/providers/prototype-provider";
import { type HealthHistoryRecord } from "@/lib/prototype-data";
import {
  addDaysISO,
  appendHistoryRecord,
  findUserById,
  toSessionUser,
  updateUserById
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

type FormState = {
  heightCm: string;
  weightKg: string;
  waistCm: string;
  age: string;
  sex: "Male" | "Female" | "Other" | "";
  bloodPressureSystolic: string;
  bloodPressureDiastolic: string;
  sleepHours: string;
  exerciseDaysPerWeek: string;
  smoking: "true" | "false" | "";
  alcohol: "true" | "false" | "";
  knownConditions: string;
  medications: string;
  symptoms: string;
};

type FormErrors = {
  heightCm?: string;
  weightKg?: string;
  sleepHours?: string;
  exerciseDaysPerWeek?: string;
};

const initialForm: FormState = {
  heightCm: "",
  weightKg: "",
  waistCm: "",
  age: "",
  sex: "",
  bloodPressureSystolic: "",
  bloodPressureDiastolic: "",
  sleepHours: "",
  exerciseDaysPerWeek: "",
  smoking: "",
  alcohol: "",
  knownConditions: "",
  medications: "",
  symptoms: ""
};

function parseOptionalNumber(value: string) {
  if (!value.trim()) {
    return undefined;
  }
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function parseRequiredNumber(value: string) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function OnboardingContent() {
  const router = useRouter();
  const { lang, user, setSessionUser } = usePrototype();
  const [form, setForm] = React.useState<FormState>(initialForm);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (!user) {
      return;
    }
    const stored = findUserById(user.id);
    setForm((prev) => ({
      ...prev,
      age: stored?.age ? String(stored.age) : String(resolveAgeFromAgeGroup(user.ageGroup) ?? ""),
      sex: (stored?.gender as FormState["sex"]) || "",
      smoking: "",
      alcohol: ""
    }));
  }, [user]);

  if (!user) {
    return null;
  }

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

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || submitting) {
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

    const knownConditionsList = splitCommaSeparatedText(form.knownConditions);
    const symptomsList = splitCommaSeparatedText(form.symptoms);

    const bmi = calculateBmi(weightKg, heightCm);
    const riskStatus = deriveRiskStatus({
      bmi,
      sleepHours,
      exerciseDays: exerciseDaysPerWeek,
      symptoms: symptomsList,
      existingConditions: knownConditionsList,
      smoking,
      bloodPressureSystolic,
      bloodPressureDiastolic
    });
    const healthScore = computeHealthScore({
      bmi,
      sleepHours,
      exerciseDays: exerciseDaysPerWeek,
      symptomsCount: symptomsList.length,
      smoking
    });

    const record: HealthHistoryRecord = {
      id: `rec_${Date.now().toString(36)}`,
      userId: user.id,
      type: "onboarding",
      submittedAt: new Date().toISOString(),
      measurements: {
        heightCm,
        weightKg,
        waistCm,
        age,
        sex: form.sex || undefined,
        bloodPressureSystolic,
        bloodPressureDiastolic,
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
      notes: undefined,
      derived: {
        bmi,
        bmiCategory: bmiCategory(bmi),
        riskStatus,
        healthScore
      }
    };

    appendHistoryRecord(user.id, record);

    const updated = updateUserById(user.id, (current) => ({
      ...current,
      onboardingCompleted: true,
      age,
      gender: form.sex || current.gender,
      nextCheckinAt: addDaysISO(new Date().toISOString(), current.reminderCycleDays)
    }));

    if (updated) {
      setSessionUser(toSessionUser(updated));
    }

    router.push("/dashboard");
  };

  return (
    <AppShell
      active="dashboard"
      title={lang === "bn" ? "স্বাস্থ্য প্রোফাইল শুরু করুন" : "Start Health Profile"}
      subtitle={
        lang === "bn"
          ? "বেসলাইন তথ্য দিন, তারপর ড্যাশবোর্ড অ্যানালিটিক্স অটো-আপডেট হবে"
          : "Submit baseline details and auto-update your dashboard analytics"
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
                    {lang === "bn" ? "কোমর (সেমি, ঐচ্ছিক)" : "Waist (cm, optional)"}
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
                <label htmlFor="knownConditions" className="text-sm font-medium text-slate-800">
                  {lang === "bn" ? "পূর্বের রোগসমূহ" : "Known Conditions"}
                </label>
                <textarea
                  id="knownConditions"
                  rows={3}
                  value={form.knownConditions}
                  onChange={(event) => setForm((prev) => ({ ...prev, knownConditions: event.target.value }))}
                  placeholder={lang === "bn" ? "কমা দিয়ে লিখুন (যেমন: Diabetes, Hypertension)" : "Use comma separated values"}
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
                  placeholder={lang === "bn" ? "কমা দিয়ে লিখুন" : "Use comma separated values"}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="symptoms" className="text-sm font-medium text-slate-800">
                  {lang === "bn" ? "বর্তমান উপসর্গ" : "Current Symptoms"}
                </label>
                <textarea
                  id="symptoms"
                  rows={3}
                  value={form.symptoms}
                  onChange={(event) => setForm((prev) => ({ ...prev, symptoms: event.target.value }))}
                  placeholder={lang === "bn" ? "কমা দিয়ে লিখুন (যেমন: weakness, cough)" : "Use comma separated values"}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <Button type="submit" className="h-12 w-full sm:w-auto" disabled={submitting}>
                {lang === "bn" ? "অনবোর্ডিং সম্পন্ন করুন" : "Complete Onboarding"}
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
          <SurfaceCard className="rounded-3xl border-0 bg-sky-50 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">{user.fullName}</h2>
            <p className="mt-1 text-sm text-slate-600">{user.email}</p>
            <p className="mt-2 text-xs text-slate-500">
              {lang === "bn"
                ? "এই বেসলাইন রেকর্ড থেকে ড্যাশবোর্ডে ট্রেন্ড, রিস্ক এবং অ্যানালিটিক্স অটো-কম্পিউট হবে।"
                : "This baseline record powers trend, risk, and analytics cards in your dashboard."}
            </p>
          </SurfaceCard>

          <SurfaceCard className="rounded-3xl border-0 bg-emerald-50 shadow-sm">
            <h3 className="text-base font-semibold text-slate-900">
              {lang === "bn" ? "গুরুত্বপূর্ণ নোট" : "Important Note"}
            </h3>
            <p className="mt-2 text-sm text-slate-700">
              {lang === "bn"
                ? "এটি একটি প্রাথমিক গাইডলাইন প্ল্যাটফর্ম, চূড়ান্ত মেডিকেল ডায়াগনসিস নয়।"
                : "This is a preliminary guidance platform, not a medical diagnosis."}
            </p>
          </SurfaceCard>
        </motion.section>
      </div>
    </AppShell>
  );
}

export default function HealthOnboardingPage() {
  return (
    <ProtectedRoute>
      <OnboardingContent />
    </ProtectedRoute>
  );
}
