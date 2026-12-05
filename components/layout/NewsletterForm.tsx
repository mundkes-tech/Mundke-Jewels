"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useActionState, useId } from "react";
import { subscribeToNewsletter, type NewsletterState } from "@/lib/actions/newsletter";
import { EASE_LUXE } from "@/lib/motion";

const INITIAL: NewsletterState = { status: "idle" };

/** Newsletter sign-up, saved to MongoDB through a server action (works before hydration too). */
export default function NewsletterForm() {
  const id = useId();
  const errorId = useId();
  const [state, formAction, pending] = useActionState(subscribeToNewsletter, INITIAL);
  const error = state.status === "error" ? state.message : null;

  return (
    <div className="relative min-h-[3.5rem]">
      <AnimatePresence mode="wait" initial={false}>
        {state.status === "subscribed" ? (
          <motion.div
            key="done"
            role="status"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE_LUXE }}
            className="flex min-h-14 flex-col justify-center gap-1.5"
          >
            <p className="font-serif text-xl italic text-gold-soft">Thank you. Our letters will find you soon.</p>
            <p className="text-xs tracking-wide text-cream/55">You are on the list for first looks and private viewings.</p>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            action={formAction}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: EASE_LUXE }}
          >
            <div
              className={`group flex items-center border-b transition-colors duration-500 focus-within:border-gold ${
                error ? "border-gold-soft/70" : "border-cream/30"
              }`}
            >
              <label htmlFor={id} className="sr-only">
                Email address
              </label>
              <input
                id={id}
                type="email"
                name="email"
                required
                maxLength={254}
                autoComplete="email"
                placeholder="Your email address"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                className="h-14 w-full bg-transparent text-base tracking-wide md:text-sm text-cream placeholder:text-cream/50 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                disabled={pending}
                className="grid size-12 shrink-0 place-items-center text-cream/80 transition-colors duration-500 hover:text-gold disabled:text-gold/60"
              >
                <ArrowRight
                  aria-hidden
                  strokeWidth={1}
                  className={`size-5 transition-transform duration-500 group-focus-within:translate-x-1 ${pending ? "animate-pulse" : ""}`}
                />
              </button>
            </div>
            <AnimatePresence>
              {error && (
                <motion.p
                  id={errorId}
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.4, ease: EASE_LUXE }}
                  className="overflow-hidden"
                >
                  <span className="block pt-3 text-xs tracking-wide text-gold-soft">{error}</span>
                </motion.p>
              )}
            </AnimatePresence>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
