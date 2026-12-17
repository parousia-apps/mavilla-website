import "server-only";
import { headers } from "next/headers";
import type { Lang } from "./i18n";

export async function getLang(): Promise<Lang> {
  return (await headers()).get("x-lang") === "en" ? "en" : "fr";
}
