"use server";

import { emailField, submitForm } from "../../lib/email";

export async function subscribeToNewsletter(formData: FormData) {
  return submitForm(formData, (form) => {
    const email = emailField(form);
    return {
      subject: `New Newsletter Subscriber: ${email}`,
      replyTo: email,
      text: `You have a new subscriber to the Hope's Craft newsletter.\n\nEmail: ${email}`,
    };
  });
}
