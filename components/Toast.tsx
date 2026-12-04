"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Check } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EASE_LUXE } from "@/lib/motion";
import { useIsClient } from "@/lib/use-is-client";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastState {
  id: number;
  message: string;
  action?: ToastAction;
}

/**
 * Small, elegant confirmation toast. Usage:
 *   const toast = useToast();  toast.show("Saved", { label: "Undo", onClick });  render {toast.node}
 * Toasts with an action stay a little longer so there is time to use it.
 */
export function useToast(duration = 2800) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const dismiss = useCallback(() => {
    window.clearTimeout(timer.current);
    setToast(null);
  }, []);

  const show = useCallback(
    (message: string, action?: ToastAction) => {
      window.clearTimeout(timer.current);
      setToast({ id: Date.now(), message, action });
      timer.current = window.setTimeout(() => setToast(null), action ? duration + 2700 : duration);
    },
    [duration],
  );

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return { show, dismiss, node: <ToastViewport toast={toast} onDismiss={dismiss} /> };
}

function ToastViewport({ toast, onDismiss }: { toast: ToastState | null; onDismiss: () => void }) {
  const isClient = useIsClient();
  const reduce = useReducedMotion();
  if (!isClient) return null;

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-5 md:bottom-10"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : 8 }}
            transition={{ duration: reduce ? 0 : 0.6, ease: EASE_LUXE }}
            className={`flex items-center gap-4 bg-ink py-3 pl-6 text-cream ${toast.action ? "pr-3" : "pr-6"}`}
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-full border border-gold-soft/60">
              <Check aria-hidden strokeWidth={1.4} className="size-3.5 text-gold-soft" />
            </span>
            <span className="py-1 font-serif text-lg italic leading-tight">{toast.message}</span>
            {toast.action && (
              <button
                type="button"
                onClick={() => {
                  toast.action?.onClick();
                  onDismiss();
                }}
                className="eyebrow pointer-events-auto ml-2 min-h-11 border-l border-cream/15 pl-5 pr-3 text-[0.62rem] text-gold-soft transition-colors duration-500 hover:text-cream"
              >
                <span className="link-underline">{toast.action.label}</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body,
  );
}
