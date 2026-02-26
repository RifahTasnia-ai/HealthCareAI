"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { LoadingStatusModal } from "@/components/prototype/loading-status-modal";
import { usePrototype } from "@/components/providers/prototype-provider";
import { AppBackdrop, AppSectionTitle, AppTopBar, SurfaceCard } from "@/components/prototype/ui";
import { Button } from "@/components/ui/button";
import {
  ageGroups,
  genderOptions,
  type StoredUser
} from "@/lib/prototype-data";
import {
  addDaysISO,
  findUserByEmail,
  findUserById,
  normalizeEmail,
  toSessionUser,
  upsertUser
} from "@/lib/prototype-storage";

type FormState = {
  fullName: string;
  email: string;
  ageGroup: string;
  gender: string;
  district: string;
  language: "bn" | "en";
  consent: boolean;
};

type ValidationErrors = {
  fullName?: string;
  email?: string;
  ageGroup?: string;
  language?: string;
  consent?: string;
};

type ModalPhase = "sending" | "success" | "warning" | "duplicate";

const defaultFormState: FormState = {
  fullName: "",
  email: "",
  ageGroup: "",
  gender: "",
  district: "Sylhet",
  language: "bn",
  consent: false
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = React.useState<FormState>(defaultFormState);
  const [errors, setErrors] = React.useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [modalPhase, setModalPhase] = React.useState<ModalPhase>("sending");
  const [modalLang, setModalLang] = React.useState<"bn" | "en">("bn");
  const { lang, setLang, login, isReady, isLoggedIn, user } = usePrototype();

  const copy = {
    headline: {
      bn: "১ মিনিটে রেজিস্টার করুন এবং স্বাস্থ্য প্রোফাইল শুরু করুন",
      en: "Register in 1 minute and start your health profile"
    },
    subheadline: {
      bn: "একই ইমেইলে ডুপ্লিকেট একাউন্ট হবে না। সফল রেজিস্ট্রেশনের পরে সরাসরি অনবোর্ডিং ফর্মে নেওয়া হবে।",
      en: "No duplicate account is created for the same email. You will be redirected directly to onboarding."
    },
    formTitle: { bn: "আপনার তথ্য দিন", en: "Enter Your Details" },
    formSub: { bn: "শুরু করতে ন্যূনতম তথ্য", en: "Minimum details to get started" },
    helper: {
      bn: "রেজিস্ট্রেশনের পর সরাসরি বেসলাইন স্বাস্থ্য অনবোর্ডিং শুরু হবে",
      en: "Baseline health onboarding starts immediately after registration"
    },
    duplicateTitle: {
      bn: "এই ইমেইলে আগে থেকেই একাউন্ট আছে",
      en: "Account already exists for this email"
    },
    duplicateBody: {
      bn: "নতুন একাউন্ট তৈরি করা হয়নি। বিদ্যমান প্রোফাইল দিয়ে চালিয়ে নেওয়া হচ্ছে।",
      en: "No duplicate account was created. Continuing with your existing profile."
    },
    emailSending: {
      title: { bn: "ইমেইল পাঠানো হচ্ছে...", en: "Sending confirmation email..." },
      subtitle: { bn: "দয়া করে ২ সেকেন্ড অপেক্ষা করুন", en: "Please wait 2 seconds" },
      success: { bn: "ইমেইল পাঠানো হয়েছে ✅", en: "Email sent ✅" },
      fail: {
        bn: "রেজিস্ট্রেশন সম্পন্ন হয়েছে, কিন্তু ইমেইল এখন পাঠানো যায়নি",
        en: "Registration completed, but email could not be sent right now"
      }
    }
  } as const;

  const webhookUrl =
    process.env.NEXT_PUBLIC_N8N_REGISTER_WEBHOOK_URL?.trim() || "";

  React.useEffect(() => {
    if (!isReady || !isLoggedIn || !user) {
      return;
    }
    const stored = findUserById(user.id);
    if (stored?.onboardingCompleted) {
      router.replace("/dashboard");
    } else {
      router.replace("/health-onboarding");
    }
  }, [isReady, isLoggedIn, router, user]);

  const validate = React.useCallback(() => {
    const next: ValidationErrors = {};
    if (!form.fullName.trim()) {
      next.fullName = lang === "bn" ? "পূর্ণ নাম দিন" : "Full name is required";
    }
    if (!emailRegex.test(form.email.trim())) {
      next.email = lang === "bn" ? "সঠিক ইমেইল দিন" : "Enter a valid email";
    }
    if (!form.ageGroup) {
      next.ageGroup = lang === "bn" ? "বয়সের গ্রুপ নির্বাচন করুন" : "Age group is required";
    }
    if (!form.language) {
      next.language = lang === "bn" ? "ভাষা নির্বাচন করুন" : "Language is required";
    }
    if (!form.consent) {
      next.consent = lang === "bn" ? "সম্মতি প্রদান প্রয়োজন" : "Consent is required";
    }
    return next;
  }, [form.ageGroup, form.consent, form.email, form.fullName, form.language, lang]);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    setModalLang(form.language);

    const existing = findUserByEmail(form.email);
    if (existing) {
      setLang(existing.language ?? existing.preferences.preferredLanguage);
      login(toSessionUser(existing));
      setModalPhase("duplicate");
      setModalOpen(true);
      await delay(1200);
      setModalOpen(false);
      setIsSubmitting(false);
      router.push(existing.onboardingCompleted ? "/dashboard" : "/health-onboarding");
      return;
    }

    const createdAt = new Date().toISOString();
    const newUser: StoredUser = {
      id: `usr_${Date.now().toString(36)}`,
      fullName: form.fullName.trim(),
      email: normalizeEmail(form.email),
      ageGroup: form.ageGroup,
      gender: form.gender || undefined,
      district: form.district.trim() || "Sylhet",
      language: form.language,
      createdAt,
      onboardingCompleted: false,
      reminderCycleDays: 30,
      nextCheckinAt: addDaysISO(createdAt, 30),
      preferences: {
        preferredLanguage: form.language,
        reminderEmailEnabled: true
      }
    };

    upsertUser(newUser);
    setLang(form.language);
    login(toSessionUser(newUser));

    setModalPhase("sending");
    setModalOpen(true);

    const webhookCall = webhookUrl
      ? fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: newUser.fullName,
          email: newUser.email
        })
      }).then((response) => {
        if (!response.ok) {
          throw new Error("Webhook request failed");
        }
        return response;
      })
      : Promise.reject(new Error("Webhook URL not configured"));

    const [webhookResult] = await Promise.allSettled([webhookCall, delay(2000)]);

    if (webhookResult.status === "fulfilled") {
      setModalPhase("success");
      await delay(700);
    } else {
      setModalPhase("warning");
      await delay(1100);
    }

    setModalOpen(false);
    setIsSubmitting(false);
    router.push("/health-onboarding");
  };

  const modalState = React.useMemo(() => {
    if (modalPhase === "sending") {
      return {
        status: "loading" as const,
        title: copy.emailSending.title[modalLang],
        subtitle: copy.emailSending.subtitle[modalLang]
      };
    }
    if (modalPhase === "success") {
      return {
        status: "success" as const,
        title: copy.emailSending.success[modalLang],
        subtitle: ""
      };
    }
    if (modalPhase === "duplicate") {
      return {
        status: "warning" as const,
        title: copy.duplicateTitle[modalLang],
        subtitle: copy.duplicateBody[modalLang]
      };
    }
    return {
      status: "warning" as const,
      title: copy.emailSending.fail[modalLang],
      subtitle: ""
    };
  }, [copy, modalLang, modalPhase]);

  return (
    <AppBackdrop>
      <main className={lang === "bn" ? "bn" : "en"}>
        <AppTopBar
          brand="HealthCareAI"
          lang={lang}
          onLangChange={setLang}
          backHref="/"
          backLabel={lang === "bn" ? "হোমে ফিরে যান" : "Back to Home"}
          rightSlot={
            <span className="hidden rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 sm:inline-flex">
              {lang === "bn" ? "প্রোটোটাইপ ডেমো" : "Prototype Demo"}
            </span>
          }
        />

        <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-8 sm:px-6 md:py-12 lg:grid-cols-[1fr_1.05fr] lg:px-8">
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <SurfaceCard className="bg-gradient-to-br from-white to-sky-50/70 p-6 md:p-8">
              <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                {lang === "bn" ? "প্রোটোটাইপ ডেমো" : "Prototype Demo"}
              </p>
              <h1 className="text-balance text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                {copy.headline[lang]}
              </h1>
              <p className="mt-3 text-slate-600">{copy.subheadline[lang]}</p>
            </SurfaceCard>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: 0.03 }}
          >
            <SurfaceCard className="p-6 md:p-8">
              <AppSectionTitle title={copy.formTitle[lang]} description={copy.formSub[lang]} />

              <form className="mt-6 space-y-4" onSubmit={onSubmit} noValidate>
                <div className="space-y-1.5">
                  <label htmlFor="fullName" className="text-sm font-medium text-slate-800">
                    {lang === "bn" ? "পূর্ণ নাম" : "Full Name"}
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    value={form.fullName}
                    onChange={(event) => setForm((prev) => ({ ...prev, fullName: event.target.value }))}
                    placeholder={lang === "bn" ? "আপনার নাম লিখুন" : "Enter your full name"}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  />
                  {errors.fullName ? <p className="text-xs text-rose-600">{errors.fullName}</p> : null}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="email" className="text-sm font-medium text-slate-800">
                    {lang === "bn" ? "ইমেইল" : "Email"}
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                    placeholder={lang === "bn" ? "আপনার ইমেইল দিন" : "Enter your email"}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  />
                  {errors.email ? <p className="text-xs text-rose-600">{errors.email}</p> : null}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="ageGroup" className="text-sm font-medium text-slate-800">
                      {lang === "bn" ? "বয়সের গ্রুপ" : "Age Group"}
                    </label>
                    <select
                      id="ageGroup"
                      value={form.ageGroup}
                      onChange={(event) => setForm((prev) => ({ ...prev, ageGroup: event.target.value }))}
                      className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <option value="">{lang === "bn" ? "একটি গ্রুপ নির্বাচন করুন" : "Select an age group"}</option>
                      {ageGroups.map((ageGroup) => (
                        <option key={ageGroup} value={ageGroup}>
                          {ageGroup}
                        </option>
                      ))}
                    </select>
                    {errors.ageGroup ? <p className="text-xs text-rose-600">{errors.ageGroup}</p> : null}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="gender" className="text-sm font-medium text-slate-800">
                      {lang === "bn" ? "লিঙ্গ (ঐচ্ছিক)" : "Gender (optional)"}
                    </label>
                    <select
                      id="gender"
                      value={form.gender}
                      onChange={(event) => setForm((prev) => ({ ...prev, gender: event.target.value }))}
                      className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <option value="">{lang === "bn" ? "নির্বাচন করুন" : "Select gender"}</option>
                      {genderOptions.map((gender) => (
                        <option key={gender} value={gender}>
                          {gender}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="district" className="text-sm font-medium text-slate-800">
                    {lang === "bn" ? "জেলা" : "District"}
                  </label>
                  <input
                    id="district"
                    type="text"
                    value={form.district}
                    onChange={(event) => setForm((prev) => ({ ...prev, district: event.target.value }))}
                    placeholder={lang === "bn" ? "যেমন: সিলেট" : "e.g. Sylhet"}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="language" className="text-sm font-medium text-slate-800">
                    {lang === "bn" ? "ভাষা" : "Language"}
                  </label>
                  <select
                    id="language"
                    value={form.language}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        language: event.target.value as "bn" | "en"
                      }))
                    }
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="bn">{lang === "bn" ? "বাংলা" : "Bangla"}</option>
                    <option value="en">English</option>
                  </select>
                  {errors.language ? <p className="text-xs text-rose-600">{errors.language}</p> : null}
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <label className="flex items-start gap-3 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.consent}
                      onChange={(event) => setForm((prev) => ({ ...prev, consent: event.target.checked }))}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-primary focus:ring-ring"
                    />
                    <span>
                      {lang === "bn"
                        ? "আমি বুঝেছি এটি একটি প্রাথমিক গাইডলাইন/স্ক্রিনিং প্ল্যাটফর্ম, মেডিকেল ডায়াগনসিস নয়।"
                        : "I understand this is a preliminary screening/guidance platform, not a medical diagnosis."}
                    </span>
                  </label>
                  {errors.consent ? <p className="mt-2 text-xs text-rose-600">{errors.consent}</p> : null}
                </div>

                <Button type="submit" className="h-12 w-full" disabled={isSubmitting}>
                  {lang === "bn" ? "রেজিস্ট্রেশন সম্পন্ন করুন" : "Complete Registration"}
                </Button>
              </form>

              <p className="mt-4 text-xs text-slate-500">{copy.helper[lang]}</p>
            </SurfaceCard>
          </motion.section>
        </div>

        <LoadingStatusModal
          open={modalOpen}
          status={modalState.status}
          title={modalState.title}
          subtitle={modalState.subtitle}
        />
      </main>
    </AppBackdrop>
  );
}
