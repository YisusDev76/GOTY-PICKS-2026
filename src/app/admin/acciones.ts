"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { CATEGORIAS } from "@/data/nominados";
import { sesionAdmin } from "@/lib/admin";

/**
 * Cargar ganadores la noche de la gala. Cada toque es un upsert (corregir = tocar a otro) y «Quitar» lo borra.
 * Las páginas que los muestran se regeneran al momento; de todos modos, el sitio no enseña ganadores antes del
 * pre-show (`puntajeAbierto`, src/lib/ganadores.ts).
 */

function refrescar() {
  revalidatePath("/the-game-awards-2026");
  revalidatePath("/ranking");
  revalidatePath("/admin");
}

/** Categoría y nominado del formulario, validados contra los datos de la edición. */
function leer(formulario: FormData) {
  const categoria = Number(formulario.get("categoria"));
  const nominado = Number(formulario.get("nominado"));
  const valida = Number.isInteger(categoria) && categoria >= 0 && categoria < CATEGORIAS.length;
  return {
    categoria: valida ? categoria : null,
    nominado:
      valida && Number.isInteger(nominado) && nominado >= 0 && nominado < CATEGORIAS[categoria].nominados.length
        ? nominado
        : null,
  };
}

export async function marcarGanador(formulario: FormData) {
  const db = await sesionAdmin();
  if (!db) redirect("/admin");
  const { categoria, nominado } = leer(formulario);
  if (categoria === null || nominado === null) redirect("/admin?fallo=datos");

  const { error } = await db
    .from("ganadores")
    .upsert({ categoria, nominado, anunciado_en: new Date().toISOString() }, { onConflict: "categoria" });
  if (error) {
    console.error("Supabase marcar ganador", error);
    redirect(`/admin?fallo=${categoria}`);
  }
  refrescar();
}

export async function quitarGanador(formulario: FormData) {
  const db = await sesionAdmin();
  if (!db) redirect("/admin");
  const { categoria } = leer(formulario);
  if (categoria === null) redirect("/admin?fallo=datos");

  const { error } = await db.from("ganadores").delete().eq("categoria", categoria);
  if (error) {
    console.error("Supabase quitar ganador", error);
    redirect(`/admin?fallo=${categoria}`);
  }
  refrescar();
}
