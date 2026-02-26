"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";

type LoadingStatusModalProps = {
  open: boolean;
  status: "loading" | "success" | "warning";
  title: string;
  subtitle?: string;
};

export function LoadingStatusModal({
  open,
  status,
  title,
  subtitle
}: LoadingStatusModalProps) {
  const dialogRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (open) {
      dialogRef.current?.focus();
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            className="fixed inset-0 z-[140] bg-slate-900/45 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            className="fixed inset-0 z-[150] flex items-center justify-center px-4"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
          >
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              tabIndex={-1}
              className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 shadow-card outline-none"
            >
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100">
                {status === "loading" ? (
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                ) : null}
                {status === "success" ? (
                  <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                ) : null}
                {status === "warning" ? (
                  <AlertTriangle className="h-6 w-6 text-amber-600" />
                ) : null}
              </div>
              <h2 className="mt-4 text-center text-lg font-semibold tracking-tight text-slate-900">
                {title}
              </h2>
              {subtitle ? (
                <p className="mt-2 text-center text-sm text-slate-600">{subtitle}</p>
              ) : null}
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
