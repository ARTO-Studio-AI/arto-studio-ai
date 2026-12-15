import type { Locale } from "@/i18n/config";
import type { RequestKind } from "@/lib/peticiones";

/* Textos de /peticiones (15 dic 2026), ES y EN escritos en paralelo con el mismo tono.
 * Sin em dashes y sin las palabras prohibidas de CLAUDE.md. */

export interface PeticionesCopy {
  metaTitle: string;
  metaDescription: string;
  crumbs: { home: string; here: string };
  eyebrow: string;
  h1: string;
  h1Key: string;
  lead: string;
  meta: string;
  mediaWord: string;
  mediaTag: string;
  mediaCaption: string;
  cta: {
    anonPrimary: string;
    anonSecondary: string;
    freePrimary: string;
    freeSecondary: string;
    proPrimary: string;
    proSecondary: string;
  };
  sections: {
    howEyebrow: string;
    howTitle: string;
    howSteps: string[];
    whatEyebrow: string;
    whatTitle: string;
    whatItems: string[];
    gateEyebrow: string;
    gateTitle: string;
    gateAnon: string;
    gateFree: string;
    formEyebrow: string;
    formTitle: string;
  };
  facts: { title: string; rows: [string, string][] };
  disclaimer: string;
  form: {
    kind: string;
    kinds: Record<RequestKind, string>;
    title: string;
    titlePh: string;
    detail: string;
    detailPh: string;
    detailHint: string;
    tool: string;
    toolPh: string;
    submit: string;
    sending: string;
    ok: string;
    another: string;
    errors: Record<string, string>;
  };
}

export const PETICIONES_COPY: Record<Locale, PeticionesCopy> = {
  es: {
    metaTitle: "Peticiones Pro: pide el prompt o skill que te falta",
    metaDescription:
      "Si tienes plan Pro, pide el prompt, skill, agente o servicio que necesitas en ARTO Studio AI. Lo revisamos cada lunes y te contestamos en máximo siete días.",
    crumbs: { home: "Inicio", here: "Peticiones" },
    eyebrow: "Peticiones Pro",
    h1: "Pide el prompt",
    h1Key: "que te falta",
    lead: "Si tienes plan Pro, dinos qué prompt, skill, agente o servicio necesitas. Lo revisamos cada lunes y te contestamos por correo en máximo siete días.",
    meta: "Solo Pro y planes superiores · Respuesta en máximo 7 días",
    mediaWord: "Pídelo",
    mediaTag: "creative.artostudio.ai/peticiones",
    mediaCaption: "Cada petición la lee una persona del equipo de ARTO.",
    cta: {
      anonPrimary: "Entra a tu cuenta",
      anonSecondary: "Ver planes",
      freePrimary: "Sube a Pro",
      freeSecondary: "Ver prompts gratis",
      proPrimary: "Hacer mi petición",
      proSecondary: "Ver lo que ya hay",
    },
    sections: {
      howEyebrow: "Cómo funciona",
      howTitle: "De tu petición al catálogo",
      howSteps: [
        "Escribe qué necesitas, para qué lo vas a usar y en qué herramienta.",
        "Cada lunes el equipo revisa las peticiones nuevas.",
        "Te contestamos por correo en máximo siete días: si lo hacemos, cuándo sale o qué ya existe que te sirve.",
        "Si sale, aparece en el catálogo para todos los usuarios Pro.",
      ],
      whatEyebrow: "Qué puedes pedir",
      whatTitle: "Prompts, skills, agentes o un servicio",
      whatItems: [
        "Un prompt para una tarea que repites cada semana.",
        "Un skill para Claude que haga un proceso completo, como un brief o una cotización.",
        "Un agente o un mod para tu forma de trabajar.",
        "Un servicio de ARTO: una implantación de IA o un taller para tu equipo.",
      ],
      gateEyebrow: "Solo Pro",
      gateTitle: "Las peticiones son para usuarios Pro",
      gateAnon: "Entra con tu cuenta para revisar tu plan. Si ya tienes Pro, aquí aparece el formulario.",
      gateFree: "Tu cuenta está en el plan Free. Con Pro de 9 USD al mes tienes todos los prompts y puedes pedir los que te falten.",
      formEyebrow: "Tu petición",
      formTitle: "Cuéntanos qué necesitas",
    },
    facts: {
      title: "Ficha rápida",
      rows: [
        ["Quién puede pedir", "Pro y planes superiores"],
        ["Qué se pide", "Prompts, skills, agentes y servicios"],
        ["Revisión", "Cada lunes"],
        ["Respuesta", "Máximo 7 días, por correo"],
        ["Límite", "5 peticiones por hora"],
      ],
    },
    disclaimer: "Pedir no garantiza que lo hagamos. Siempre te contestamos con el motivo.",
    form: {
      kind: "Qué pides",
      kinds: { prompt: "Prompt", skill: "Skill", agente: "Agente", servicio: "Servicio", otro: "Otro" },
      title: "Nombre corto",
      titlePh: "Ej. Prompt para guion de reel de 30 segundos",
      detail: "Qué necesitas y para qué",
      detailPh: "Cuéntanos la tarea, quién lo va a usar y qué resultado esperas.",
      detailHint: "Entre 20 y 2,000 caracteres.",
      tool: "Herramienta (opcional)",
      toolPh: "Claude, ChatGPT, Midjourney...",
      submit: "Mandar petición",
      sending: "Mandando...",
      ok: "Listo. Recibimos tu petición. Te contestamos por correo en máximo siete días.",
      another: "Hacer otra petición",
      errors: {
        invalid_kind: "Escoge qué pides.",
        invalid_title: "El nombre debe tener entre 5 y 120 caracteres.",
        invalid_detail: "Cuéntanos más: entre 20 y 2,000 caracteres.",
        invalid_tool: "La herramienta debe tener máximo 80 caracteres.",
        unauthenticated: "Tu sesión terminó. Vuelve a entrar.",
        not_pro: "Las peticiones son solo para usuarios Pro.",
        rate_limited: "Ya mandaste 5 peticiones esta hora. Prueba más tarde.",
        not_configured: "El buzón de peticiones todavía no está abierto. Prueba en unas horas.",
        generic: "No pudimos guardar tu petición. Inténtalo de nuevo.",
        network: "Sin conexión. Inténtalo de nuevo.",
      },
    },
  },
  en: {
    metaTitle: "Pro requests: ask for the prompt or skill you need",
    metaDescription:
      "On the Pro plan, ask ARTO Studio AI for the prompt, skill, agent or service you need. We review requests every Monday and reply within seven days.",
    crumbs: { home: "Home", here: "Requests" },
    eyebrow: "Pro requests",
    h1: "Ask for the prompt",
    h1Key: "you need",
    lead: "On the Pro plan, tell us which prompt, skill, agent or service you need. We review requests every Monday and reply by email within seven days.",
    meta: "Pro and higher plans only · Reply within 7 days",
    mediaWord: "Ask",
    mediaTag: "creative.artostudio.ai/requests",
    mediaCaption: "A person on the ARTO team reads every request.",
    cta: {
      anonPrimary: "Sign in",
      anonSecondary: "See plans",
      freePrimary: "Upgrade to Pro",
      freeSecondary: "See free prompts",
      proPrimary: "Make a request",
      proSecondary: "See what's there",
    },
    sections: {
      howEyebrow: "How it works",
      howTitle: "From your request to the catalog",
      howSteps: [
        "Write what you need, what it's for and which tool you use.",
        "Every Monday the team reviews new requests.",
        "We reply by email within seven days: whether we'll make it, when it ships, or what already exists that works for you.",
        "If it ships, it shows up in the catalog for every Pro user.",
      ],
      whatEyebrow: "What you can ask for",
      whatTitle: "Prompts, skills, agents or a service",
      whatItems: [
        "A prompt for a task you repeat every week.",
        "A Claude skill that runs a full process, like a brief or a quote.",
        "An agent or a mod for the way you work.",
        "An ARTO service: an AI rollout or a workshop for your team.",
      ],
      gateEyebrow: "Pro only",
      gateTitle: "Requests are for Pro users",
      gateAnon: "Sign in so we can check your plan. If you're on Pro, the form shows up here.",
      gateFree: "Your account is on the Free plan. Pro is 9 USD a month, gives you every prompt and lets you ask for the ones you're missing.",
      formEyebrow: "Your request",
      formTitle: "Tell us what you need",
    },
    facts: {
      title: "Quick facts",
      rows: [
        ["Who can ask", "Pro and higher plans"],
        ["What you can ask for", "Prompts, skills, agents and services"],
        ["Review", "Every Monday"],
        ["Reply", "Within 7 days, by email"],
        ["Limit", "5 requests per hour"],
      ],
    },
    disclaimer: "A request doesn't guarantee we'll make it. We always reply with the reason.",
    form: {
      kind: "What you need",
      kinds: { prompt: "Prompt", skill: "Skill", agente: "Agent", servicio: "Service", otro: "Other" },
      title: "Short name",
      titlePh: "E.g. Prompt for a 30-second reel script",
      detail: "What you need and what it's for",
      detailPh: "Tell us the task, who will use it and what result you expect.",
      detailHint: "Between 20 and 2,000 characters.",
      tool: "Tool (optional)",
      toolPh: "Claude, ChatGPT, Midjourney...",
      submit: "Send request",
      sending: "Sending...",
      ok: "Done. We got your request. We'll reply by email within seven days.",
      another: "Make another request",
      errors: {
        invalid_kind: "Pick what you need.",
        invalid_title: "The name needs 5 to 120 characters.",
        invalid_detail: "Tell us more: 20 to 2,000 characters.",
        invalid_tool: "The tool can have up to 80 characters.",
        unauthenticated: "Your session ended. Sign in again.",
        not_pro: "Requests are for Pro users only.",
        rate_limited: "You sent 5 requests this hour. Try again later.",
        not_configured: "The request inbox isn't open yet. Try again in a few hours.",
        generic: "We couldn't save your request. Try again.",
        network: "No connection. Try again.",
      },
    },
  },
};
