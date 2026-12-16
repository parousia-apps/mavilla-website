import { addDays, todayISO } from "@/lib/pricing";
import styles from "./BookingBar.module.css";

export default function BookingBar({ compact = false }: { compact?: boolean }) {
  const today = todayISO();
  return (
    <form action="/reserver" method="get" className={`${styles.bar} ${compact ? styles.compact : ""}`} aria-label="Vérifier les disponibilités">
      <div className={styles.cell}>
        <label htmlFor="bb-in">Arrivée</label>
        <input id="bb-in" name="arrivee" type="date" min={today} defaultValue={addDays(today, 1)} required />
      </div>
      <div className={styles.cell}>
        <label htmlFor="bb-out">Départ</label>
        <input id="bb-out" name="depart" type="date" min={addDays(today, 1)} defaultValue={addDays(today, 3)} required />
      </div>
      <div className={styles.cell}>
        <label htmlFor="bb-g">Voyageurs</label>
        <select id="bb-g" name="voyageurs" defaultValue="2">
          <option value="1">1 personne</option>
          <option value="2">2 personnes</option>
          <option value="3">3 personnes</option>
        </select>
      </div>
      <button className="btn" type="submit">
        Voir les disponibilités <span className="arrow" aria-hidden="true">→</span>
      </button>
    </form>
  );
}
