/* Pone los acentos que faltan en el espanol del catalogo (tabla prompts). Pedido de Alicia, 24 dic 2026.
 *
 *   npx tsx scripts/acentos-catalogo.ts                      # simulacro: no escribe en la base
 *   npx tsx scripts/acentos-catalogo.ts --hasta 100          # solo los codigos 0001 a 0100
 *   npx tsx scripts/acentos-catalogo.ts --cuerpo             # tambien prompt_es, no solo title_es
 *   npx tsx scripts/acentos-catalogo.ts --cuerpo --apply     # escribe
 *   npx tsx scripts/acentos-catalogo.ts --restaurar <respaldo.json>   # regresa al texto anterior
 *
 * Usa NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY del entorno. Siempre deja en /tmp la lista
 * de cambios para revisarla y un respaldo con el texto anterior; con --apply el respaldo se escribe
 * antes de tocar nada. Cada fila se actualiza solo si nadie la cambio desde que se leyo. */
import { readFileSync, writeFileSync } from "fs";
import { createClient } from "@supabase/supabase-js";
import { fixAccents } from "../src/lib/acentos";

type Field = "title_es" | "prompt_es";
interface Change { id: string; field: Field; before: string; after: string }

const args = process.argv.slice(2);
const has = (f: string) => args.includes(f);
const valueOf = (f: string) => (has(f) ? args[args.indexOf(f) + 1] : undefined);
const BLOCK = 500;

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY");
  const sb = createClient(url, key, { auth: { persistSession: false } });

  // Se vuelve a leer antes de escribir: el texto no cabe en la URL como filtro.
  const write = async (c: Change) => {
    const { data: now, error: readError } = await sb.from("prompts").select(c.field).eq("id", c.id).maybeSingle();
    if (readError) throw new Error(`${c.id}: ${readError.message}`);
    if ((now as Partial<Record<Field, string>> | null)?.[c.field] !== c.before) return false;
    const { error } = await sb.from("prompts").update({ [c.field]: c.after }).eq("id", c.id);
    if (error) throw new Error(`${c.id}: ${error.message}`);
    return true;
  };
  const writeAll = async (list: Change[]) => {
    let done = 0;
    for (const c of list) {
      if (await write(c)) done++;
      else console.warn(`${c.id} ${c.field}: cambio desde que se leyo, no se toca`);
    }
    console.log(`Actualizados ${done} de ${list.length}.`);
  };

  const restore = valueOf("--restaurar");
  if (restore) {
    const list = JSON.parse(readFileSync(restore, "utf8")) as Change[];
    return writeAll(list.map((c) => ({ ...c, before: c.after, after: c.before })));
  }

  const max = Number(valueOf("--hasta") ?? 9999);
  if (!Number.isInteger(max) || max < 1) throw new Error("--hasta pide un numero, por ejemplo 100");
  const fields: Field[] = has("--cuerpo") ? ["title_es", "prompt_es"] : ["title_es"];
  const changes: Change[] = [];
  for (let from = 0; ; from += BLOCK) {
    const { data, error } = await sb.from("prompts").select("id, title_es, prompt_es").order("id").range(from, from + BLOCK - 1);
    if (error) throw new Error(error.message);
    for (const row of (data ?? []) as { id: string; title_es: string | null; prompt_es: string | null }[]) {
      if (Number(row.id.slice(3)) > max) continue;
      for (const field of fields) {
        const before = row[field] ?? "";
        const after = fixAccents(before);
        if (after !== before) changes.push({ id: row.id, field, before, after });
      }
    }
    if (!data || data.length < BLOCK) break;
  }

  const file = `/tmp/acentos-respaldo-${Date.now()}.json`;
  writeFileSync(file, JSON.stringify(changes, null, 2));
  console.log(`${changes.length} textos por corregir (${new Set(changes.map((c) => c.id)).size} prompts). Respaldo y lista: ${file}`);
  for (const c of changes.filter((x) => x.field === "title_es").slice(0, 15)) console.log(`  ${c.id}  ${c.before}  ->  ${c.after}`);
  if (has("--apply")) await writeAll(changes);
  else console.log("Simulacro: no se escribio nada. Para aplicar agrega --apply.");
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
});
