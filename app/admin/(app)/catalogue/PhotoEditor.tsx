"use client";

import { startTransition, useActionState, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { resetPhoto, setPhoto } from "../../actions";
import s from "../../admin.module.css";

const OUT_W = 1600;
const OUT_H = 1200;
type Src = HTMLImageElement | HTMLCanvasElement;

const dims = (src: Src) => (src instanceof HTMLImageElement ? { w: src.naturalWidth, h: src.naturalHeight } : { w: src.width, h: src.height });

const MAX_SIDE = 3000;

function rotate(src: HTMLImageElement, quarter: number): Src {
  const { w: nw, h: nh } = dims(src);
  const k = Math.min(1, MAX_SIDE / Math.max(nw, nh));
  if (!quarter && k === 1) return src;
  // les grandes photos de téléphone dépassent la taille de canvas permise par Safari sur iPhone
  const w = Math.round(nw * k);
  const h = Math.round(nh * k);
  const c = document.createElement("canvas");
  const side = quarter % 2 === 1;
  c.width = side ? h : w;
  c.height = side ? w : h;
  const ctx = c.getContext("2d");
  if (!ctx) return src;
  ctx.translate(c.width / 2, c.height / 2);
  ctx.rotate((quarter * Math.PI) / 2);
  ctx.drawImage(src, -w / 2, -h / 2, w, h);
  return c;
}

function view(src: Src, W: number, H: number, zoom: number, cx: number, cy: number) {
  const { w, h } = dims(src);
  const scale = Math.max(W / w, H / h) * zoom;
  const hw = W / 2 / scale;
  const hh = H / 2 / scale;
  const x = Math.min(Math.max(cx * w, hw), w - hw);
  const y = Math.min(Math.max(cy * h, hh), h - hh);
  return { sx: x - hw, sy: y - hh, sw: hw * 2, sh: hh * 2, cx: x / w, cy: y / h, scale, w, h };
}

function Cropper({ img, pending, onCancel, onSave }: { img: HTMLImageElement; pending: boolean; onCancel: () => void; onSave: (b: Blob) => void }) {
  const [quarter, setQuarter] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState({ cx: 0.5, cy: 0.5 });
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const src = useMemo(() => rotate(img, quarter), [img, quarter]);

  useEffect(() => {
    const c = canvas.current!;
    const draw = () => {
      const W = c.clientWidth;
      const H = c.clientHeight;
      const dpr = window.devicePixelRatio || 1;
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
      const v = view(src, W, H, zoom, center.cx, center.cy);
      const ctx = c.getContext("2d")!;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(src, v.sx, v.sy, v.sw, v.sh, 0, 0, c.width, c.height);
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(c);
    return () => ro.disconnect();
  }, [src, zoom, center]);

  const move = (dx: number, dy: number) => {
    const c = canvas.current!;
    const v = view(src, c.clientWidth, c.clientHeight, zoom, center.cx, center.cy);
    const n = view(src, c.clientWidth, c.clientHeight, zoom, v.cx - dx / v.scale / v.w, v.cy - dy / v.scale / v.h);
    setCenter({ cx: n.cx, cy: n.cy });
  };

  const save = () => {
    const out = document.createElement("canvas");
    out.width = OUT_W;
    out.height = OUT_H;
    const v = view(src, OUT_W, OUT_H, zoom, center.cx, center.cy);
    const ctx = out.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(src, v.sx, v.sy, v.sw, v.sh, 0, 0, OUT_W, OUT_H);
    out.toBlob((b) => (b ? onSave(b) : alert("La photo n’a pas pu être préparée. Essayez une image plus petite.")), "image/jpeg", 0.86);
  };

  return (
    <div className={s.crop}>
      <canvas
        ref={canvas}
        className={s.cropFrame}
        aria-label="Aperçu du cadrage. Faites glisser pour déplacer la photo."
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          move(e.clientX - drag.current.x, e.clientY - drag.current.y);
          drag.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onWheel={(e) => setZoom((z) => Math.min(4, Math.max(1, z - e.deltaY * 0.002)))}
      />
      <div className={s.cropTools}>
        <label className={s.cropZoom}>
          <span>Zoom</span>
          <input type="range" min={1} max={4} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
        </label>
        <button type="button" className={s.mini} onClick={() => setQuarter((q) => (q + 3) % 4)} aria-label="Tourner vers la gauche">↺ Tourner</button>
        <button type="button" className={s.mini} onClick={() => setQuarter((q) => (q + 1) % 4)} aria-label="Tourner vers la droite">↻</button>
      </div>
      <p className="muted" style={{ fontSize: "var(--t-xs)" }}>Faites glisser la photo pour choisir ce qui reste dans le cadre.</p>
      <div className={s.row} style={{ justifyContent: "flex-end" }}>
        <button type="button" className="btn btn-sm btn-ghost" onClick={onCancel} disabled={pending}>Annuler</button>
        <button type="button" className="btn btn-sm" onClick={save} disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer la photo"}</button>
      </div>
    </div>
  );
}

export default function PhotoEditor({ kind, id, image, name, custom }: { kind: "room" | "tour"; id: number; image: string; name: string; custom: boolean }) {
  const [state, action, pending] = useActionState(setPhoto, {});
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!state.ok) return;
    dialog.current?.close();
    setImg(null);
  }, [state.ok]);

  const open = (url: string, local = false) => {
    setLoadErr("");
    const el = new window.Image();
    el.crossOrigin = "anonymous";
    el.onload = () => {
      setImg(el);
      dialog.current?.showModal();
      if (local) URL.revokeObjectURL(url);
    };
    el.onerror = () => setLoadErr("Impossible d’ouvrir cette image. Essayez un fichier JPEG ou PNG.");
    el.src = url;
  };

  const close = () => {
    dialog.current?.close();
    setImg(null);
  };

  const upload = (b: Blob) => {
    const fd = new FormData();
    fd.set("kind", kind);
    fd.set("id", String(id));
    fd.set("photo", b, "photo.jpg");
    startTransition(() => action(fd));
  };

  return (
    <div className={s.photo}>
      <div className={s.catImg}>
        <Image src={image} alt={`Photo actuelle : ${name}`} fill sizes="(max-width: 800px) 100vw, 200px" />
      </div>
      <div className={s.photoBtns}>
        <button type="button" className={s.mini} onClick={() => file.current?.click()}>Changer</button>
        <button type="button" className={s.mini} onClick={() => open(image)}>Recadrer</button>
        {custom && (
          <form
            action={resetPhoto}
            onSubmit={(e) => {
              if (!confirm(`Supprimer cette photo ? ${name} reprendra sa photo d’origine.`)) e.preventDefault();
            }}
          >
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="id" value={id} />
            <button type="submit" className={s.mini}>Supprimer</button>
          </form>
        )}
      </div>
      <input
        ref={file}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/*"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) open(URL.createObjectURL(f), true);
        }}
      />
      {(loadErr || (!img && state.error)) && <p className={s.err} role="alert">{loadErr || state.error}</p>}
      <dialog ref={dialog} className={s.cropDialog} aria-label={`Recadrer la photo : ${name}`} onClose={() => setImg(null)}>
        <h2 className="h3" style={{ marginBottom: 12 }}>{name}</h2>
        {state.error && img && <p className={s.err} role="alert" style={{ marginBottom: 12 }}>{state.error}</p>}
        {img && <Cropper img={img} pending={pending} onCancel={close} onSave={upload} />}
      </dialog>
    </div>
  );
}
