import nodemailer from "nodemailer";

type Mail = { to: string; subject: string; text: string; html?: string; replyTo?: string };

const domain = (to: string) => (to.includes("@") ? "…@" + to.split("@").pop() : to || "(vide)");

export const mailConfigured = () => !!process.env.SMTP_HOST;

export async function sendMail(mail: Mail) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !mail.to) {
    console.info(`[mail non envoyé, SMTP absent] → ${domain(mail.to)}`);
    return false;
  }
  try {
    const transport = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 587),
      secure: Number(SMTP_PORT) === 465,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    });
    const info = await transport.sendMail({ from: SMTP_FROM || SMTP_USER, ...mail });
    console.info(`[mail] envoyé → ${domain(mail.to)} (${info.response})`);
    return true;
  } catch (e) {
    const err = e as { code?: string; responseCode?: number; response?: string; message?: string };
    // pas l'erreur complète : elle peut contenir l'adresse du client
    console.error(`[mail] échec → ${domain(mail.to)} : ${err.code ?? ""} ${err.response ?? err.message ?? ""}`.trim());
    return false;
  }
}

export const notifyHotel = (subject: string, text: string, replyTo?: string, html?: string) =>
  sendMail({ to: process.env.HOTEL_NOTIFY_EMAIL || "", subject, text, html, replyTo });
