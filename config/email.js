const { Resend } = require('resend');

let resendClient = null;

const getResend = () => {
  if (!process.env.RESEND_API_KEY) return null;
  if (!resendClient) resendClient = new Resend(process.env.RESEND_API_KEY);
  return resendClient;
};

/**
 * Sends an email via Resend. Silently logs and skips if RESEND_API_KEY is missing,
 * so the rest of the app keeps working even before email is configured.
 */
const sendEmail = async ({ to, subject, html, replyTo }) => {
  const resend = getResend();
  if (!resend) {
    console.warn(`[email] RESEND_API_KEY not set - skipped email "${subject}" to ${to}`);
    return { skipped: true };
  }
  return resend.emails.send({
    from: process.env.EMAIL_FROM || 'UK04 Explore <onboarding@resend.dev>',
    to,
    subject,
    html,
    ...(replyTo ? { reply_to: replyTo } : {}),
  });
};

module.exports = { sendEmail };
