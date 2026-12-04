"use client";

import { useActionState } from "react";
import { ACCOUNT_IDLE, PASSWORD_MIN } from "@/lib/account";
import { loginAction, registerAction } from "@/lib/actions/auth";
import { FormAlert, Honeypot, SubmitButton, TextField, useFocusFirstError } from "../forms/fields";

/*
 * Sign-in and registration forms. Validation and every message come from the
 * server actions (zod); `key={state.attempt}` re-mounts the fields after a
 * failed submit with the echoed values (passwords are never echoed).
 */

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, action, pending] = useActionState(loginAction, ACCOUNT_IDLE);
  const formRef = useFocusFirstError(state);
  const attempt = state.status === "error" ? state.attempt : 0;

  return (
    <form ref={formRef} action={action} noValidate className="flex flex-col gap-8" key={attempt}>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <FormAlert state={state} />
      <TextField name="email" label="Email" type="email" autoComplete="email" inputMode="email" state={state} />
      <TextField name="password" label="Password" type="password" autoComplete="current-password" state={state} />
      <div className="pt-2">
        <SubmitButton pending={pending} label="Sign in" pendingLabel="Signing in…" />
      </div>
      <p className="text-xs leading-relaxed text-muted">
        Forgotten your password? Our concierge can reset it for you: write to us from the contact page.
      </p>
    </form>
  );
}

export function RegisterForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, action, pending] = useActionState(registerAction, ACCOUNT_IDLE);
  const formRef = useFocusFirstError(state);
  const attempt = state.status === "error" ? state.attempt : 0;

  return (
    <form ref={formRef} action={action} noValidate className="relative flex flex-col gap-8" key={attempt}>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <Honeypot />
      <FormAlert state={state} />
      <TextField name="name" label="Full name" autoComplete="name" state={state} />
      <TextField name="email" label="Email" type="email" autoComplete="email" inputMode="email" state={state} />
      <TextField
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        hint={`At least ${PASSWORD_MIN} characters, with a letter and a number.`}
        state={state}
      />
      <div className="pt-2">
        <SubmitButton pending={pending} label="Create account" pendingLabel="Creating your account…" />
      </div>
      <p className="text-xs leading-relaxed text-muted">
        Orders you have already placed with this email will appear in your account. Your bag and wishlist stay as they are.
      </p>
    </form>
  );
}
