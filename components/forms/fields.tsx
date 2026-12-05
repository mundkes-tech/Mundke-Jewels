"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, type ReactNode } from "react";
import type { AccountFormState } from "@/lib/account";
import { HONEYPOT_FIELD, type EnquiryFormState } from "@/lib/enquiry";
import { EASE_LUXE } from "@/lib/motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { buttonClasses } from "../ui/Button";

/*
 * Shared pieces for the enquiry forms: underlined fields in the house style,
 * inline errors from the server action, the honeypot, the submit button and
 * the success panel. Validation lives on the server (zod), so forms use
 * noValidate and every message reads the same. Shared by the enquiry and
 * account forms (both states carry the same "error" shape).
 */

type FormState = EnquiryFormState | AccountFormState;

interface FieldProps {
  name: string;
  label: string;
  state: FormState;
  optional?: boolean;
  hint?: string;
  className?: string;
}

function useField(name: string, state: FormState) {
  const id = useId();
  const error = state.status === "error" ? state.fieldErrors[name] : undefined;
  const defaultValue = state.status === "error" ? (state.values[name] ?? "") : "";
  const describedBy = [error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  return { id, error, defaultValue, describedBy };
}

const controlBase =
  "w-full border-0 border-b bg-transparent px-0 text-base text-charcoal md:text-[0.95rem] transition-colors duration-500 placeholder:text-muted/55 focus:outline-none";
const controlTone = (error?: string) => (error ? "border-maroon/60 focus:border-maroon" : "border-charcoal/20 hover:border-charcoal/40 focus:border-gold");

function Label({ htmlFor, label, optional }: { htmlFor: string; label: string; optional?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="eyebrow block text-[0.58rem] text-charcoal/75">
      {label}
      {optional && <span className="ml-2 font-sans normal-case tracking-normal text-muted">(optional)</span>}
    </label>
  );
}

function FieldMessage({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  return (
    <>
      {hint && !error && <p className="mt-2 text-xs leading-relaxed text-muted">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm italic leading-snug text-maroon">
          {error}
        </p>
      )}
    </>
  );
}

export function TextField({
  type = "text",
  autoComplete,
  placeholder,
  inputMode,
  min,
  ...props
}: FieldProps & {
  type?: "text" | "email" | "tel" | "url" | "date" | "password";
  autoComplete?: string;
  placeholder?: string;
  inputMode?: "text" | "email" | "tel" | "url";
  min?: string;
}) {
  const { id, error, defaultValue, describedBy } = useField(props.name, props.state);
  return (
    <div className={props.className}>
      <Label htmlFor={id} label={props.label} optional={props.optional} />
      <input
        id={id}
        name={props.name}
        type={type}
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        placeholder={placeholder}
        inputMode={inputMode}
        min={min}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`${controlBase} ${controlTone(error)} mt-2 h-12`}
      />
      <FieldMessage id={id} error={error} hint={props.hint} />
    </div>
  );
}

export function TextArea({ rows = 5, placeholder, ...props }: FieldProps & { rows?: number; placeholder?: string }) {
  const { id, error, defaultValue, describedBy } = useField(props.name, props.state);
  return (
    <div className={props.className}>
      <Label htmlFor={id} label={props.label} optional={props.optional} />
      <textarea
        id={id}
        name={props.name}
        rows={rows}
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`${controlBase} ${controlTone(error)} mt-3 resize-y py-2 leading-relaxed`}
      />
      <FieldMessage id={id} error={error} hint={props.hint} />
    </div>
  );
}

export function SelectField({ options, placeholder = "Please choose", ...props }: FieldProps & { options: readonly string[]; placeholder?: string }) {
  const { id, error, defaultValue, describedBy } = useField(props.name, props.state);
  return (
    <div className={props.className}>
      <Label htmlFor={id} label={props.label} optional={props.optional} />
      <div className="relative mt-2">
        <select
          id={id}
          name={props.name}
          defaultValue={defaultValue}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${controlBase} ${controlTone(error)} h-12 cursor-pointer appearance-none pr-8`}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden strokeWidth={1} className="pointer-events-none absolute right-0 top-1/2 size-4 -translate-y-1/2 text-gold-ink" />
      </div>
      <FieldMessage id={id} error={error} hint={props.hint} />
    </div>
  );
}

/** Invisible to people (off-screen, skipped by Tab and screen readers); bots fill it and are quietly ignored. */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
      <label>
        Website
        <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

/** Form-level message (rate limit, server trouble, or "a few details need attention"). */
export function FormAlert({ state }: { state: FormState }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {state.status === "error" && (
        <motion.p
          key={state.attempt}
          role="alert"
          initial={{ opacity: 0, y: reduce ? 0 : -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.45, ease: EASE_LUXE }}
          className="border-l border-maroon/60 pl-4 text-sm leading-relaxed text-maroon"
        >
          {state.message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function SubmitButton({ pending, label, pendingLabel }: { pending: boolean; label: string; pendingLabel: string }) {
  const reduce = useReducedMotion();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={buttonClasses("primary", "dark", "relative w-full overflow-hidden disabled:opacity-100 sm:w-auto sm:min-w-[16rem]")}
    >
      {pending ? pendingLabel : label}
      {pending && (
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-px overflow-hidden">
          <motion.span
            className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-gold-soft to-transparent"
            initial={{ left: "-33%" }}
            animate={{ left: "100%" }}
            transition={{ duration: reduce ? 0 : 1.6, ease: "easeInOut", repeat: Infinity }}
          />
        </span>
      )}
    </button>
  );
}

/** Moves focus to the first invalid field after a failed submit (keyboard and screen-reader friendly). */
export function useFocusFirstError(state: FormState) {
  const formRef = useRef<HTMLFormElement>(null);
  const attempt = state.status === "error" ? state.attempt : 0;
  useEffect(() => {
    if (!attempt) return;
    const first = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    first?.focus({ preventScroll: false });
  }, [attempt]);
  return formRef;
}

export function FormSuccess({ title, children }: { title: ReactNode; children: ReactNode }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, y: reduce ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.8, ease: EASE_LUXE }}
      className="flex flex-col items-start bg-ivory/70 px-7 py-12 md:px-12 md:py-16"
    >
      <span aria-hidden className="h-px w-12 bg-gold" />
      <h3 ref={ref} tabIndex={-1} className="mt-8 font-serif text-[2rem] leading-tight focus:outline-none md:text-[2.5rem]">
        {title}
      </h3>
      <div className="mt-5 max-w-[46ch] leading-relaxed text-muted">{children}</div>
      <Link href="/shop" className={buttonClasses("text", "dark", "mt-8")}>
        <span className="link-underline [--underline-color:var(--color-gold)]">Explore the collection</span>
      </Link>
    </motion.div>
  );
}
