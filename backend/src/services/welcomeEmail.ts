import { sendMail } from "./mailer";
import { canSignInWithPassword } from "../utils/passwordLogin";
import { DEFAULT_PASSWORD } from "../constants/auth";

// Owner contacts for the welcome email, as approved by Operations (27 Nov 2026 stand-up item).
// Not env-configurable by design — these rarely change and a prior go-live (Vivid Express)
// specifically declined adding a SUPPORT_EMAIL-style var for this reason.
const TECH_SUPPORT_EMAIL = "vec_prod_desk@vivid-edge.com";
const APP_SUPPORT_EMAIL = "padmarekha.panduranga@vivid-edge.com";

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export type WelcomeEmailUser = {
  name: string;
  email: string;
  manager?: { name: string } | null;
};

// There's no per-user SSO/password-provider flag on User — whether someone signs in with a
// password or Google is a deployment-wide setting (see utils/passwordLogin.ts), so the email's
// credential line is derived from that same config rather than from the account itself.
export async function sendWelcomeEmail(user: WelcomeEmailUser): Promise<void> {
  const appUrl = process.env.APP_URL || "http://localhost:5173";
  const managerName = user.manager?.name ?? "—";
  const credentialLine = canSignInWithPassword(user.email)
    ? `Password - ${DEFAULT_PASSWORD} (please sign in and change this as soon as possible)`
    : "Password - SSO enabled";

  const text = `Hi ${user.name},

Welcome!

We are pleased to inform you that your user account has been successfully created in TimeSync application.

Please find below the details to access the application:

TimeSync - Login URL: ${appUrl}

Login ID - ${user.email}
${credentialLine}

Reporting Manager : ${managerName}

For any technical assistance or queries, please reach out to ${TECH_SUPPORT_EMAIL}.

For application-related queries, please contact ${APP_SUPPORT_EMAIL}.

Thanks`;

  const html = `
    <p>Hi ${escapeHtml(user.name)},</p>
    <p><strong>Welcome!</strong></p>
    <p>We are pleased to inform you that your user account has been successfully created in TimeSync application.</p>
    <p>Please find below the details to access the application:</p>
    <p>TimeSync - Login URL: <a href="${appUrl}">${appUrl}</a></p>
    <p>
      Login ID - ${escapeHtml(user.email)}<br/>
      ${escapeHtml(credentialLine)}
    </p>
    <p>Reporting Manager : ${escapeHtml(managerName)}</p>
    <p>For any technical assistance or queries, please reach out to <a href="mailto:${TECH_SUPPORT_EMAIL}">${TECH_SUPPORT_EMAIL}</a>.</p>
    <p>For application-related queries, please contact <a href="mailto:${APP_SUPPORT_EMAIL}">${APP_SUPPORT_EMAIL}</a>.</p>
    <p>Thanks</p>
  `.trim();

  await sendMail({ to: user.email, subject: "Welcome to TimeSync — your account is ready", html, text });
}
