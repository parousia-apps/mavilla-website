import { all, one } from "./db";

export type Room = {
  id: number;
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

const parseRoom = (r: Room & { amenities: unknown }): Room => ({
  ...r,
  amenities: JSON.parse(String(r.amenities || "[]")),
});
const parseTour = (r: Tour & { highlights: unknown }): Tour => ({
  ...r,
  highlights: JSON.parse(String(r.highlights || "[]")),
});

export async function getRooms(includeInactive = false) {
  const rows = await all<Room>(
    `SELECT * FROM rooms ${includeInactive ? "" : "WHERE active = 1"} ORDER BY sort, price`,
  );
  return rows.map(parseRoom);
}

export async function getRoom(slug: string) {
  const r = await one<Room>("SELECT * FROM rooms WHERE slug = ? AND active = 1", [slug]);
  return r ? parseRoom(r) : undefined;
}

export async function getTours(includeInactive = false) {
  const rows = await all<Tour>(
    `SELECT * FROM tours ${includeInactive ? "" : "WHERE active = 1"} ORDER BY sort`,
  );
  return rows.map(parseTour);
}

export const roomFree = `(SELECT COUNT(*) FROM bookings WHERE room_id = ? AND status IN ('pending','confirmed') AND check_in < ? AND check_out > ?) < (SELECT stock FROM rooms WHERE id = ?)`;
export const roomFreeArgs = (roomId: number, checkIn: string, checkOut: string) => [roomId, checkOut, checkIn, roomId];

export async function availability(checkIn: string, checkOut: string) {
  const rooms = await getRooms();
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
