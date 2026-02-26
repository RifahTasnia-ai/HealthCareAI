"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/prototype/app-shell";
import { ProtectedRoute } from "@/components/prototype/protected-route";
import { SurfaceCard } from "@/components/prototype/ui";
import { Button } from "@/components/ui/button";
import { usePrototype } from "@/components/providers/prototype-provider";
import { ageGroups, genderOptions } from "@/lib/prototype-data";
import { addDaysISO, findUserById, toSessionUser, updateUserById } from "@/lib/prototype-storage";

type ProfileForm = {
  fullName: string;
  ageGroup: string;
  age: string;
  gender: string;
  district: string;
  reminderCycleDays: string;
};

function ProfileContent() {
  const { lang, user, setSessionUser, showToast } = usePrototype();
  const [form, setForm] = React.useState<ProfileForm>({
    fullName: "",
    ageGroup: "",
    age: "",
    gender: "",
    district: "",
    reminderCycleDays: "30"
  });

  React.useEffect(() => {
    if (!user) {
      return;
    }
    const stored = findUserById(user.id);
    setForm({
      fullName: user.fullName,
      ageGroup: user.ageGroup,
      age: stored?.age ? String(stored.age) : user.age ? String(user.age) : "",
      gender: user.gender ?? "",
      district: user.district,
      reminderCycleDays: String(stored?.reminderCycleDays ?? 30)
    });
  }, [user]);

  if (!user) {
    return null;
  }

  const onSave = () => {
    const days = Number.parseInt(form.reminderCycleDays, 10);
    const safeDays = Number.isFinite(days) && days > 0 ? days : 30;
    const parsedAge = Number.parseInt(form.age, 10);
    const safeAge = Number.isFinite(parsedAge) && parsedAge > 0 ? parsedAge : undefined;

    const updated = updateUserById(user.id, (current) => ({
      ...current,
      fullName: form.fullName.trim() || current.fullName,
      ageGroup: form.ageGroup || current.ageGroup,
      age: safeAge ?? current.age,
      gender: form.gender || undefined,
      district: form.district.trim() || current.district,
      reminderCycleDays: safeDays,
      nextCheckinAt: addDaysISO(new Date().toISOString(), safeDays)
    }));

    if (!updated) {
      return;
    }

    setSessionUser(toSessionUser(updated));

    showToast(lang === "bn" ? "প্রোফাইল আপডেট হয়েছে" : "Profile updated", "success");
  };

  const stored = findUserById(user.id);

  return (
    <AppShell
      active="profile"
      title={lang === "bn" ? "প্রোফাইল" : "Profile"}
      subtitle={
        lang === "bn"
          ? "প্রোফাইল এবং রিমাইন্ডার সেটিংস আপডেট করুন"
          : "Update profile and reminder settings"
      }
    >
      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <SurfaceCard className="rounded-3xl border-0 shadow-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="fullName" className="text-sm font-medium text-slate-800">
                  {lang === "bn" ? "পূর্ণ নাম" : "Full Name"}
                </label>
                <input
                  id="fullName"
                  type="text"
                  value={form.fullName}
                  onChange={(event) => setForm((prev) => ({ ...prev, fullName: event.target.value }))}
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="ageGroup" className="text-sm font-medium text-slate-800">
                  {lang === "bn" ? "বয়সের গ্রুপ" : "Age Group"}
                </label>
                <select
                  id="ageGroup"
                  value={form.ageGroup}
                  onChange={(event) => setForm((prev) => ({ ...prev, ageGroup: event.target.value }))}
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">{lang === "bn" ? "নির্বাচন করুন" : "Select"}</option>
                  {ageGroups.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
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
                <label htmlFor="gender" className="text-sm font-medium text-slate-800">
                  {lang === "bn" ? "লিঙ্গ" : "Gender"}
                </label>
                <select
                  id="gender"
                  value={form.gender}
                  onChange={(event) => setForm((prev) => ({ ...prev, gender: event.target.value }))}
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">{lang === "bn" ? "নির্বাচন করুন" : "Select"}</option>
                  {genderOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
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
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reminderCycleDays" className="text-sm font-medium text-slate-800">
                  {lang === "bn" ? "রিমাইন্ডার সাইকেল (দিন)" : "Reminder Cycle (days)"}
                </label>
                <input
                  id="reminderCycleDays"
                  type="number"
                  min={7}
                  value={form.reminderCycleDays}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, reminderCycleDays: event.target.value }))
                  }
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>

            <div className="mt-5">
              <Button onClick={onSave} className="h-11">
                {lang === "bn" ? "সেভ করুন" : "Save Changes"}
              </Button>
            </div>
          </SurfaceCard>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <SurfaceCard className="rounded-3xl border-0 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">
              {lang === "bn" ? "রিমাইন্ডার স্ট্যাটাস" : "Reminder Status"}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {lang === "bn" ? "ইমেইল" : "Email"}: {user.email}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              {lang === "bn" ? "পরবর্তী চেক-ইন" : "Next check-in"}:{" "}
              {stored
                ? new Date(stored.nextCheckinAt).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US")
                : "-"}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              {lang === "bn" ? "রিমাইন্ডার ইমেইল" : "Reminder Email"}:{" "}
              {stored?.preferences.reminderEmailEnabled
                ? lang === "bn"
                  ? "চালু"
                  : "Enabled"
                : lang === "bn"
                  ? "বন্ধ"
                  : "Disabled"}
            </p>
          </SurfaceCard>
        </motion.section>
      </div>
    </AppShell>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}
