import type { Metadata } from "next";
import VisitTour from "@/components/VisitTour";
import { getRooms } from "@/lib/data";
import { fcfa } from "@/lib/hotel";
import { getLang } from "@/lib/lang";
import { scenesFor } from "@/lib/tour-scenes";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return (await getLang()) === "en"
    ? { title: "Hotel tour", description: "Tour Hôtel Mavilla room by room: the front, the reception, the lounge, the restaurant, the venues and the four rooms." }
    : { title: "Visite de l’hôtel", description: "Visitez l’Hôtel Mavilla pièce par pièce : la façade, la réception, le salon, le restaurant, les salles et les quatre chambres." };
}

export default async function VisitePage() {
  const lang = await getLang();
  const rooms = await getRooms(false, lang);
  const info = Object.fromEntries(rooms.map((r) => [r.slug, { name: r.name, price: fcfa(r.price) }]));
  return <VisitTour scenes={scenesFor(lang)} rooms={info} />;
}
