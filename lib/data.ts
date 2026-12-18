import { all, one } from "./db";
import type { Lang } from "./i18n";

export type Room = {
  id: number;
  tagline_en?: string;
  description_en?: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  capacity: number;
  stock: number;
  size: string;
  image: string;
  amenities: string[];
  sort: number;
  active: number;
};

export type Tour = {
  id: number;
  summary_en?: string;
  slug: string;
  name: string;
  region: string;
  summary: string;
  price: number;
  highlights: string[];
  image: string;
  sort: number;
  active: number;
};

export type Status = "pending" | "confirmed" | "cancelled" | "completed";

export type Booking = {
  id: number;
  ref: string;
  room_id: number;
  room_name?: string;
  check_in: string;
  check_out: string;
  guests: number;
  nights: number;
  unit_price: number;
  discount: number;
  total: number;
  name: string;
  email: string;
  phone: string;
  country: string;
  arrival_time: string;
  airport_pickup: number;
  notes: string;
  status: Status;
  admin_note: string;
  lang?: string;
  created_at: string;
};

export type TourBooking = {
  id: number;
  ref: string;
  tour_ids: string;
  date: string;
  people: number;
  subtotal: number;
  discount: number;
  total: number;
  pickup: string;
  language: string;
  lang?: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
  status: Status;
  admin_note: string;
  created_at: string;
};

export type Message = {
  id: number;
  kind: "contact" | "event";
  subject: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  event_type: string;
  event_date: string;
  guests: number;
  status: "new" | "read" | "archived";
  created_at: string;
};

type RoomRow = Room & { amenities: unknown; tagline_en?: string; description_en?: string; amenities_en?: string };
type TourRow = Tour & { highlights: unknown; name_en?: string; summary_en?: string; highlights_en?: string };

const list = (v: unknown) => JSON.parse(String(v || "[]")) as string[];

const parseRoom = (r: RoomRow, lang: Lang = "fr"): Room => {
  const en = lang === "en";
  const amenitiesEn = list(r.amenities_en);
  return {
    ...r,
    tagline: en && r.tagline_en ? r.tagline_en : r.tagline,
    description: en && r.description_en ? r.description_en : r.description,
    amenities: en && amenitiesEn.length ? amenitiesEn : list(r.amenities),
  };
};
const parseTour = (r: TourRow, lang: Lang = "fr"): Tour => {
  const en = lang === "en";
  const highlightsEn = list(r.highlights_en);
  return {
    ...r,
    name: en && r.name_en ? r.name_en : r.name,
    summary: en && r.summary_en ? r.summary_en : r.summary,
    highlights: en && highlightsEn.length ? highlightsEn : list(r.highlights),
  };
};

export async function getRooms(includeInactive = false, lang: Lang = "fr") {
  const rows = await all<RoomRow>(
    `SELECT * FROM rooms ${includeInactive ? "" : "WHERE active = 1"} ORDER BY sort, price`,
  );
  return rows.map((r) => parseRoom(r, lang));
}

export async function getRoom(slug: string, lang: Lang = "fr") {
  const r = await one<RoomRow>("SELECT * FROM rooms WHERE slug = ? AND active = 1", [slug]);
  return r ? parseRoom(r, lang) : undefined;
}

export async function getTours(includeInactive = false, lang: Lang = "fr") {
  const rows = await all<TourRow>(
    `SELECT * FROM tours ${includeInactive ? "" : "WHERE active = 1"} ORDER BY sort`,
  );
  return rows.map((r) => parseTour(r, lang));
}

export const roomFree = `(SELECT COUNT(*) FROM bookings WHERE room_id = ? AND status IN ('pending','confirmed') AND check_in < ? AND check_out > ?) < (SELECT stock FROM rooms WHERE id = ?)`;
export const roomFreeArgs = (roomId: number, checkIn: string, checkOut: string) => [roomId, checkOut, checkIn, roomId];

export async function availability(checkIn: string, checkOut: string, lang: Lang = "fr") {
  const rooms = await getRooms(false, lang);
  const taken = await all<{ room_id: number; n: number }>(
    `SELECT room_id, COUNT(*) AS n FROM bookings
     WHERE status IN ('pending','confirmed') AND check_in < ? AND check_out > ?
     GROUP BY room_id`,
    [checkOut, checkIn],
  );
  const map = new Map(taken.map((t) => [Number(t.room_id), Number(t.n)]));
  return rooms.map((r) => ({ ...r, left: Math.max(0, r.stock - (map.get(r.id) ?? 0)) }));
}

export async function findBooking(ref: string) {
  return one<Booking>(
    `SELECT b.*, r.name AS room_name FROM bookings b JOIN rooms r ON r.id = b.room_id WHERE b.ref = ?`,
    [ref],
  );
}
