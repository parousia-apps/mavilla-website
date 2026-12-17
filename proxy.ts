import { NextResponse, type NextRequest } from "next/server";
import { langOf, toFrPath } from "./lib/i18n";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const headers = new Headers(request.headers);
  // la langue ne vient que de l'adresse, jamais d'un en-tête envoyé par le navigateur
  headers.delete("x-lang");
  if (langOf(pathname) === "fr") return NextResponse.next({ request: { headers } });
  headers.set("x-lang", "en");
  const url = request.nextUrl.clone();
  url.pathname = toFrPath(pathname);
  return NextResponse.rewrite(url, { request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/|admin|en/admin|images/|uploads/|favicon|.*\\.[a-zA-Z0-9]+$).*)"],
};
