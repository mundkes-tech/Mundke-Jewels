"use client";

import { useActionState } from "react";
import { submitCustomDesignEnquiry } from "@/lib/actions/enquiry";
import { BUDGET_RANGES, DESIGN_METALS, DESIGN_OCCASIONS, IDLE_STATE, PIECE_TYPES } from "@/lib/enquiry";
import { FormAlert, FormSuccess, Honeypot, SubmitButton, SelectField, TextArea, TextField, useFocusFirstError } from "./fields";

/** Commission enquiry → Enquiry { type: "custom-design" }. No uploads: an optional reference link instead. */
export default function CustomDesignForm() {
  const [state, action, pending] = useActionState(submitCustomDesignEnquiry, IDLE_STATE);
  const formRef = useFocusFirstError(state);

  if (state.status === "success") {
    return (
      <FormSuccess
        title={
          <>
            Your piece has <em className="text-maroon">begun</em>
          </>
        }
      >
        Thank you{state.firstName ? `, ${state.firstName}` : ""}. One of our designers will call you within two working days to arrange
        your first consultation, in person at Laxmi Road or by video.
      </FormSuccess>
    );
  }

  return (
    <form
      ref={formRef}
      key={state.status === "error" ? state.attempt : "form"}
      action={action}
      noValidate
      className="relative flex flex-col gap-9"
    >
      <Honeypot />
      <fieldset className="grid gap-9 sm:grid-cols-2 sm:gap-x-8">
        <legend className="sr-only">Your piece</legend>
        <SelectField name="pieceType" label="The piece" options={PIECE_TYPES} state={state} />
        <SelectField name="metal" label="Metal" options={DESIGN_METALS} state={state} />
        <SelectField name="budgetRange" label="Budget" options={BUDGET_RANGES} state={state} />
        <SelectField name="occasion" label="Occasion" optional options={DESIGN_OCCASIONS} state={state} />
        <TextField name="neededBy" type="date" label="Needed by" optional state={state} hint="Most commissions take 4 to 8 weeks." />
        <TextField
          name="referenceLink"
          type="url"
          label="Reference link"
          optional
          state={state}
          inputMode="url"
          placeholder="https://"
          hint="A Pinterest board, a photo link, an heirloom you love."
        />
      </fieldset>
      <TextArea
        name="message"
        label="Describe your idea"
        state={state}
        rows={5}
        placeholder="Stones, motifs, a family piece to remodel, who it is for…"
      />
      <fieldset className="grid gap-9 sm:grid-cols-2 sm:gap-x-8">
        <legend className="eyebrow mb-9 flex w-full items-center gap-4 pt-3 text-[0.6rem] text-gold-ink">
          <span aria-hidden className="h-px w-8 bg-current opacity-70" />
          Your details
        </legend>
        <TextField name="name" label="Full name" state={state} autoComplete="name" className="sm:col-span-2" />
        <TextField name="email" type="email" label="Email" state={state} autoComplete="email" inputMode="email" />
        <TextField name="phone" type="tel" label="Phone" optional state={state} autoComplete="tel" inputMode="tel" />
      </fieldset>
      <FormAlert state={state} />
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
        <SubmitButton pending={pending} label="Begin my commission" pendingLabel="Sending" />
        <p className="text-xs leading-relaxed text-muted">No obligation. Consultations are complimentary.</p>
      </div>
    </form>
  );
}
