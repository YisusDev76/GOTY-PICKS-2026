"use server";

import { redirect } from "next/navigation";
import { clienteSesion, origenPeticion } from "@/lib/sesion";

/**
 * Server Actions del login. Van en un <form> (POST), no en un link: el prefetch de Next nunca dispara un login.
 * El flujo es PKCE desde el servidor: aquí se guarda el verificador en una cookie y /auth/callback lo canjea.
 */

export async function entrarConGoogle() {
  const db = await clienteSesion();
  if (!db) redirect("/ranking?login=error");

  const { data, error } = await db.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${await origenPeticion()}/auth/callback?next=/ranking` },
  });
  if (error || !data.url) {
    console.error("Supabase signInWithOAuth", error);
    redirect("/ranking?login=error");
  }
  redirect(data.url);
}

export async function salir() {
  const db = await clienteSesion();
  // scope "local": cierra esta sesión, no las de los otros dispositivos de la misma persona.
  await db?.auth.signOut({ scope: "local" });
  redirect("/ranking");
}
