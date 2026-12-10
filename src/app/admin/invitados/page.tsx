import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IconoPixel } from "@/components/IconoPixel";
import { CATEGORIAS } from "@/data/nominados";
import { sesionAdmin } from "@/lib/admin";
import { categoriasFormulario, IGUAL } from "@/lib/invitados";
import { ALIAS_MAX, ligasDe, listaLigas, participacionesAbiertas } from "@/lib/participacion";
import { decodificar, type Pick } from "@/lib/picks";
import { quitarInvitado, registrarInvitado } from "./acciones";
import { BotonQuitarInvitado, BotonRegistrar } from "./Botones";

export const metadata: Metadata = {
  title: "Invitados · Admin · GOTY Picks 2026",
  robots: { index: false },
};

const dosCifras = (n: number) => String(n).padStart(2, "0");
const texto = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

/*
 * Boletas de invitados: gente que mandó su boleta (captura, link) sin entrar con Google. El admin la registra
 * aquí, desde el celular, y entra al ranking con la marca «invitado». Mismo candado que /admin (404 si no eres
 * admin) y mismo cierre que todos. Para corregir una: «Quitar» y registrarla otra vez.
 */
export default async function Invitados({ searchParams }: PageProps<"/admin/invitados">) {
  const db = await sesionAdmin();
  if (!db) notFound();
  const params = await searchParams;
  const fallo = texto(params.fallo);

  const { data, error } = await db
    .from("invitados")
    .select("id, alias, codigo")
    .order("actualizada_en", { ascending: false });
  if (error) console.error("Supabase invitados (admin)", error);
  const invitados = (data ?? []).map((f) => ({
    id: f.id as string,
    alias: f.alias as string,
    picks: decodificar(f.codigo as string),
  }));

  // Lo capturado vuelve tras un error, para no elegir todo otra vez.
  const previos = new Map(decodificar(texto(params.p)).map((p) => [p.cat, p]));
  const abiertas = participacionesAbiertas();
  const { las5, resto } = categoriasFormulario();

  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-8 pb-16">
      <Link href="/admin" className="text-sm text-tenue underline underline-offset-4">
        ← Ganadores
      </Link>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h1 className="font-display text-5xl leading-none tracking-tight">Invitados</h1>
        <p className="font-pixel text-base text-oro">
          {dosCifras(invitados.length)}
          <span className="sr-only"> boletas registradas</span>
        </p>
      </div>
      <p className="mt-3 text-sm text-tenue text-pretty">
        Boletas de gente que no entró con Google. Compiten igual que las demás y en el ranking llevan la marca
        «invitado». Se registran hasta el cierre, igual que todas.
      </p>

      {(fallo || error) && (
        <p role="alert" className="mt-4 border border-amor/60 bg-amor/10 px-4 py-3 text-sm text-marfil">
          {error ? "No se pudieron leer los invitados. Recarga la página." : mensajeFallo(fallo, texto(params.faltan))}
        </p>
      )}
      {(params.ok || params.quitado) && !fallo && (
        <p role="status" className="mt-4 border border-oro/50 bg-oro/10 px-4 py-3 text-sm text-marfil">
          {params.ok ? `Listo: «${texto(params.ok)}» ya está en el ranking.` : `Se quitó «${texto(params.quitado)}».`}
        </p>
      )}

      {abiertas ? (
        // La key rehace el formulario en cada vuelta: vacío tras registrar, con lo capturado tras un error.
        <form key={new URLSearchParams(params as Record<string, string>).toString()} action={registrarInvitado} className="mt-8">
          <label className="block text-sm text-tenue" htmlFor="alias">
            Alias en el ranking <span className="text-tenue/70">(público, 2 a {ALIAS_MAX} caracteres)</span>
          </label>
          <span className="mt-2 flex items-baseline gap-3 border-b-2 border-borde pb-1 transition-colors focus-within:border-oro">
            <span className="font-pixel text-base text-oro">P2</span>
            <input
              id="alias"
              name="alias"
              type="text"
              required
              minLength={2}
              maxLength={ALIAS_MAX}
              defaultValue={texto(params.a)}
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent font-display text-3xl placeholder:text-tenue/50 focus:outline-none"
            />
          </span>

          <p className="mt-6 text-sm text-tenue text-pretty">
            La <IconoPixel nombre="moneda" titulo="moneda" className="mx-0.5 align-[-0.25em] text-[20px]" /> va igual
            que el <IconoPixel nombre="corazon" titulo="corazón" className="mx-0.5 align-[-0.15em] text-[16px]" /> salvo
            que elijas otra. Para entrar al ranking hacen falta las cinco primeras.
          </p>
          <div className="mt-4 space-y-5">
            {las5.map((cat) => (
              <Categoria key={cat} cat={cat} previo={previos.get(cat)} />
            ))}
          </div>
          <h2 className="mt-8 border-b border-oro/25 pb-2 font-display text-2xl">Solo si mandó top 10</h2>
          <div className="mt-4 space-y-5">
            {resto.map((cat) => (
              <Categoria key={cat} cat={cat} previo={previos.get(cat)} />
            ))}
          </div>

          <details className="mt-8 border-t border-borde pt-4">
            <summary className="cursor-pointer text-sm text-tenue">¿Tienes su link? Pégalo aquí en vez de elegir</summary>
            <label className="mt-3 block text-sm text-tenue" htmlFor="link">
              Link de su boleta (/resultado?p=… o /?p=…) o el código
            </label>
            <input
              id="link"
              name="link"
              type="text"
              inputMode="url"
              autoComplete="off"
              className="mt-2 w-full border border-borde bg-panel px-3 py-2 text-sm focus:border-oro focus:outline-none"
            />
          </details>

          <BotonRegistrar />
        </form>
      ) : (
        <p className="mt-8 border-y border-oro/25 py-5 text-sm text-tenue text-pretty">
          Las participaciones ya cerraron: empezó el pre-show. Ya no se pueden registrar ni quitar invitados.
        </p>
      )}

      <section aria-labelledby="registrados" className="mt-12">
        <h2 id="registrados" className="border-b border-oro/25 pb-2 font-display text-2xl">
          Registrados
        </h2>
        {invitados.length === 0 ? (
          <p className="mt-3 text-sm text-tenue">Todavía ninguno.</p>
        ) : (
          <ul>
            {invitados.map((inv) => (
              <li key={inv.id} className="border-b border-borde py-4 last:border-b-0">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="min-w-0 truncate font-semibold">{inv.alias}</p>
                  {abiertas && (
                    <form action={quitarInvitado} className="shrink-0">
                      <input type="hidden" name="id" value={inv.id} />
                      <BotonQuitarInvitado />
                    </form>
                  )}
                </div>
                <p className="text-sm text-tenue">{listaLigas(ligasDe(inv.picks)) || "No entra a ninguna liga"}</p>
                <ResumenPicks picks={inv.picks} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function mensajeFallo(fallo: string, faltan: string): string {
  switch (fallo) {
    case "cerrado":
      return "Las participaciones ya cerraron.";
    case "link":
      return "Ese link no trae una boleta válida. Revisa que tenga ?p=… o elige los picks a mano.";
    case "alias":
      return "Falta el alias (2 a 20 caracteres).";
    case "vacia":
      return "La boleta está vacía: elige al menos las cinco primeras.";
    case "faltan": {
      const nombres = faltan
        .split(",")
        .map((c) => CATEGORIAS[Number(c)]?.nombre)
        .filter(Boolean);
      return `Para entrar al ranking le falta: ${nombres.join(", ")}.`;
    }
    case "ocupado":
      return "Ese alias ya lo usa alguien en el ranking. Prueba con otro.";
    case "quitar":
      return "No se pudo quitar. Recarga e intenta otra vez.";
    default:
      return "No se pudo guardar. Intenta otra vez.";
  }
}

/** Un bloque del formulario: ❤️ y 💰 de una categoría. */
function Categoria({ cat, previo }: { cat: number; previo?: Pick }) {
  const categoria = CATEGORIAS[cat];
  const fav = previo?.fav ?? null;
  const bet = previo?.bet ?? null;
  const valorBet = !previo || bet === fav ? IGUAL : bet === null ? "" : String(bet);
  const opciones = categoria.nominados.map((n, j) => (
    <option key={j} value={j}>
      {n.detalle ? `${n.titulo} · ${n.detalle}` : n.titulo}
    </option>
  ));
  const select = "mt-1 w-full border border-borde bg-panel px-2 py-2 text-sm focus:border-oro focus:outline-none";
  return (
    <fieldset>
      <legend className="font-display text-xl leading-tight">{categoria.nombre}</legend>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <label className="block min-w-0 text-sm text-tenue">
          <IconoPixel nombre="corazon" titulo="Favorito" className="text-[16px]" />
          <select name={`fav-${cat}`} defaultValue={fav === null ? "" : String(fav)} className={select}>
            <option value="">—</option>
            {opciones}
          </select>
        </label>
        <label className="block min-w-0 text-sm text-tenue">
          <IconoPixel nombre="moneda" titulo="Apuesta" className="text-[20px]" />
          <select name={`bet-${cat}`} defaultValue={valorBet} className={select}>
            <option value={IGUAL}>Igual que ❤️</option>
            <option value="">—</option>
            {opciones}
          </select>
        </label>
      </div>
    </fieldset>
  );
}

/** Lo registrado, para cotejarlo con la captura: una línea por categoría. */
function ResumenPicks({ picks }: { picks: Pick[] }) {
  return (
    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
      {picks.map((p) => {
        const c = CATEGORIAS[p.cat];
        const t = (i: number | null) => (i === null ? "—" : c.nominados[i].titulo);
        return (
          <div key={p.cat} className="contents">
            <dt className="text-tenue">{c.nombre}</dt>
            <dd className="min-w-0 truncate">
              {p.fav === p.bet ? (
                t(p.fav)
              ) : (
                <>
                  <IconoPixel nombre="corazon" titulo="Favorito" className="align-[-0.15em] text-[16px]" /> {t(p.fav)}{" "}
                  <IconoPixel nombre="moneda" titulo="Apuesta" className="ml-1 align-[-0.25em] text-[20px]" /> {t(p.bet)}
                </>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
