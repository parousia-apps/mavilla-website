import type { Metadata } from "next";
import VisitTour from "@/components/VisitTour";
import { getRooms } from "@/lib/data";
import { fcfa } from "@/lib/hotel";
import { scenes } from "@/lib/tour-scenes";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Visite de l’hôtel",
  description: "Visitez l’Hôtel Mavilla pièce par pièce : la façade, la réception, le salon, le restaurant, les salles et les quatre chambres.",
};

export default async function VisitePage() {
  const rooms = await getRooms();
  const info = Object.fromEntries(rooms.map((r) => [r.slug, { name: r.name, price: fcfa(r.price) }]));
  return <VisitTour scenes={scenes} rooms={info} />;
}
