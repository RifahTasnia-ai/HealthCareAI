"use client";

import {
  AI_JOB_STATUS_STORE_KEY,
  CHECKIN_RESULT_STORAGE_KEY,
  HISTORY_STORE_KEY,
  SESSION_STORAGE_KEY,
  USER_STORE_KEY,
  type AiJobStatusRecord,
  type CheckinResult,
  type HealthHistoryRecord,
  type PrototypeSession,
  type SessionUser,
  type StoredUser
} from "@/lib/prototype-data";

type HistoryByUser = Record<string, HealthHistoryRecord[]>;
type AiStatusByRequest = Record<string, AiJobStatusRecord>;

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.setItem(key, JSON.stringify(value));
}

function emitClientEvent(name: string, detail?: Record<string, unknown>) {
  if (!canUseStorage()) {
    return;
  }
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function toSessionUser(user: StoredUser): SessionUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    ageGroup: user.ageGroup,
    district: user.district,
    language: user.language,
    onboardingCompleted: user.onboardingCompleted,
    gender: user.gender,
    age: user.age
  };
}

export function buildSession(user: SessionUser): PrototypeSession {
  return {
    isLoggedIn: true,
    user,
    createdAt: new Date().toISOString()
  };
}

export function readUsersStore(): StoredUser[] {
  return readJson<StoredUser[]>(USER_STORE_KEY, []);
}

export function writeUsersStore(users: StoredUser[]) {
  writeJson(USER_STORE_KEY, users);
}

export function findUserByEmail(email: string): StoredUser | null {
  const normalized = normalizeEmail(email);
  const users = readUsersStore();
  return users.find((user) => normalizeEmail(user.email) === normalized) ?? null;
}

export function findUserById(userId: string): StoredUser | null {
  const users = readUsersStore();
  return users.find((user) => user.id === userId) ?? null;
}

export function upsertUser(nextUser: StoredUser) {
  const users = readUsersStore();
  const idx = users.findIndex((user) => user.id === nextUser.id);
  if (idx === -1) {
    users.unshift(nextUser);
  } else {
    users[idx] = nextUser;
  }
  writeUsersStore(users);
}

export function updateUserById(
  userId: string,
  updater: (current: StoredUser) => StoredUser
): StoredUser | null {
  const users = readUsersStore();
  const idx = users.findIndex((user) => user.id === userId);
  if (idx === -1) {
    return null;
  }
  const updated = updater(users[idx]);
  users[idx] = updated;
  writeUsersStore(users);
  return updated;
}

export function readSessionStore(): PrototypeSession | null {
  return readJson<PrototypeSession | null>(SESSION_STORAGE_KEY, null);
}

export function writeSessionStore(session: PrototypeSession | null) {
  if (!canUseStorage()) {
    return;
  }
  if (!session) {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }
  writeJson(SESSION_STORAGE_KEY, session);
}

export function readHistoryStore(): HistoryByUser {
  return readJson<HistoryByUser>(HISTORY_STORE_KEY, {});
}

export function writeHistoryStore(historyByUser: HistoryByUser) {
  writeJson(HISTORY_STORE_KEY, historyByUser);
}

export function getHistoryByUserId(userId: string): HealthHistoryRecord[] {
  const historyByUser = readHistoryStore();
  const rows = historyByUser[userId] ?? [];
  return [...rows].sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1));
}

export function appendHistoryRecord(userId: string, record: HealthHistoryRecord) {
  const historyByUser = readHistoryStore();
  const existing = historyByUser[userId] ?? [];
  historyByUser[userId] = [record, ...existing].sort((a, b) =>
    a.submittedAt < b.submittedAt ? 1 : -1
  );
  writeHistoryStore(historyByUser);
  emitClientEvent("shastho_history_updated", { userId, recordId: record.id });
}

export function updateHistoryRecordById(
  userId: string,
  recordId: string,
  updater: (record: HealthHistoryRecord) => HealthHistoryRecord
): HealthHistoryRecord | null {
  const historyByUser = readHistoryStore();
  const rows = historyByUser[userId] ?? [];
  const index = rows.findIndex((row) => row.id === recordId);
  if (index === -1) {
    return null;
  }

  const nextRecord = updater(rows[index]);
  const nextRows = [...rows];
  nextRows[index] = nextRecord;
  historyByUser[userId] = nextRows.sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1));
  writeHistoryStore(historyByUser);
  emitClientEvent("shastho_history_updated", { userId, recordId: nextRecord.id });
  return nextRecord;
}

export function hasOnboardingRecord(userId: string) {
  const rows = getHistoryByUserId(userId);
  return rows.some((row) => row.type === "onboarding");
}

export function readCheckinResultStore(): CheckinResult | null {
  return readJson<CheckinResult | null>(CHECKIN_RESULT_STORAGE_KEY, null);
}

export function writeCheckinResultStore(result: CheckinResult | null) {
  if (!canUseStorage()) {
    return;
  }
  if (!result) {
    window.localStorage.removeItem(CHECKIN_RESULT_STORAGE_KEY);
    emitClientEvent("shastho_checkin_result_updated", { hasResult: false });
    return;
  }
  writeJson(CHECKIN_RESULT_STORAGE_KEY, result);
  emitClientEvent("shastho_checkin_result_updated", { hasResult: true, resultId: result.id });
}

export function readAiJobStatusStore(): AiStatusByRequest {
  return readJson<AiStatusByRequest>(AI_JOB_STATUS_STORE_KEY, {});
}

export function writeAiJobStatusStore(store: AiStatusByRequest) {
  writeJson(AI_JOB_STATUS_STORE_KEY, store);
}

export function upsertAiJobStatus(record: AiJobStatusRecord) {
  const store = readAiJobStatusStore();
  store[record.requestId] = record;
  writeAiJobStatusStore(store);
  emitClientEvent("shastho_ai_status_updated", {
    requestId: record.requestId,
    userId: record.userId,
    status: record.status
  });
}

export function getAiJobStatusByRequestId(requestId: string): AiJobStatusRecord | null {
  const store = readAiJobStatusStore();
  return store[requestId] ?? null;
}

export function getLatestAiJobStatusForUser(userId: string): AiJobStatusRecord | null {
  const records = Object.values(readAiJobStatusStore())
    .filter((item) => item.userId === userId)
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  return records[0] ?? null;
}

export function addDaysISO(baseDateISO: string, days: number) {
  const date = new Date(baseDateISO);
  date.setDate(date.getDate() + days);
  return date.toISOString();
}
