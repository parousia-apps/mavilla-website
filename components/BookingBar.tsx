import { href, type Lang } from "@/lib/i18n";
import { addDays, todayISO } from "@/lib/pricing";
import styles from "./BookingBar.module.css";

const T = {
  fr: { label: "Vérifier les disponibilités", in: "Arrivée", out: "Départ", guests: "Voyageurs", p: (n: number) => `${n} personne${n > 1 ? "s" : ""}`, go: "Voir les disponibilités" },
  en: { label: "Check availability", in: "Check-in", out: "Check-out", guests: "Guests", p: (n: number) => `${n} guest${n > 1 ? "s" : ""}`, go: "Check availability" },
};

export default function BookingBar({ compact = false, lang = "fr" }: { compact?: boolean; lang?: Lang }) {
  const today = todayISO();
  const t = T[lang];
  return (
    <form action={href(lang, "/reserver")} method="get" className={`${styles.bar} ${compact ? styles.compact : ""}`} aria-label={t.label} data-booking-bar>
      <div className={styles.cell}>
        <label htmlFor="bb-in">{t.in}</label>
        <input id="bb-in" name="arrivee" type="date" min={today} defaultValue={addDays(today, 1)} required />
      </div>
      <div className={styles.cell}>
        <label htmlFor="bb-out">{t.out}</label>
        <input id="bb-out" name="depart" type="date" min={addDays(today, 1)} defaultValue={addDays(today, 3)} required />
      </div>
      <div className={styles.cell}>
        <label htmlFor="bb-g">{t.guests}</label>
        <select id="bb-g" name="voyageurs" defaultValue="2">
          {[1, 2, 3].map((n) => <option key={n} value={n}>{t.p(n)}</option>)}
        </select>
      </div>
      <button className="btn" type="submit">
        {t.go} <span className="arrow" aria-hidden="true">→</span>
      </button>
    </form>
  );
}
