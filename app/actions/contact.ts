"use server";

import { emailField, field, submitForm } from "../../lib/email";

export async function sendContactEmail(formData: FormData) {
  return submitForm(formData, (form) => {
    const name = field(form, "name");
    const email = emailField(form);
    const subject = field(form, "subject");
    const message = field(form, "message", { max: 5000, multiline: true });
    return {
      subject: `New Contact Request: ${subject}`,
      replyTo: email,
      text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
    };
  });
}
