import nodemailer from "nodemailer";

type Mail = { to: string; subject: string; text: string; replyTo?: string };

export async function sendMail(mail: Mail) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !mail.to) {
    console.info(`[mail non envoyé, SMTP absent] ${mail.subject} → ${mail.to}`);
    return false;
  }
  try {
    const transport = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 587),
      secure: Number(SMTP_PORT) === 465,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    });
    await transport.sendMail({ from: SMTP_FROM || SMTP_USER, ...mail });
    return true;
  } catch (e) {
    console.error("[mail] échec", e);
    return false;
  }
}

export const notifyHotel = (subject: string, text: string, replyTo?: string) =>
  sendMail({ to: process.env.HOTEL_NOTIFY_EMAIL || "", subject, text, replyTo });
