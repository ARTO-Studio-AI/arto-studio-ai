"use client";

import { useId, useState } from "react";
import { DETAIL_MAX, REQUEST_KINDS, TITLE_MAX, TOOL_MAX, type RequestKind } from "@/lib/peticiones";
import type { PeticionesCopy } from "@/lib/peticiones-copy";

/* Formulario de /peticiones. Solo se pinta para usuarios Pro (la pagina lo decide en el
 * servidor) y la ruta /api/peticiones vuelve a revisar sesion y plan: esto es solo la forma. */

const FIELD = "w-full rounded-[var(--radius-sm)] border border-black bg-white px-3.5 py-3 text-[15px] text-black placeholder:text-[var(--ink-3)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]";
const LABEL = "font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-2)]";

export function PeticionForm({ t, lang }: { t: PeticionesCopy["form"]; lang: "es" | "en" }) {
  const ids = { title: useId(), detail: useId(), tool: useId() };
  const [kind, setKind] = useState<RequestKind>("prompt");
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [tool, setTool] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/peticiones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, title, detail, tool, lang }),
      });
      if (res.ok) {
        setStatus("ok");
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(t.errors[data.error ?? ""] ?? t.errors.generic);
      setStatus("error");
    } catch {
      setError(t.errors.network);
      setStatus("error");
    }
  }

  if (status === "ok") {
    return (
      <div className="grid gap-4 rounded-[var(--radius-lg)] border-2 border-black bg-white p-6" role="status">
        <p className="text-lg font-semibold">{t.ok}</p>
        <button
          type="button"
          onClick={() => {
            setTitle("");
            setDetail("");
            setTool("");
            setStatus("idle");
          }}
          className="justify-self-start text-[15px] font-semibold underline decoration-[var(--accent)] underline-offset-[3px]"
        >
          {t.another}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-5 rounded-[var(--radius-lg)] border border-black/30 bg-white p-6">
      <fieldset className="grid gap-2">
        <legend className={LABEL}>{t.kind}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {REQUEST_KINDS.map((k) => (
            <label
              key={k}
              className={`cursor-pointer rounded-full border border-black px-3.5 py-1.5 text-[14px] font-semibold ${kind === k ? "bg-black text-white" : "bg-white text-black hover:bg-[var(--lime-hover)]"}`}
            >
              <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="sr-only" />
              {t.kinds[k]}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-2">
        <label htmlFor={ids.title} className={LABEL}>{t.title}</label>
        <input id={ids.title} required minLength={5} maxLength={TITLE_MAX} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t.titlePh} className={FIELD} />
      </div>
      <div className="grid gap-2">
        <label htmlFor={ids.detail} className={LABEL}>{t.detail}</label>
        <textarea
          id={ids.detail}
          required
          minLength={20}
          maxLength={DETAIL_MAX}
          rows={6}
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          placeholder={t.detailPh}
          className={FIELD}
        />
        <p className="font-mono text-xs text-[var(--ink-3)]">
          {t.detailHint} {detail.length}/{DETAIL_MAX}
        </p>
      </div>
      <div className="grid gap-2">
        <label htmlFor={ids.tool} className={LABEL}>{t.tool}</label>
        <input id={ids.tool} maxLength={TOOL_MAX} value={tool} onChange={(e) => setTool(e.target.value)} placeholder={t.toolPh} className={FIELD} />
      </div>
      {status === "error" && (
        <p role="alert" className="text-[15px] font-semibold text-black">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex items-center justify-center justify-self-start rounded-[var(--radius-sm)] border border-transparent bg-[var(--accent)] px-[18px] py-3 text-[15px] font-bold leading-tight text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
      >
        {status === "sending" ? t.sending : t.submit}
      </button>
    </form>
  );
}
