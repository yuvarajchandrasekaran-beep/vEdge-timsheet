import nodemailer from "nodemailer";

type MailOptions = { to: string; subject: string; html: string; text: string };

let transporter: ReturnType<typeof nodemailer.createTransport> | null | undefined;

function getTransporter() {
  if (transporter !== undefined) return transporter;
  const host = process.env.SMTP_HOST;
  if (!host) {
    transporter = null;
    return transporter;
  }
  transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: false,
    requireTLS: (process.env.SMTP_STARTTLS ?? "true").trim().toLowerCase() !== "false",
    auth: process.env.SMTP_USERNAME ? { user: process.env.SMTP_USERNAME, pass: process.env.SMTP_PASSWORD } : undefined,
    // Google's relay refuses "localhost", which every Cloud Run container is — same fix as
    // Expense Reporting's client-email sender (SMTP_EHLO_NAME, vivid-express 75e8c45).
    name: process.env.SMTP_EHLO_NAME || undefined,
  });
  return transporter;
}

// No real transactional email provider is wired up without SMTP_HOST set — same
// console-log placeholder as services/notify.ts and the client-send route (routes/projects.ts),
// so local/demo use keeps working without SMTP configured.
export async function sendMail(options: MailOptions) {
  const client = getTransporter();
  if (!client) {
    console.log(`[mail] (SMTP_HOST not set — logging instead of sending) to=${options.to} subject="${options.subject}"\n${options.text}`);
    return;
  }
  await client.sendMail({
    from: process.env.MAIL_FROM || "TimeSync <no-reply@vivid-edge.com>",
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  });
}
