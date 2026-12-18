import { hotel, telHref } from "@/lib/hotel";

const SITE = (process.env.SITE_URL || "https://hotelmavillacotonou.com").replace(/\/$/, "");
const INK = "#4a0d16";
const INK_2 = "#33070e";
const ACCENT = "#c00018";
const PINK = "#f0a8ae";
const TEXT = "#22090d";
const MUTED = "#6a5a5d";
const LINE = "#eadfe0";
const PAPER = "#f7f5f5";
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";

export type Value = string | { text: string; href: string };
export type Row = [label: string, value: Value | undefined | null | false];
export type Button = { label: string; href: string; primary?: boolean };

export type Email = {
  lang: "fr" | "en";
  preheader: string;
  title: string;
  reference?: string;
  greeting?: string;
  paragraphs?: string[];
  rows?: Row[];
  total?: [label: string, value: string, hint?: string];
  quote?: { label: string; text: string };
  buttons?: Button[];
  closing?: string[];
};

// tout ce qui vient d'un formulaire passe par ici avant d'entrer dans le HTML
export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const nl2br = (s: string) => esc(s).replace(/\r?\n/g, "<br>");

const link = (text: string, href: string, color = ACCENT) =>
  `<a href="${esc(href)}" style="color:${color};text-decoration:underline;">${esc(text)}</a>`;

const value = (v: Value) => (typeof v === "string" ? nl2br(v) : link(v.text, v.href));

export const whatsappHref = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 8 ? `https://wa.me/${digits}` : "";
};

export const mailto = (email: string): Value => ({ text: email, href: `mailto:${email}` });
export const tel = (phone: string): Value => ({ text: phone, href: telHref(phone) });

function button(b: Button) {
  const bg = b.primary ? ACCENT : "#ffffff";
  const fg = b.primary ? "#ffffff" : INK;
  const border = b.primary ? ACCENT : INK;
  return `<td style="padding:0 8px 12px 0;"><a href="${esc(b.href)}" style="display:inline-block;background:${bg};color:${fg};border:2px solid ${border};font-family:${SANS};font-size:15px;font-weight:600;line-height:20px;text-decoration:none;padding:13px 22px;border-radius:2px;">${esc(b.label)}</a></td>`;
}

const p = (t: string) => `<p style="margin:0 0 16px;font-family:${SANS};font-size:16px;line-height:26px;color:${TEXT};">${nl2br(t)}</p>`;

function band(e: Email, id?: string) {
  const en = e.lang === "en";
  return `<tr><td lang="${e.lang}"${id ? ` id="${id}"` : ""} style="padding:36px 32px 32px;background:${INK};">
        <h1 style="margin:0;font-family:${SERIF};font-weight:400;font-size:32px;line-height:38px;color:#ffffff;">${esc(e.title)}</h1>
        ${e.reference ? `<p style="margin:14px 0 0;font-family:${SANS};font-size:15px;line-height:22px;color:${PINK};">${en ? "Reference" : "Référence"} <strong style="color:#ffffff;letter-spacing:1px;">${esc(e.reference)}</strong></p>` : ""}
      </td></tr>`;
}

function body(e: Email) {
  const rows = (e.rows || []).filter((r): r is [string, Value] => !!r[1]);
  const table = rows.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:8px 0 0;">
        ${rows
          .map(
            ([l, v]) => `<tr>
          <td style="padding:12px 16px 12px 0;border-bottom:1px solid ${LINE};font-family:${SANS};font-size:14px;line-height:20px;color:${MUTED};vertical-align:top;width:38%;">${esc(l)}</td>
          <td style="padding:12px 0;border-bottom:1px solid ${LINE};font-family:${SANS};font-size:15px;line-height:22px;color:${TEXT};font-weight:600;vertical-align:top;">${value(v)}</td>
        </tr>`,
          )
          .join("")}
      </table>`
    : "";
  const total = e.total
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:24px 0 0;background:${INK};">
        <tr>
          <td style="padding:20px 24px;font-family:${SANS};font-size:14px;line-height:20px;color:${PINK};">${esc(e.total[0])}${e.total[2] ? `<br><span style="font-size:13px;color:#dcc3c6;">${esc(e.total[2])}</span>` : ""}</td>
          <td align="right" style="padding:20px 24px;font-family:${SERIF};font-size:28px;line-height:32px;color:#ffffff;white-space:nowrap;">${esc(e.total[1])}</td>
        </tr>
      </table>`
    : "";
  const quote = e.quote
    ? `<p style="margin:8px 0 8px;font-family:${SANS};font-size:14px;line-height:20px;color:${MUTED};">${esc(e.quote.label)}</p>
       <div style="border-left:4px solid ${ACCENT};background:${PAPER};padding:16px 20px;font-family:${SANS};font-size:15px;line-height:24px;color:${TEXT};margin:0 0 24px;">${nl2br(e.quote.text)}</div>`
    : "";
  const buttons = e.buttons?.length
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:32px 0 0;"><tr>${e.buttons.map(button).join("")}</tr></table>`
    : "";
  return `<tr><td lang="${e.lang}" style="padding:32px;">
        ${e.greeting ? p(e.greeting) : ""}
        ${(e.paragraphs || []).map(p).join("")}
        ${quote}
        ${table}
        ${total}
        ${buttons}
        ${(e.closing || []).map((t) => `<p style="margin:24px 0 0;font-family:${SANS};font-size:15px;line-height:24px;color:${MUTED};">${nl2br(t)}</p>`).join("")}
      </td></tr>`;
}

export function emailHtml(e: Email, alt?: Email) {
  const en = e.lang === "en";
  const jump = alt
    ? `<tr><td align="center" style="padding:0 24px 16px;background:#ffffff;font-family:${SANS};font-size:14px;line-height:20px;"><a href="#${alt.lang}" style="color:${ACCENT};text-decoration:underline;">${alt.lang === "en" ? "English version below ↓" : "Version française plus bas ↓"}</a></td></tr>`
    : "";
  const second = alt
    ? `<tr><td style="padding:0 32px;"><div style="border-top:2px solid ${LINE};font-size:0;line-height:0;">&nbsp;</div></td></tr>
      ${band(alt, alt.lang)}
      ${body(alt)}`
    : "";
  const detail = alt ? `${esc(hotel.addressDetail)}<br>${esc(hotel.addressDetailEn)}` : esc(en ? hotel.addressDetailEn : hotel.addressDetail);

  return `<!DOCTYPE html>
<html lang="${e.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${esc(e.title)}</title>
</head>
<body style="margin:0;padding:0;background:${PAPER};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(e.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};">
  <tr><td align="center" style="padding:24px 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;">
      <tr><td align="center" style="padding:28px 24px 20px;background:#ffffff;border-top:6px solid ${ACCENT};">
        <a href="${SITE}${en ? "/en" : ""}"><img src="${SITE}/images/logo-mavilla.png" width="96" height="96" alt="Hôtel Mavilla Tourisme" style="display:block;width:96px;height:96px;border:0;"></a>
      </td></tr>
      ${jump}
      ${band(e)}
      ${body(e)}
      ${second}
      <tr><td style="padding:28px 32px;background:${INK_2};">
        <p style="margin:0 0 6px;font-family:${SERIF};font-size:20px;line-height:26px;color:#ffffff;">${esc(hotel.fullName)}</p>
        <p style="margin:0 0 12px;font-family:${SANS};font-size:14px;line-height:22px;color:#dcc3c6;">${esc(hotel.address)}<br>${detail}</p>
        <p style="margin:0;font-family:${SANS};font-size:14px;line-height:24px;color:#dcc3c6;">
          ${hotel.phones.map((ph) => link(ph, telHref(ph), "#ffffff")).join(" · ")}<br>
          ${link("WhatsApp", `https://wa.me/${hotel.whatsapp}`, "#ffffff")} · ${link(hotel.email, `mailto:${hotel.email}`, "#ffffff")}<br>
          ${hotel.socials.map((s) => link(s.name, s.url, "#ffffff")).join(" · ")}<br>
          ${link(SITE.replace(/^https?:\/\//, ""), `${SITE}${en ? "/en" : ""}`, "#ffffff")}
        </p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

export const bilingual = (first: "fr" | "en", make: (l: "fr" | "en") => Email) =>
  emailHtml(make(first), make(first === "en" ? "fr" : "en"));

export const site = SITE;
