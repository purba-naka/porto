"use client";

import { useActionState } from "react";
import { profile } from "@/content/profile";
import { sendContactMessage, type ContactState } from "@/lib/actions/contact";

const initialState: ContactState = { ok: false, message: "" };

export function KMail() {
  const [state, formAction, pending] = useActionState(sendContactMessage, initialState);

  return (
    <div className="space-y-4 text-sm">
      <p>
        Send a message to {profile.name}, or reach him directly on{" "}
        <a className="text-blue underline" href={profile.links.github} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        .
      </p>

      <form action={formAction} className="space-y-3">
        <div className="space-y-1">
          <label htmlFor="name" className="block text-xs text-muted-foreground">Name</label>
          <input id="name" name="name" type="text" required className="w-full rounded border bg-background px-2 py-1" />
          {state.errors?.name && <p className="text-xs text-red-500">{state.errors.name}</p>}
        </div>

        <div className="space-y-1">
          <label htmlFor="email" className="block text-xs text-muted-foreground">Email</label>
          <input id="email" name="email" type="email" required className="w-full rounded border bg-background px-2 py-1" />
          {state.errors?.email && <p className="text-xs text-red-500">{state.errors.email}</p>}
        </div>

        <div className="space-y-1">
          <label htmlFor="message" className="block text-xs text-muted-foreground">Message</label>
          <textarea id="message" name="message" rows={4} required className="w-full rounded border bg-background px-2 py-1" />
          {state.errors?.message && <p className="text-xs text-red-500">{state.errors.message}</p>}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="rounded bg-primary px-3 py-1 text-primary-foreground disabled:opacity-50"
        >
          {pending ? "Sending..." : "Send"}
        </button>

        {state.message && (
          <p className={state.ok ? "text-xs text-green-500" : "text-xs text-foreground"}>{state.message}</p>
        )}
      </form>
    </div>
  );
}
