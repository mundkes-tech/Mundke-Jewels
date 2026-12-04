"use client";

import { useActionState } from "react";
import { submitContactEnquiry } from "@/lib/actions/enquiry";
import { IDLE_STATE } from "@/lib/enquiry";
import { FormAlert, FormSuccess, Honeypot, SubmitButton, TextArea, TextField, useFocusFirstError } from "./fields";

/** Contact form → Enquiry { type: "contact" } via a server action (works before hydration too). */
export default function ContactForm() {
  const [state, action, pending] = useActionState(submitContactEnquiry, IDLE_STATE);
  const formRef = useFocusFirstError(state);

  if (state.status === "success") {
    return (
      <FormSuccess
        title={
          <>
            Thank you{state.firstName ? <>, <em className="text-maroon">{state.firstName}</em></> : null}
          </>
        }
      >
        Your message has reached our concierge at Laxmi Road. We reply personally, usually within one working day.
      </FormSuccess>
    );
  }

  return (
    <form
      ref={formRef}
      key={state.status === "error" ? state.attempt : "form"}
      action={action}
      noValidate
      aria-describedby="contact-form-note"
      className="relative flex flex-col gap-9"
    >
      <Honeypot />
      <div className="grid gap-9 sm:grid-cols-2 sm:gap-x-8">
        <TextField name="name" label="Full name" state={state} autoComplete="name" className="sm:col-span-2" />
        <TextField name="email" type="email" label="Email" state={state} autoComplete="email" inputMode="email" />
        <TextField name="phone" type="tel" label="Phone" optional state={state} autoComplete="tel" inputMode="tel" />
      </div>
      <TextArea
        name="message"
        label="Your message"
        state={state}
        rows={5}
        placeholder="An appointment, a piece you have seen, a question about sizing…"
      />
      <FormAlert state={state} />
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
        <SubmitButton pending={pending} label="Send message" pendingLabel="Sending" />
        <p id="contact-form-note" className="text-xs leading-relaxed text-muted">
          We use your details only to reply to you.
        </p>
      </div>
    </form>
  );
}
