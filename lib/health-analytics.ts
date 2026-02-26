import { sylhetDoctorsSeed } from "@/data/sylhet-doctors";
import {
  recommendationMappings,
  type DoctorProfile,
  type FutureN8nPayloadPreview,
  type HealthHistoryRecord,
  type RiskStatus,
  type SessionUser,
  type TrendDirection
} from "@/lib/prototype-data";

export type DashboardAnalytics = {
  latest: HealthHistoryRecord | null;
  previous: HealthHistoryRecord | null;
  averages: {
    sleep: number;
    exercise: number;
    bmi: number;
    symptoms: number;
  };
  trends: {
    bmi: TrendDirection;
    sleep: TrendDirection;
    exercise: TrendDirection;
    symptoms: TrendDirection;
  };
  riskStatus: RiskStatus;
  riskFlagCount: number;
  healthScore: number;
  changeVsPrevious: "improved" | "worse" | "same";
  alerts: string[];
};

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function calculateBmi(weightKg: number, heightCm?: number) {
  const safeHeight = heightCm && heightCm > 0 ? heightCm : 170;
  const bmi = weightKg / ((safeHeight / 100) * (safeHeight / 100));
  return Number(bmi.toFixed(1));
}

export function bmiCategory(bmi: number) {
  if (bmi < 18.5) {
    return "Underweight" as const;
  }
  if (bmi < 25) {
    return "Normal" as const;
  }
  if (bmi < 30) {
    return "Overweight" as const;
  }
  return "Obese" as const;
}

export function deriveRiskStatus(input: {
  bmi: number;
  sleepHours: number;
  exerciseDays: number;
  symptoms: string[];
  existingConditions?: string[];
  smoking?: "No" | "Sometimes" | "Yes" | boolean;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
}): RiskStatus {
  const normalizedSymptoms = input.symptoms.map((s) => s.toLowerCase());
  const hasSevereSymptom =
    normalizedSymptoms.includes("breathing issue") ||
    normalizedSymptoms.includes("breathing_issue") ||
    normalizedSymptoms.includes("breathing issue at night") ||
    normalizedSymptoms.includes("chest pain") ||
    normalizedSymptoms.includes("chest_pain");
  const hasRiskCondition = (input.existingConditions ?? []).some((c) =>
    ["Heart Disease", "Hypertension", "Diabetes"].includes(c)
  );
  const hasHighBp =
    (input.bloodPressureSystolic ?? 0) >= 140 || (input.bloodPressureDiastolic ?? 0) >= 90;

  if (hasSevereSymptom || input.bmi >= 30 || hasHighBp) {
    return "consult";
  }

  const needsWatch =
    input.bmi >= 26 ||
    input.sleepHours < 6 ||
    input.exerciseDays < 2 ||
    normalizedSymptoms.some((s) => ["fever", "cough", "weakness", "dizziness"].includes(s)) ||
    hasRiskCondition ||
    input.smoking === "Yes" ||
    input.smoking === true;
  return needsWatch ? "watch" : "good";
}

export function computeHealthScore(input: {
  bmi: number;
  sleepHours: number;
  exerciseDays: number;
  symptomsCount: number;
  smoking?: "No" | "Sometimes" | "Yes" | boolean;
}) {
  let score = 100;
  score -= Math.abs(input.bmi - 22) * 2.2;
  score += input.sleepHours >= 7 ? 8 : input.sleepHours >= 6 ? 2 : -8;
  score += input.exerciseDays >= 4 ? 10 : input.exerciseDays >= 2 ? 3 : -6;
  score -= input.symptomsCount * 6;
  if (input.smoking === "Yes" || input.smoking === true) {
    score -= 8;
  }
  if (input.smoking === "Sometimes") {
    score -= 4;
  }
  return Math.round(clamp(score, 35, 98));
}

export function trendDirection(values: number[], threshold = 0.15): TrendDirection {
  if (values.length < 2) {
    return "stable";
  }
  const latest = values[0];
  const previous = values[1];
  const delta = latest - previous;
  if (Math.abs(delta) <= threshold) {
    return "stable";
  }
  return delta > 0 ? "up" : "down";
}

function average(values: number[]) {
  if (values.length === 0) {
    return 0;
  }
  return Number((values.reduce((acc, value) => acc + value, 0) / values.length).toFixed(1));
}

export function computeDashboardAnalytics(records: HealthHistoryRecord[]): DashboardAnalytics {
  const sorted = [...records].sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1));
  const latest = sorted[0] ?? null;
  const previous = sorted[1] ?? null;

  const latestN = sorted.slice(0, 5);
  const bmiValues = latestN.map((row) => row.derived.bmi);
  const sleepValues = latestN.map((row) => row.measurements.sleepHours);
  const exerciseValues = latestN.map((row) => row.measurements.exerciseDays);
  const symptomValues = latestN.map((row) => row.symptoms.length);

  const riskFlagCount = latestN.filter((row) => row.derived.riskStatus !== "good").length;
  const riskStatus = latest?.derived.riskStatus ?? "good";
  const healthScore = latest?.derived.healthScore ?? 78;

  const alerts: string[] = [];
  if (!latest) {
    alerts.push("No records yet");
  } else {
    if (latest.measurements.sleepHours < 6) {
      alerts.push("Low sleep pattern detected");
    }
    if (latest.measurements.exerciseDays < 2) {
      alerts.push("Low activity consistency");
    }
    if (latest.derived.riskStatus === "consult") {
      alerts.push("Consult clinician if symptoms persist");
    }
    if (
      (latest.measurements.bloodPressureSystolic ?? 0) >= 140 ||
      (latest.measurements.bloodPressureDiastolic ?? 0) >= 90
    ) {
      alerts.push("Blood pressure watch flag");
    }
  }

  let changeVsPrevious: "improved" | "worse" | "same" = "same";
  if (latest && previous) {
    if (latest.derived.healthScore > previous.derived.healthScore + 1) {
      changeVsPrevious = "improved";
    } else if (latest.derived.healthScore < previous.derived.healthScore - 1) {
      changeVsPrevious = "worse";
    }
  }

  return {
    latest,
    previous,
    averages: {
      sleep: average(sleepValues),
      exercise: average(exerciseValues),
      bmi: average(bmiValues),
      symptoms: average(symptomValues)
    },
    trends: {
      bmi: trendDirection(bmiValues, 0.2),
      sleep: trendDirection(sleepValues, 0.2),
      exercise: trendDirection(exerciseValues, 0.2),
      symptoms: trendDirection(symptomValues, 0.2)
    },
    riskStatus,
    riskFlagCount,
    healthScore,
    changeVsPrevious,
    alerts
  };
}

export function mapSymptomsToSpecialties(symptoms: string[]) {
  const normalized = symptoms.map((symptom) => symptom.toLowerCase());
  if (normalized.some((s) => s.includes("chest") || s.includes("breathing"))) {
    return recommendationMappings[0].preferredSpecialties;
  }
  if (normalized.some((s) => s.includes("fever") || s.includes("cough"))) {
    return recommendationMappings[1].preferredSpecialties;
  }
  if (normalized.some((s) => s.includes("dizziness") || s.includes("weakness"))) {
    return recommendationMappings[2].preferredSpecialties;
  }
  return ["Medicine"];
}

export function recommendDoctorsForSymptoms(
  symptoms: string[],
  doctors: DoctorProfile[] = sylhetDoctorsSeed
) {
  const specialties = mapSymptomsToSpecialties(symptoms);
  const filtered = doctors.filter((doctor) =>
    specialties.some((specialty) =>
      doctor.specialty.toLowerCase().includes(specialty.toLowerCase())
    )
  );
  return filtered.slice(0, 3);
}

export function buildFuturePayloadPreview(
  user: SessionUser,
  records: HealthHistoryRecord[],
  doctors: DoctorProfile[] = sylhetDoctorsSeed
): FutureN8nPayloadPreview {
  const analytics = computeDashboardAnalytics(records);
  const candidates = recommendDoctorsForSymptoms(
    analytics.latest?.symptoms ?? [],
    doctors
  );

  return {
    user: {
      fullName: user.fullName,
      email: user.email,
      district: user.district
    },
    latestRecord: analytics.latest,
    historySummary: {
      bmiTrend: analytics.trends.bmi,
      sleepTrend: analytics.trends.sleep,
      riskStatus: analytics.riskStatus,
      flags: analytics.alerts
    },
    doctorSuggestionCandidates: candidates.map((doctor) => ({
      name: doctor.name,
      specialty: doctor.specialty,
      hospital: doctor.hospital
    }))
  };
}

export function splitCommaSeparatedText(input: string) {
  return input
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function resolveAgeFromAgeGroup(ageGroup: string): number | null {
  if (!ageGroup) {
    return null;
  }
  if (ageGroup === "60+") {
    return 60;
  }
  const [min, max] = ageGroup.split("-").map((value) => Number.parseInt(value, 10));
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return null;
  }
  return Math.round((min + max) / 2);
}

export function normalizeBooleanInput(input: string | boolean | null | undefined) {
  if (typeof input === "boolean") {
    return input;
  }
  if (!input) {
    return false;
  }
  const normalized = input.toLowerCase();
  return normalized === "true" || normalized === "yes";
}
