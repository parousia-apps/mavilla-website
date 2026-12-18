import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { all } from "@/lib/db";
import type { Message } from "@/lib/data";
import { Status, MessageButtons, shortDate, stamp } from "../ui";
import DeleteRequest from "../DeleteRequest";
import s from "../../admin.module.css";

export const metadata: Metadata = { title: "Messages et devis" };

type Props = { searchParams: Promise<{ vue?: string }> };

export default async function Messages({ searchParams }: Props) {
  await requireAdmin();
  const vue = (await searchParams).vue;
  const archived = vue === "archives";
  const rows = await all<Message>(
    `SELECT * FROM messages WHERE status ${archived ? "= 'archived'" : "!= 'archived'"} ORDER BY CASE status WHEN 'new' THEN 0 ELSE 1 END, created_at DESC LIMIT 300`,
  );
  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Messages et devis</h1>
          <p>Formulaire de contact et demandes de devis pour les salles.</p>
        </div>
        <nav className={s.filters} aria-label="Vue">
          <Link href="?" aria-current={!archived ? "page" : undefined}>Boîte de réception</Link>
          <Link href="?vue=archives" aria-current={archived ? "page" : undefined}>Archives</Link>
        </nav>
      </div>
      <div style={{ display: "grid", gap: 16 }}>
        {rows.length === 0 && <section className={s.panel}><p className={s.empty}>{archived ? "Aucun message archivé." : "Boîte vide. Les nouveaux messages arriveront ici."}</p></section>}
        {rows.map((m) => (
          <article key={m.id} className={s.panel} style={{ display: "grid", gap: 12, borderColor: m.status === "new" ? "var(--accent)" : undefined }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "start" }}>
              <div className={s.who}>
                <strong>{m.kind === "event" ? `Devis : ${m.event_type || "événement"}` : m.subject || "Message"}</strong>
                <span className="muted">
                  {m.name}, {stamp(m.created_at)}
                </span>
              </div>
              <Status value={m.status} />
            </div>
            {m.kind === "event" && (
              <p className="muted">
                {m.event_date ? `Le ${shortDate(m.event_date)}` : "Date à définir"}
                {m.guests ? `, ${m.guests} invités` : ""}
              </p>
            )}
            <p style={{ whiteSpace: "pre-wrap", maxWidth: "75ch" }}>{m.message}</p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              <a className="btn btn-sm" href={`mailto:${m.email}?subject=${encodeURIComponent("Re : " + (m.kind === "event" ? `votre ${m.event_type || "événement"}` : m.subject || "votre message"))}`}>
                Répondre par e-mail
              </a>
              {m.phone && <a className={s.mini} style={{ display: "inline-flex", alignItems: "center" }} href={`tel:${m.phone.replace(/\s/g, "")}`}>Appeler {m.phone}</a>}
              {m.phone && <a className={s.mini} style={{ display: "inline-flex", alignItems: "center" }} href={`https://wa.me/${m.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
              <MessageButtons id={m.id} status={m.status} />
              <DeleteRequest id={m.id} kind="message" label={m.name} />
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
