"use client";

import { useEffect, useState } from "react";

const SNAP = "mavilla-form-snapshot";
export const RESTORE = "mavilla-form-restore";
const MAX_AGE = 60_000;

type Saved = { name: string; value: string; checked?: boolean };
type Snapshot = { at: number; path: string; key: string; index: number; fields: Saved[] };
type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const isSkipped = (el: Field) =>
  !el.name || el.disabled || (el instanceof HTMLInputElement && ["hidden", "password", "file", "submit", "button", "image", "reset"].includes(el.type));

const isToggle = (el: Field): el is HTMLInputElement => el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio");

const fieldsOf = (form: HTMLFormElement) => (Array.from(form.elements) as Field[]).filter((el) => "name" in el && !isSkipped(el));

const isActionForm = (form: HTMLFormElement) => {
  const method = form.getAttribute("method")?.toLowerCase();
  if (method === "get") return false;
  return method === "post" || (form.getAttribute("action") || "").startsWith("javascript:");
};

const keyOf = (form: HTMLFormElement) => {
  const hidden = Array.from(form.querySelectorAll<HTMLInputElement>('input[type="hidden"][name]'))
    .filter((el) => !el.name.startsWith("cf-") && !el.name.startsWith("$ACTION"))
    .map((el) => `${el.name}=${el.value}`);
  const names = [...new Set(fieldsOf(form).map((el) => el.name))].sort();
  return `${hidden.join("&")}|${names.join(",")}`;
};

const twins = (key: string) => Array.from(document.forms).filter((f) => isActionForm(f) && keyOf(f) === key);

function setValue(el: Field, value: string) {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value")?.set?.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

function fill(form: HTMLFormElement, snap: Snapshot) {
  const els = fieldsOf(form);
  for (const f of snap.fields) {
    for (const el of els.filter((e) => e.name === f.name)) {
      if (isToggle(el)) {
        if (el.value === f.value && el.checked !== !!f.checked) el.click();
      } else if (f.checked === undefined && el.value !== f.value) {
        setValue(el, f.value);
      }
    }
  }
}

let taken: Snapshot | null | undefined;

function takeSnapshot() {
  if (taken !== undefined) return taken;
  taken = null;
  try {
    // la saisie (nom, téléphone…) ne reste en mémoire que le temps d'un rechargement
    const snap: Snapshot | null = sessionStorage.getItem(RESTORE) ? JSON.parse(sessionStorage.getItem(SNAP) || "null") : null;
    sessionStorage.removeItem(RESTORE);
    sessionStorage.removeItem(SNAP);
    if (snap && Date.now() - snap.at < MAX_AGE) taken = snap;
  } catch {}
  return taken;
}

export default function FormRescue({ lang }: { lang: "fr" | "en" }) {
  const [notice, setNotice] = useState(false);

  useEffect(() => {
    let wipe: ReturnType<typeof setTimeout> | undefined;
    const onSubmit = (ev: SubmitEvent) => {
      const form = ev.target;
      if (!(form instanceof HTMLFormElement) || !isActionForm(form)) return;
      const key = keyOf(form);
      const fields = fieldsOf(form).map((el) => (isToggle(el) ? { name: el.name, value: el.value, checked: el.checked } : { name: el.name, value: el.value }));
      const snap: Snapshot = { at: Date.now(), path: location.pathname + location.search, key, index: twins(key).indexOf(form), fields };
      try {
        sessionStorage.setItem(SNAP, JSON.stringify(snap));
        clearTimeout(wipe);
        wipe = setTimeout(() => {
          try { sessionStorage.removeItem(SNAP); } catch {}
        }, 30_000);
      } catch {}
    };
    document.addEventListener("submit", onSubmit, true);

    const snap = takeSnapshot();
    if (!snap || snap.index < 0 || snap.path !== location.pathname + location.search) {
      return () => {
        document.removeEventListener("submit", onSubmit, true);
        clearTimeout(wipe);
      };
    }

    let done = false;
    const tryFill = () => {
      if (done) return;
      const form = twins(snap.key)[snap.index];
      if (!form) return;
      done = true;
      taken = null;
      obs.disconnect();
      fill(form, snap);
      setNotice(true);
      form.scrollIntoView({ block: "center" });
    };
    const obs = new MutationObserver(tryFill);
    obs.observe(document.body, { childList: true, subtree: true });
    const t0 = setTimeout(tryFill, 50);
    const stop = setTimeout(() => obs.disconnect(), 10_000);
    return () => {
      document.removeEventListener("submit", onSubmit, true);
      obs.disconnect();
      clearTimeout(t0);
      clearTimeout(stop);
      clearTimeout(wipe);
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(false), 9000);
    return () => clearTimeout(t);
  }, [notice]);

  if (!notice) return null;
  return (
    <div className="form-rescue" role="status">
      <p>
        {lang === "en"
          ? "The site has just been updated. Your details have been kept: just send the form again."
          : "Le site vient d’être mis à jour. Vos informations ont été conservées : il suffit de renvoyer le formulaire."}
      </p>
      <button type="button" onClick={() => setNotice(false)} aria-label={lang === "en" ? "Close" : "Fermer"}>×</button>
    </div>
  );
}
