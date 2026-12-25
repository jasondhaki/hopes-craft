import "server-only";
import { Resend } from "resend";
import { EMAIL_PATTERN } from "./checkout";

export type FormResult = { success: true } | { success: false; error: string };

export class FormError extends Error {}

/** Reads one text field. Newlines are only kept in long fields, so they cannot break a subject line. */
export function field(form: FormData, name: string, { max = 200, optional = false, multiline = false } = {}) {
  const value = form.get(name);
  const text = typeof value === "string" ? value.trim() : "";
  if (!text && !optional) throw new FormError("Please fill in all required fields.");
  if (text.length > max) throw new FormError("One of the fields is too long.");
  return multiline ? text : text.replace(/\s+/g, " ");
}

export function emailField(form: FormData) {
  const email = field(form, "email", { max: 254 });
  if (!EMAIL_PATTERN.test(email)) throw new FormError("Please enter a valid email address.");
  return email;
}

/** Validates a form with `build`, then emails the result to the shop owner. */
export async function submitForm(
  form: FormData,
  build: (form: FormData) => { subject: string; text: string; replyTo: string },
): Promise<FormResult> {
  try {
    // People never see the "website" field. Bots fill it in, and are told it worked.
    if (form.get("website")) return { success: true };
    const message = build(form);

    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.EMAIL_FROM || "Hope's Craft <onboarding@resend.dev>",
      to: process.env.ADMIN_NOTIFY_EMAIL || "jasondhaki05@gmail.com",
      ...message,
    });
    if (error) throw new Error(`Resend: ${error.name}: ${error.message}`); // Resend reports errors, it does not throw them
    return { success: true };
  } catch (error) {
    if (error instanceof FormError) return { success: false, error: error.message };
    console.error("Form email failed:", error);
    return { success: false, error: "We could not send this right now. Please try again later." };
  }
}
