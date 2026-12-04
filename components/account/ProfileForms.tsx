"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useActionState } from "react";
import { ACCOUNT_IDLE, PASSWORD_MIN, type AccountFormState } from "@/lib/account";
import { changePasswordAction, updateNameAction } from "@/lib/actions/auth";
import { EASE_LUXE } from "@/lib/motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { FormAlert, SubmitButton, TextField, useFocusFirstError } from "../forms/fields";

function Saved({ state }: { state: AccountFormState }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {state.status === "success" && (
        <motion.p
          role="status"
          initial={{ opacity: 0, y: reduce ? 0 : -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.45, ease: EASE_LUXE }}
          className="border-l border-gold pl-4 text-sm leading-relaxed text-charcoal"
        >
          {state.message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/** Edit the account name (the navbar greeting follows after the save). */
export function NameForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState(updateNameAction, ACCOUNT_IDLE);
  const formRef = useFocusFirstError(state);
  const attempt = state.status === "error" ? state.attempt : 0;
  // Echo the failed value, otherwise show the saved one.
  const seeded: AccountFormState = state.status === "error" ? state : { status: "error", message: "", fieldErrors: {}, values: { name }, attempt: 0 };

  return (
    <form ref={formRef} action={action} noValidate className="flex flex-col gap-7" key={attempt}>
      <FormAlert state={state} />
      <Saved state={state} />
      <TextField name="name" label="Full name" autoComplete="name" state={seeded} />
      <div>
        <SubmitButton pending={pending} label="Save name" pendingLabel="Saving…" />
      </div>
    </form>
  );
}

/** Change password: current, new, and the new one again. */
export function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, ACCOUNT_IDLE);
  const formRef = useFocusFirstError(state);
  const attempt = state.status === "error" ? state.attempt : state.status === "success" ? -1 : 0;

  return (
    <form ref={formRef} action={action} noValidate className="flex flex-col gap-7" key={attempt}>
      <FormAlert state={state} />
      <Saved state={state} />
      <TextField name="currentPassword" label="Current password" type="password" autoComplete="current-password" state={state} />
      <TextField
        name="newPassword"
        label="New password"
        type="password"
        autoComplete="new-password"
        hint={`At least ${PASSWORD_MIN} characters, with a letter and a number.`}
        state={state}
      />
      <TextField name="confirmPassword" label="Confirm new password" type="password" autoComplete="new-password" state={state} />
      <div>
        <SubmitButton pending={pending} label="Change password" pendingLabel="Changing…" />
      </div>
    </form>
  );
}
