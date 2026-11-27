"use server";

import { z } from "zod";

const contactSchema = z.object({
  name: z.string().min(1, "Name is required").max(120),
  email: z.string().email("Enter a valid email"),
  message: z.string().min(10, "Message is too short").max(2000),
});

export type ContactState = {
  ok: boolean;
  message: string;
  errors?: Partial<Record<"name" | "email" | "message", string>>;
};

// Sending service (Resend) is not wired up yet (no API key / domain decided).
// This action only validates and logs; swap the body below for Resend once ready.
export async function sendContactMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    const errors: NonNullable<ContactState["errors"]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as "name" | "email" | "message" | undefined;
      if (key) errors[key] = issue.message;
    }
    return { ok: false, message: "Please fix the errors below.", errors };
  }

  console.log("[contact] message received (not sent, Resend not configured):", parsed.data);

  return { ok: true, message: "Thanks! The sending service isn't wired up yet, but your message was logged." };
}
