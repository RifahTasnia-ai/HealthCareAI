import type { HealthSubmitWebhookPayload, Language } from "@/lib/prototype-data";

export type N8nFetchResult<TData = unknown> = {
  ok: boolean;
  status: number | null;
  data: TData | null;
  error: string | null;
  timedOut: boolean;
};

export const DEFAULT_N8N_TIMEOUT_MS = 15_000;

function safeParseJson<T>(raw: string): T | null {
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function n8nFetch<TPayload, TData = unknown>(
  url: string,
  payload: TPayload,
  timeoutMs = DEFAULT_N8N_TIMEOUT_MS
): Promise<N8nFetchResult<TData>> {
  if (!url) {
    return {
      ok: false,
      status: null,
      data: null,
      error: "Webhook URL is not configured",
      timedOut: false
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    const rawText = await response.text();
    const data = safeParseJson<TData>(rawText);

    return {
      ok: response.ok,
      status: response.status,
      data,
      error: response.ok ? null : `Webhook failed with status ${response.status}`,
      timedOut: false
    };
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === "AbortError";
    return {
      ok: false,
      status: null,
      data: null,
      error: isTimeout ? `Webhook timeout after ${timeoutMs}ms` : "Webhook request failed",
      timedOut: isTimeout
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function createRequestId() {
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

export function wait(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

type BuildHealthSubmitPayloadInput = {
  requestId: string;
  userId: string;
  email: string;
  fullName: string;
  language: Language;
  age: number | null;
  sex: "Male" | "Female" | "Other" | "";
  heightCm: number | null;
  weightKg: number;
  waistCm: number | null;
  bloodPressureSystolic: number | null;
  bloodPressureDiastolic: number | null;
  sleepHours: number;
  exerciseDaysPerWeek: number;
  smoking: boolean;
  alcohol: boolean;
  symptoms: string;
  knownConditions: string;
  medications: string;
};

export function buildHealthSubmitPayload(
  input: BuildHealthSubmitPayloadInput
): HealthSubmitWebhookPayload {
  return {
    requestId: input.requestId,
    userId: input.userId,
    email: input.email,
    fullName: input.fullName,
    language: input.language,
    age: input.age,
    sex: input.sex,
    heightCm: input.heightCm,
    weightKg: input.weightKg,
    waistCm: input.waistCm,
    bloodPressureSystolic: input.bloodPressureSystolic,
    bloodPressureDiastolic: input.bloodPressureDiastolic,
    sleepHours: input.sleepHours,
    exerciseDaysPerWeek: input.exerciseDaysPerWeek,
    smoking: input.smoking,
    alcohol: input.alcohol,
    symptoms: input.symptoms,
    knownConditions: input.knownConditions,
    medications: input.medications
  };
}
