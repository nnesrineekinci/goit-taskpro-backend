import nodemailer from 'nodemailer';

// Sends the help request to the support mailbox. Returns false if SMTP is not configured.
export const sendHelpEmail = async ({ from, comment }) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM, SUPPORT_EMAIL } = process.env;
  if (!SMTP_HOST || !SUPPORT_EMAIL) return false;

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
  });
  await transporter.sendMail({
    from: SMTP_FROM,
    to: SUPPORT_EMAIL,
    replyTo: from,
    subject: 'TaskPro help request',
    text: `From: ${from}\n\n${comment}`,
  });
  return true;
};
