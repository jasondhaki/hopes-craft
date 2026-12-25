"use server";

import { emailField, field, submitForm } from "../../lib/email";

export async function sendWholesaleEmail(formData: FormData) {
  return submitForm(formData, (form) => {
    const name = `${field(form, "firstName")} ${field(form, "lastName")}`;
    const email = emailField(form);
    const company = field(form, "company");
    const port = field(form, "port", { optional: true });
    const volume = field(form, "volume");
    const details = field(form, "details", { max: 5000, multiline: true });
    return {
      subject: `New Wholesale Inquiry: ${company}`,
      replyTo: email,
      text: `Name: ${name}\nCompany: ${company}\nEmail: ${email}\nTarget shipping port: ${port || "Not given"}\nExpected volume: ${volume}\n\n${details}`,
    };
  });
}
