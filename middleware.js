import { NextResponse } from "next/server";
import { createMiddlewareClient } from "@supabase/auth-helpers-nextjs";

export async function middleware(req) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Rotas protegidas (somente logado)
  const rotasProtegidas = ["/dashboard", "/pedidos"];

  const pathname = req.nextUrl.pathname;

  const precisaLogin = rotasProtegidas.some((rota) =>
    pathname.startsWith(rota)
  );

  if (precisaLogin && !session) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return res;
}
export const config = {
  matcher: ["/dashboard/:path*", "/pedidos/:path*"],
};
