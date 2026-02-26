"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import {
  LANGUAGE_STORAGE_KEY,
  SESSION_STORAGE_KEY,
  defaultPrototypeUser,
  type Language,
  type PrototypeSession,
  type SessionUser
} from "@/lib/prototype-data";
import { writeSessionStore } from "@/lib/prototype-storage";

type ToastState = {
  id: number;
  message: string;
  variant: "success" | "warning";
};

type PrototypeContextType = {
  isReady: boolean;
  isLoggedIn: boolean;
  user: SessionUser | null;
  session: PrototypeSession | null;
  lang: Language;
  setLang: (lang: Language) => void;
  login: (user: SessionUser) => void;
  setSessionUser: (nextUser: SessionUser) => void;
  logout: () => void;
  restoreSession: () => void;
  showToast: (message: string, variant?: "success" | "warning") => void;
};

const PrototypeContext = React.createContext<PrototypeContextType | undefined>(undefined);

function readStoredLang(): Language {
  const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  return raw === "en" ? "en" : "bn";
}

function parseSession(raw: string | null): PrototypeSession | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<PrototypeSession> & {
      loginAt?: string;
      user?: Partial<SessionUser> & { name?: string };
    };
    if (!parsed.isLoggedIn || !parsed.user || (!parsed.createdAt && !parsed.loginAt)) {
      return null;
    }
    return {
      isLoggedIn: true,
      user: {
        id: parsed.user.id ?? defaultPrototypeUser.id,
        fullName: parsed.user.fullName ?? parsed.user.name ?? defaultPrototypeUser.fullName,
        email: parsed.user.email ?? defaultPrototypeUser.email,
        ageGroup: parsed.user.ageGroup ?? defaultPrototypeUser.ageGroup,
        district: parsed.user.district ?? defaultPrototypeUser.district,
        language: parsed.user.language ?? defaultPrototypeUser.language,
        onboardingCompleted:
          typeof parsed.user.onboardingCompleted === "boolean"
            ? parsed.user.onboardingCompleted
            : defaultPrototypeUser.onboardingCompleted,
        gender: parsed.user.gender ?? defaultPrototypeUser.gender,
        age:
          typeof parsed.user.age === "number"
            ? parsed.user.age
            : defaultPrototypeUser.age
      },
      createdAt: parsed.createdAt ?? parsed.loginAt ?? new Date().toISOString()
    };
  } catch {
    return null;
  }
}

export function PrototypeProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = React.useState<PrototypeSession | null>(null);
  const [lang, setLangState] = React.useState<Language>("bn");
  const [isReady, setIsReady] = React.useState(false);
  const [toast, setToast] = React.useState<ToastState | null>(null);

  const showToast = React.useCallback((message: string, variant: "success" | "warning" = "success") => {
    setToast({
      id: Date.now(),
      message,
      variant
    });
  }, []);

  React.useEffect(() => {
    if (!toast) {
      return;
    }
    const timeout = window.setTimeout(() => setToast(null), 2000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const restoreSession = React.useCallback(() => {
    const nextLang = readStoredLang();

    const parsedSession = parseSession(window.localStorage.getItem(SESSION_STORAGE_KEY));
    if (parsedSession) {
      setSession(parsedSession);
      setLangState(parsedSession.user.language ?? nextLang);
    } else {
      writeSessionStore(null);
      setSession(null);
      setLangState(nextLang);
    }
    setIsReady(true);
  }, []);

  React.useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const setLang = React.useCallback((next: Language) => {
    setLangState(next);
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    setSession((current) => {
      if (!current) {
        return current;
      }
      const nextSession: PrototypeSession = {
        ...current,
        user: {
          ...current.user,
          language: next
        }
      };
      writeSessionStore(nextSession);
      return nextSession;
    });
  }, []);

  const login = React.useCallback((user: SessionUser) => {
    const nextSession: PrototypeSession = {
      isLoggedIn: true,
      user,
      createdAt: new Date().toISOString()
    };
    setSession(nextSession);
    writeSessionStore(nextSession);
  }, []);

  const setSessionUser = React.useCallback((nextUser: SessionUser) => {
    setSession((current) => {
      if (!current) {
        return current;
      }
      const nextSession: PrototypeSession = {
        ...current,
        user: nextUser
      };
      writeSessionStore(nextSession);
      return nextSession;
    });
  }, []);

  const logout = React.useCallback(() => {
    setSession(null);
    writeSessionStore(null);
    const message = lang === "bn" ? "সফলভাবে লগআউট হয়েছে" : "Logged out successfully";
    showToast(message);
  }, [lang, showToast]);

  const contextValue = React.useMemo<PrototypeContextType>(
    () => ({
      isReady,
      isLoggedIn: Boolean(session?.isLoggedIn),
      user: session?.user ?? null,
      session,
      lang,
      setLang,
      login,
      setSessionUser,
      logout,
      restoreSession,
      showToast
    }),
    [isReady, session, lang, setLang, login, setSessionUser, logout, restoreSession, showToast]
  );

  return (
    <PrototypeContext.Provider value={contextValue}>
      {children}
      <AnimatePresence>
        {toast ? (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`fixed right-4 top-4 z-[120] flex items-center gap-2 rounded-xl border bg-white px-3 py-2 text-sm font-medium shadow-card ${
              toast.variant === "warning"
                ? "border-amber-200 text-amber-700"
                : "border-emerald-200 text-emerald-700"
            }`}
            role="status"
            aria-live="polite"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{toast.message}</span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </PrototypeContext.Provider>
  );
}

export function usePrototype() {
  const context = React.useContext(PrototypeContext);
  if (!context) {
    throw new Error("usePrototype must be used within PrototypeProvider");
  }
  return context;
}
