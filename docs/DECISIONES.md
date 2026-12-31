# DECISIONES.md · lo que ya se decidió, quién lo decidió y qué NO hay que "arreglar"

> **Para qué existe.** Guarda **decisiones de negocio y de criterio tomadas por personas** que un
> agente no puede deducir leyendo el código y que, si las desconoce, va a "corregir". La columna
> que más importa es **«qué NO hacer»**.

**Cómo se lee:** busca la fila antes de cambiar un comportamiento que te parezca mal. Si la fila
explica la divergencia, ya se analizó y hay una persona detrás.

**Cómo se mantiene:** cuando Victor o quien corresponda decida algo que el código va a obedecer,
**se agrega la fila en el mismo PR**. Una decisión que solo vive en el chat se pierde en la
siguiente sesión.

**Dos series, una numeración (nota del 2026-12-07).** Las decisiones viven en este archivo y en la base
📌 ASAI Decisiones de Notion (https://app.notion.com/p/7e218c0aa02f416d916a060ac1fc281c). D20 a D29 de Notion
(por ejemplo D23, los dos públicos; D24, el Pack de fundadores) solo están allá. Antes de crear una decisión
nueva se busca la siguiente clave libre **en las dos**. Ojo: este archivo usó D20 y D21 para la paleta índigo
y la marca v2.0, que en Notion son otras decisiones; al citarlas, di «D21 del repo» o «D21 de Notion».

---

## 1 · Sistema de trabajo (relaunch del 2026-09-10)

### D1 · Calco completo del sistema de Nómina

| | |
|---|---|
| **Quién** | Victor, 2026-09-10 |
| **Qué se decidió** | ASAI adopta el mismo sistema de trabajo que ARTO Nómina: `CLAUDE.md` con §0, `AGENTS.md`, `docs/DECISIONES.md`, reporte de estatus en 5 tablas, nota fechada en Notion, CI como candado |
| **Por qué** | El sistema ya está probado en Nómina y no tiene sentido inventar otro. Reduce el costo de que una sesión cambie de proyecto |
| **Qué NO hacer** | No inventar formatos nuevos de reporte ni de docs. Si algo falta aquí, mirar cómo lo resolvió Nómina antes de diseñarlo |
| **Dónde** | `CLAUDE.md` §0, `AGENTS.md`, este archivo |

### D2 · «Por ahora puro main», sin staging

| | |
|---|---|
| **Quién** | Victor, 2026-09-10 |
| **Qué se decidió** | No hay rama ni ambiente de staging. El flujo es rama → PR a `main` → producción. El preview de Vercel del PR es el único ambiente intermedio |
| **Por qué** | Un solo operador, un producto chico; staging duplicaría env vars, base y trabajo sin que nadie lo use. Se revisa cuando haya equipo |
| **Qué NO hacer** | No crear rama `staging` ni un segundo proyecto de Vercel. No mergear sin haber verificado el preview del PR |
| **Dónde** | `CLAUDE.md` «Ramas y PRs», `.github/workflows/ci.yml` |

### D3 · La Ronda corre en la MacBook por ssh; todo vive en el Mini

| | |
|---|---|
| **Quién** | Victor, 2026-09-10 |
| **Qué se decidió** | Las sesiones de Claude Code se lanzan desde la MacBook, pero el repo, las deps, el `gh` y el `vercel` linkeado viven en el Mac Mini (`~/Projects/arto-studio-ai`). Se trabaja por `ssh mac-mini` y worktrees |
| **Por qué** | El Mini está encendido 24/7 y tiene los secretos; la MacBook duerme y se cierra |
| **Qué NO hacer** | No clonar el repo en la MacBook. No correr `nohup` ni servicios ahí. No editar el checkout principal si otra sesión lo tiene en una rama |
| **Dónde** | `~/.claude/CLAUDE.md` global de Victor, `CLAUDE.md` «Ramas y PRs» |

### D4 · Acento de marca

| | |
|---|---|
| **Quién** | Victor, 2026-09-10 |
| **Qué se decidió** | Si existe un color de acento oficial de ARTO en Brand Assets de Notion, se usa ese. Si no existe, el acento es `#ff4d00` |
| **Por qué** | Evitar que cada sesión invente un naranja distinto |
| **Qué NO hacer** | No introducir un acento nuevo «porque queda mejor». Si el oficial aparece después, se migra en un solo PR |
| **Dónde** | Brand Assets en Notion (`1e5f185925c481079cadef991cb9ca97`), `src/app/globals.css` |

### D5 · Quién crea cada variable de entorno

| | |
|---|---|
| **Quién** | Victor, 2026-09-10 |
| **Qué se decidió** | Code crea `CRON_SECRET` en Vercel (2026-09-11). Victor crea la cuenta de PostHog (`NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`) y define `EMAIL_FROM` con el dominio verificado en Resend |
| **Por qué** | Las cuentas las crea Victor (regla dura del stack). Un secreto aleatorio como `CRON_SECRET` lo puede generar Code sin abrir ninguna cuenta |
| **Qué NO hacer** | Code no crea cuentas ni hace OAuth a nombre de Victor. No inventar un `EMAIL_FROM` con un dominio no verificado |
| **Dónde** | `.env.example`, Vercel env de producción |

### D6 · Dominio canónico `creative.artostudio.ai`

| | |
|---|---|
| **Quién** | Victor, 2026-09-10 |
| **Qué se decidió** | El dominio de producción es `https://creative.artostudio.ai`. `arto-studio-ai.vercel.app` es el alias técnico de Vercel, no el que se comunica |
| **Por qué** | Consistencia de marca y SEO: un solo host canónico |
| **Qué NO hacer** | No poner `arto-studio-ai.vercel.app` en correos, OG, sitemap ni copys nuevos. Desde el 2026-10-16 el digest usa `SITE_URL` vía la plantilla de marca (`src/lib/email-templates/digest.ts`) |
| **Dónde** | `NEXT_PUBLIC_SITE_URL`, `src/app/robots.ts` |

### D7 · Pricing de lanzamiento: Free con tope de 3 prompts al día

| | |
|---|---|
| **Quién** | Victor, 2026-09-10 (investigar antes de decidir); decidió el 2026-09-11 |
| **Qué se decidió** | Free con 3 prompts abiertos al día y búsquedas libres; Pro $9 USD al mes; Studio $29 USD al mes, próximamente; Agents sin precio y próximamente; precios de lanzamiento |
| **Por qué** | Texto literal de Victor: «la decisión va a ser free y dejar que nomás puedan buscar tres prompts al día, y hay que agregar el contador, obviamente. Dejaré los precios que tenemos: 9 29, y el de agente hay que dejarlo sin precio y dejarlo como coming soon. La idea es que hagamos estos precios de lanzamiento y luego los podemos ir subiendo». Aclaración suya: «solo tres abiertos por día no busquedas» |
| **Qué NO hacer** | No subir precios ni cambiar productos de Stripe sin decisión escrita de Victor. No contar búsquedas en el tope |
| **Dónde** | `src/lib/prompt-limit.ts`, página de pricing, migración `0009_prompt_opens` |

### Precio Fundador de Pro: $9 USD para los primeros 20

| | |
|---|---|
| **Quién** | Alicia, CEO de Creative, en su pedido del 2026-12-24 (https://app.notion.com/p/440f185925c48197bf8afe62354c1e75). Victor lo autorizó ese día en el hilo de pedidos: «adelante con todo». Implementó Code; auditoría de Fable en el PR |
| **Qué se decidió** | Los $9 USD al mes de Pro son Precio Fundador para los primeros 20 usuarios de pago, con los lugares que quedan a la vista en `/pricing`. El precio regular será $19 USD al mes o $149 USD al año, a partir del usuario 21. Quien entra a $9 se queda en $9 |
| **Cómo se cuenta** | Cuentas con suscripción de Stripe en `active` o `past_due`. Desde el PR 189 (2026-12-30) también cuentan las canceladas: un lugar usado no se reabre. Un Pro regalado desde el admin no ocupa lugar. Si la base no responde, el aviso sale sin número |
| **Desde el lugar 21** | Alicia, 2026-12-30 (https://app.notion.com/p/446f185925c481048a5ed2fcd7cea9b4): la promo del 50 % se apaga (1A) y quien cancela y vuelve con los 20 lugares llenos paga el precio vigente, sin descuento (2A) |
| **Antes de cobrar** | Si el precio que vio la persona (`?seen=`) no es el que se cobraría, no se cobra y se avisa en `/pricing`. La sesión de fundador vence a los 31 min y aparta su lugar. Sin conteo o sin lectura de Stripe, no se cobra a ciegas |
| **Qué falta** | Sigue apagado: no existen `STRIPE_PRICE_ID_PRO_19` ni `STRIPE_PRICE_ID_PRO_149`. Victor pidió el 2026-12-30 una oferta mejor antes de cobrar $19; solo se enciende con su OK a esa oferta |
| **Qué NO hacer** | No subir el precio a quien ya paga $9. No cobrar $19 mientras la página muestre $9 |
| **Dónde** | `src/lib/founder-seats.ts`, `src/lib/founder-holds.ts`, checkout de Pro, página de pricing |

### D8 · Testimonios y secuencia de emails ASAP, sin inventar testimonios

| | |
|---|---|
| **Quién** | Victor, 2026-09-10 |
| **Qué se decidió** | Se prioriza una sección de testimonios y una secuencia de emails de onboarding. Los testimonios se piden a clientes reales |
| **Por qué** | Prueba social y activación son lo que más falta en el funnel |
| **Qué NO hacer** | **No inventar testimonios ni nombres.** Placeholder visible o nada, hasta que haya uno real. Cambios de email pasan por Fable (está fuera del auto-fix) |
| **Dónde** | Notion hub «ARTO Studio AI Web» |

### D9 · Medición y captación (Fase 1C)

| | |
|---|---|
| **Quién** | Victor, plan del Sprint 1 (Fase 1C); ejecutó Fable el 2026-09-13 |
| **Qué se decidió** | PostHog es la analítica de producto (US Cloud, proyecto 604228) y Vercel Analytics + Speed Insights la de tráfico y rendimiento. Eventos tipados en `src/lib/analytics.ts` y documentados en `docs/METRICS.md`; nada se manda fuera de esa lista. `identify` con el id de Supabase, nunca con el email; `person_profiles: identified_only`; se respeta `doNotTrack`; autocapture apagado. Atribución de **primer toque** en la cookie `asai_utm` (30 días): una vez puesta no se sobreescribe. Empresa y rol en el login son opcionales y nunca bloquean. La audiencia de Resend recibe contactos sin mandar ningún correo |
| **Por qué** | Sin medición no se puede decidir precio ni onboarding (D7, D8). Identificar por id y no por email limita lo que sale a un tercero. Primer toque porque lo que se quiere saber es qué canal trae gente nueva, no cuál cierra |
| **Qué NO hacer** | No mandar email, nombre ni empresa a PostHog. No encender autocapture ni session replay sin decisión de Victor; desde el 2026-09-13 (H-47) el init lleva `disable_session_recording: true` y solo se quita con esa decisión y con aviso de cookies (H-48). No cambiar la cookie `asai_utm` a último toque. No convertir Empresa y Rol en obligatorios. No mandar correos desde `resend-audience.ts` (los envíos pasan por Fable, están fuera del auto-fix) |
| **Dónde** | `src/lib/analytics.ts`, `src/lib/analytics-server.ts`, `src/lib/attribution.ts`, `src/lib/resend-audience.ts`, `src/proxy.ts`, `docs/METRICS.md`, migración `0010_profile_capture.sql` |

## 2 · Seguridad

### Hotfix RLS aplicado en producción

| | |
|---|---|
| **Quién** | Victor dio el go el 2026-09-10; ejecutó Code; verificó Fable |
| **Qué se decidió** | Activar RLS sin políticas en las 17 tablas del schema `public` que no lo tenían |
| **Por qué** | Con la anon key pública, `GET /rest/v1/clients` devolvía las 8 filas con email, tier y hash de API key. Todo el código usa service role o `DATABASE_URL` (bypassrls), así que cerrar la anon key no rompe nada |
| **Qué NO hacer** | No desactivar RLS «para que funcione algo». Si una ruta necesita leer con la anon key, se escribe una política explícita en una migración. Pendiente aparte: revocar los grants a `anon` (lo hace Code en otro PR) |
| **Dónde** | `supabase/migrations/0005_rls_hotfix_2026-09-10.sql` |

## 3 · Modelo

### Modelo `claude-sonnet-5` (decisión B)

| | |
|---|---|
| **Quién** | Victor, 2026-09-10 (opción B de las que se le presentaron) |
| **Qué se decidió** | `ANTHROPIC_MODEL=claude-sonnet-5` en producción y como default en código. Precio de referencia $2 input / $10 output por millón de tokens |
| **Por qué** | Mejor calidad a menor costo que `claude-sonnet-4-5`; los defaults viejos ya apuntaban a modelos con fecha |
| **Qué NO hacer** | **No pasar `temperature`** en ninguna llamada: Sonnet 5 lo rechaza con 400. No volver a poner defaults con fecha (`claude-sonnet-4-20250514`) |
| **Dónde** | `src/lib/skills/engine.ts`, `src/app/api/admin/content/generate/route.ts`, `src/app/api/admin/outreach/drafts/route.ts` |

### Brand Roast v2: Opus 5.5 solo para el roast, lectura del sitio en el servidor y nunca un roast de plantilla

| | |
|---|---|
| **Quién** | Victor pidió el 2026-10-06 que el roast «funcione a la perfección» y autorizó cambiar el modelo. Midió y propuso Code; **pendiente de su firma en el PR** |
| **Qué se decidió** | El roast usa `ROAST_MODEL` (default `claude-opus-5-5`) con `ROAST_EFFORT` (default `low`), independiente de `ANTHROPIC_MODEL`. El servidor lee el sitio (`src/lib/site-snapshot.ts`) y hace **una** llamada con `output_config.format` (JSON Schema). Si el modelo falla, `/api/roast` responde **503** y la página ofrece reintentar. El roast sale en español con `lang: "es"`; sin `lang` el API sigue en inglés |
| **Por qué** | Medido en producción el 2026-10-06: con URL daba **504** siempre (web_fetch en varias vueltas pasaba de los 30 s); sin URL un pilar llegó sin score y la página mostró 5. Al fallar, la página inventaba un roast con frases al azar y lo presentaba como análisis. Comparativa con Oatly, Grupo Bimbo y Kavak: Sonnet 5 15 s, Sonnet 5.5 12-15 s, Opus 5.5 low ~16 s, Opus 5.5 medium 18-23 s. Opus 5.5 low da las observaciones más concretas (cita el copy real) por unos 7 centavos de dólar por roast |
| **Qué NO hacer** | No apuntar `ANTHROPIC_MODEL` a Opus 5.5 o Sonnet 5.5 sin migrar los demás skills: usan `tool_choice` forzado y esos modelos lo rechazan con 400. No volver a mostrar `roast-fallback.ts` como si fuera un análisis. No quitar las guardas de SSRF de `site-snapshot.ts` (IP validada al conectar, redirecciones revalidadas) |
| **Dónde** | `src/lib/roast-runner.ts`, `src/lib/roast-prompt.ts`, `src/lib/site-snapshot.ts`, `src/lib/skills/engine.ts` (`customRun`), `src/app/api/roast/route.ts`, `src/app/roast/page.tsx` |

### Prompts free completos sin registro

| | |
|---|---|
| **Quién** | Alicia, CEO de Creative, en su pedido del 2026-12-24 (https://app.notion.com/p/440f185925c48129bd17da0e379ed3dd). Victor lo autorizó ese día en el hilo de pedidos: «adelante con todo». Implementó Code; auditoría de Fable en el PR |
| **Qué se decidió** | Un prompt free se abre completo sin cuenta. Se conserva el tope de D7: 3 prompts al día también sin sesión, contados por la cookie `asai_vid`. Quien no guarda cookies recibe una nueva en cada visita y no llega al tope; se acepta, y así los buscadores leen la ficha completa. Debajo del prompt abierto va una invitación a crear la cuenta, que sirve para guardar favoritos y colecciones. Los prompts Pro siguen bloqueados |
| **Reemplaza** | La parte de «sin sesión se ven ~280 letras» de la decisión del 2026-10-06 (abajo). El consentimiento de correos de esa decisión sigue igual |
| **Al llegar al tope** | Sin sesión se ve el inicio del prompt y la pantalla de tope, con el mismo texto que ve quien tiene cuenta Free |
| **Qué NO hacer** | No quitar el tope sin decisión de Victor: es lo que distingue Free de Pro. No decir que crear la cuenta da más aperturas: las del día se pasan a la cuenta (`adoptOpens`) |
| **Dónde** | `src/app/[locale]/(marketing)/prompts/[id]/page.tsx`, `PromptLimitReached.tsx` y `SignupInvite.tsx`, `src/app/[locale]/(marketing)/prompts/page.tsx` |

### Registro obligatorio para la versión free y consentimiento de correos

> Desde el 2026-12-24 ya no se pide cuenta para ver un prompt free completo. Ver la sección de arriba. Lo demás sigue vigente.

| | |
|---|---|
| **Quién** | Victor, 2026-10-06: «tenemos que tener un login para que la gente nos deje su correo y puedan hacer login con la versión free… necesitamos tener una base de datos para poderles empezar a mandar nosotros correos electrónicos con promociones». Implementó Code; auditoría de Fable en el PR |
| **Qué se decidió** | Sin sesión se ve el catálogo y las primeras ~280 letras de cada prompt free; el prompt completo pide crear la cuenta gratis (enlace mágico o Google) y después regresa al mismo prompt (cookie `asai_next`, validada con `safeNextPath`). En el registro hay una casilla **sin marcar** para recibir promociones; se guarda en `user_metadata.marketing_opt_in` (`yes`/`no`) con versión del texto y fecha, y en `attribution_events.metadata`. Solo quien dijo que sí entra a la audiencia de Resend. Con sesión free sigue el tope de D7 (3 aperturas al día) |
| **Por qué** | Sin cuenta no hay lista a quién vender. El consentimiento expreso es lo que piden la LFPDPPP (México) y el RGPD (visitantes de la UE) para correos de promoción. Antes del cambio, el callback daba de alta a **todos** los registros en la audiencia sin preguntar |
| **Qué NO hacer** | No marcar la casilla por defecto. No dar de alta en la audiencia a quien no tenga `marketing_opt_in = yes`. No mandar el destino por la query del `emailRedirectTo` (depende de la lista de redirecciones de Supabase, H-50). No quitar el adelanto del prompt sin pensar en SEO: es el texto indexable de cada ficha |
| **Doble opt-in en el roast** | Desde el 2026-10-07 (auditoría de Fable del PR #76): la casilla del roast deja la fila en `pending` y manda un correo de confirmación; solo al confirmar (`/api/newsletter/confirm`, botón POST) pasa a `active`, entra a la audiencia y recibe la bienvenida. El registro no lo necesita: el enlace mágico o Google ya prueban el buzón. El reporte del roast se pide con un token firmado del roast (`report_token`), nunca por nombre de marca, y no sobreescribe un correo ya guardado |
| **La lista** | Desde el 2026-10-07 quien marca la casilla (registro o roast) entra a `newsletter_subscribers` (status `active`, `source` signup/roast), la misma tabla del digest semanal y con token de baja; también a la audiencia de Resend si existe. `src/lib/marketing-list.ts` |
| **Reactivación** | Volver a marcar la casilla reactiva a quien estaba `unsubscribed`: es un nuevo sí expreso. Revisado por Fable el 2026-10-07 |
| **Fuente de verdad del consentimiento** | `attribution_events.metadata.marketing_opt_in` (escrito con service role, con fecha y versión). `user_metadata` lo puede editar el propio usuario y en magic link no lleva fecha: sirve de espejo, no de prueba. El roast tiene su propia casilla; dejar el correo para ver el reporte no es aceptar promociones |
| **H-61 (2026-10-09)** | Hasta la migración 0013 la fila de signup **nunca se escribió**: el callback ponía el usuario en `target_id`, que tiene FK a `outreach_targets`, y el insert fallaba en silencio (0 filas en producción). Desde 0013 el usuario va en `user_id` (FK a `auth.users`). Para quien se registró antes, la única prueba fechada escrita por servidor es `newsletter_subscribers.subscribed_at`. **Qué NO hacer:** no volver a usar `target_id` para usuarios; es de outreach |
| **Dónde** | `src/app/[locale]/(marketing)/prompts/[id]/page.tsx`, `src/app/[locale]/(marketing)/login/`, `src/app/api/roast/email/route.ts`, `src/app/roast/page.tsx`, `src/app/auth/callback/route.ts`, `src/lib/attribution.ts`, aviso de privacidad |

### Lista de espera del Pack ARTO: aviso de apertura aparte de las promociones

| | |
|---|---|
| **Quién** | Campaña de lanzamiento ARTO x TIVC del 2026-10-16: la etapa 1 es juntar correos. Implementó Code; auditoría de Fable en el PR `fix/waitlist-pack-consentimiento`; **pendiente de la firma de Victor** |
| **Qué se decidió** | El formulario de `/skills` (Pack ARTO) y `/agents` guarda siempre la fila en `waitlist`: es el aviso de apertura que la persona pidió. La casilla de promociones va **sin marcar**, con enlace al aviso de privacidad, en ES/EN. Si la marca, `/api/waitlist` llama a `addToMarketingList` con `requireConfirm: true` (fuente `pack_waitlist` o `agents_waitlist`) y manda `sendListConfirmation`, igual que el roast. La fila de `waitlist` guarda idioma, `marketing_opt_in`, `consent_version` (`WAITLIST_CONSENT_VERSION`), `consent_at` (hora del servidor) y el primer toque de `asai_utm`. Un fallo de base responde 500 |
| **Por qué** | La campaña necesita que cada correo llegue a la lista con consentimiento y que se sepa de qué canal vino. Antes la ruta guardaba solo email y fuente, sin consentimiento ni UTM, con mensajes en inglés, y respondía ok aunque fallara la base. Condicionar el aviso de apertura a aceptar promociones no sería un consentimiento libre (RGPD), por eso son dos cosas |
| **Qué NO hacer** | No marcar la casilla por defecto ni hacerla obligatoria para anotarse. No mandar promociones a la tabla `waitlist`: la lista es `newsletter_subscribers` con `status = active`. Un «no» posterior no borra un «sí» anterior en `waitlist` (la baja va por el enlace del correo) y se guarda la fecha del primer «sí». El primer toque de una fila no se pisa. `source` es la primera lista; `sources` acumula todas. Si cambia el texto de la casilla, subir `WAITLIST_CONSENT_VERSION`. No decir en la respuesta si el correo ya estaba en la lista (sería un oráculo sobre terceros). No volver a abrir CORS en el POST: solo lo usan `/skills` y `/agents` |
| **Quien ya estaba en la lista** | Las filas anteriores al 2026-10-16 nunca aceptaron promociones. La invitación única a confirmar es una propuesta aparte (`docs/propuestas/261016-waitlist-invitacion-confirmar.md`) y no se ejecuta sin el go de Victor |
| **Dónde** | `src/components/NewsletterForm.tsx`, `src/app/api/waitlist/route.ts`, `src/lib/waitlist.ts`, `src/lib/marketing-list.ts`, `src/app/admin/canales/page.tsx`, migración `0018_waitlist_consentimiento_utm.sql`, aviso de privacidad |

### Resumen semanal: diseño de marca, martes y nunca repetir un prompt

| | |
|---|---|
| **Quién** | Victor, 2026-10-16: «rehaz el resumen semanal con el diseño de marca, en español, sin los datos internos» y, al ver la muestra, «haz el cambio [a martes]» y «que los prompts destacados, por lo pronto, vayan cambiando de manera random... pero que nunca repitamos prompts, o podrían ser también los prompts nuevos de la semana. Eso lo puedes definir». La regla la definió Code; auditoría de Fable en el PR #99 |
| **Qué se decidió** | El digest sale los **martes a las 14:00 UTC** con la plantilla de marca (`digest.ts`), en el idioma guardado del suscriptor. Lleva **cinco prompts**: primero los publicados en los últimos 7 días que nunca se mandaron, del más nuevo al más viejo; lo que falte, al azar entre los publicados nunca enviados, sin repetir vertical mientras se pueda. Gratis y Pro mezclados, con su etiqueta. Cada envío queda en `digest_sends` (una fila por día, migración 0019) antes de mandar |
| **Por qué** | Las búsquedas de los usuarios y la brecha del catálogo son datos internos. No repetir mantiene el correo útil semana a semana. El copy ya no dice que los eligieron estrategas ni que están probados, porque no es una selección editorial |
| **Qué NO hacer** | No volver a leer `search_queries` en el digest. No mandar un prompt que ya esté en `digest_sends`. No borrar filas de `digest_sends`: es el registro que impide repetir. «Publicado en los últimos 7 días» usa `created_at` porque `prompts` no tiene fecha de publicación |
| **Pendiente** | Gancho apagado para «los más usados de la semana» (`mostUsed` en `digest-selection.ts`). Lo activa una decisión de Victor |
| **Dónde** | `src/lib/email-templates/digest.ts`, `src/lib/digest-selection.ts`, `src/app/api/cron/digest/route.ts`, `vercel.json`, migración `0019_digest_sends.sql` |

### D10 · Aviso de cookies: solo esenciales por defecto

| | |
|---|---|
| **Quién** | Victor, 2026-10-09 (respuesta «sí» al punto 12, H-48). Implementó Code; auditoría de Fable en el PR |
| **Qué se decidió** | Aviso de cookies en ES/EN con dos opciones del mismo peso: «Solo esenciales» y «Aceptar analítica». Sin respuesta, solo esenciales. La elección vive en la cookie `asai_consent` (`all` o `essential` + versión del texto, 6 meses). Con `all`: PostHog en el navegador, PostHog del servidor en `/auth/callback`, Google Analytics 4 (desde el 2026-10-20, D17) y la cookie `asai_utm`. Sin `all`: nada de eso. El enlace «Cookies» del footer y el del aviso de privacidad reabren el aviso; retirar el consentimiento apaga PostHog y GA4 y borra sus cookies y claves `ph_*`, `_ga`, `_ga_*` y `asai_utm` |
| **Por qué** | El RGPD y la directiva ePrivacy piden consentimiento previo para cookies que no son necesarias; la LFPDPPP pide informar y dejar oponerse. Antes PostHog y `asai_utm` se activaban en la primera visita sin preguntar |
| **Esenciales sin preguntar** | Sesión de Supabase, `asai_vid` (contador free de D7 y anti-abuso), `NEXT_LOCALE`, `asai_next`, `asai_signup` y la propia `asai_consent`. Vercel Web Analytics y Speed Insights no usan cookies y se quedan |
| **Qué NO hacer** | No inicializar PostHog ni escribir `asai_utm` sin `asai_consent = all`. No marcar «Aceptar» por defecto ni hacerlo más visible que «Solo esenciales». No encender grabación de sesiones ni autocapture solo porque ya hay aviso: siguen apagados por D9 hasta decisión de Victor. Si cambia el texto del aviso o se agrega una cookie no esencial, subir `CONSENT_VERSION` y actualizar la tabla del aviso de privacidad en el mismo PR |
| **Responsable y retención (2026-10-09)** | Victor: «ARTO US cobra, no México»; la razón social es **ARTO Inc.** (respuesta 13). El aviso y los Términos nombran a ARTO Inc. como responsable y operador, y dicen que los datos se tratan en EE.UU.; se siguen ofreciendo los derechos ARCO. Victor aprobó borrar las búsquedas a los 12 meses: `src/lib/retention.ts` desde el cron diario `/api/cron/purge`. Desde el 2026-10-09 los Términos (ES/EN) dicen lo mismo. Victor, 2026-10-10: ARTO Inc. está constituida en **Delaware**; domicilio comercial (el de las facturas) 101 Avenue of the Americas, Fl 8, New York, NY 10013; domicilio registrado el de su agente (National Registered Agents, Inc., 1209 Orange Street, Wilmington, DE 19801), que no se publica en el sitio. Ley aplicable: Delaware. **Qué NO hacer:** no volver a poner ley mexicana ni tribunales de Monterrey; no publicar el domicilio del agente registrado como domicilio de contacto |
| **Sin bloque de la Unión Europea (2026-12-29)** | Victor decidió no nombrar representante en la UE y dejar los textos legales bajo la ley de Estados Unidos, con ARTO Inc. como responsable (Harvey, LEG-488, bitácora 0.3 y 0.7). Pidió el cambio Alicia. El aviso ya no ofrece derechos ni plazo aparte para la UE y dice que se rige por las leyes federales de Estados Unidos y las de Delaware. Los derechos de acceso, corrección, cancelación y oposición siguen para todos, con respuesta en 20 días hábiles. **Qué NO hacer:** no volver a poner menciones a la UE, a España ni a euros en el aviso; no pasarlo a la ley mexicana. Si hay una campaña dirigida a la UE, Harvey lo revisa antes |
| **Dónde** | `src/lib/consent.ts`, `src/lib/retention.ts`, `src/components/CookieBanner.tsx`, `src/lib/analytics.ts`, `src/lib/ga.ts`, `src/proxy.ts`, `src/app/auth/callback/route.ts`, `src/app/[locale]/(marketing)/privacy/page.tsx` |

### D11 · Claims de clientes: solo marcas con trabajo verificado

| | |
|---|---|
| **Quién** | Victor, 2026-10-09 (punto 11: portafolio en Notion y credenciales en Drive). Revisó Code contra «ARTO Portafolio 2026» en Notion y las credenciales `260416 ARTO Group - Credenciales` |
| **Qué se decidió** | El sitio, el SEO y los prompts internos (`/admin/content`, `/admin/outreach`) nombran solo marcas con proyecto propio verificado: **Grupo Modelo, Herdez, Sigma, Kavak, Cemex, Guzman y Gomez**. Se quitan «Fortune 500» y «Google, Nike y Uber». Se mantiene «15+ años», que cuadra con «desde 2009» |
| **Por qué** | Uber no aparece en ningún registro. Google (2019) y Nike (2018-2020) fueron proyectos de arte y medios contratados por agencias intermediarias (Public International y Creatividad de Neta), no trabajo de metodología de marca. «Fortune 500» en plural no tiene base |
| **Qué NO hacer** | No volver a poner Google, Nike, Uber ni «Fortune 500» como clientes de la metodología. Si se quiere mencionar Google o Nike, solo como «proyectos de arte y contenido». Kimberly-Clark, H&M, Jumex, BIC y Pokémon fueron prospectos, **no clientes**. Antes de agregar una marca nueva, que exista en el portafolio de Notion |
| **Dónde** | `src/i18n/dictionaries.ts`, `src/lib/seo.ts`, `src/app/layout.tsx`, `src/app/api/admin/content/generate/route.ts`, `src/app/api/admin/outreach/drafts/route.ts` |

### D12 · El marketing vive en Resend; en casa solo el webhook

| | |
|---|---|
| **Quién** | Victor, 2026-10-09 (punto 8, «yes» a la recomendación) |
| **Qué se decidió** | Campañas como Broadcasts de Resend y secuencias como Automations de Resend, disparadas por eventos de la app. En el repo solo se construye `/api/resend/webhook`, que lleva rebotes permanentes, supresiones, quejas y bajas de Resend a `newsletter_subscribers`. Se vuelve a evaluar al llegar a ~5,000 contactos (siguiente paso natural: Loops) |
| **Por qué** | Construir campañas, secuencias y métricas en `/admin` costaba 9 a 13 días más 1 a 2 al mes de mantenimiento, para una lista que hoy casi no tiene contactos. Resend es gratis hasta 1,000 contactos y ya está integrado. Sin el webhook, Supabase y Resend se desincronizan y el digest podría escribirle a quien se dio de baja en Resend |
| **Qué NO hacer** | No construir un motor de campañas en `/admin` sin decisión nueva de Victor. El webhook **nunca reactiva** a nadie: solo baja de `active`/`pending`. Un rebote temporal no saca a nadie |
| **Dónde** | `src/lib/resend-webhook.ts`, `src/app/api/resend/webhook/route.ts`, `RESEND_WEBHOOK_SECRET` en Vercel |

### D13 · Dos remitentes de correo, a propósito

| | |
|---|---|
| **Quién** | Configuración de octubre de 2026; documentado tras la auditoría de Fable de la prueba de registro (2026-10-10) |
| **Qué se decidió** | Los correos de autenticación (confirmar registro, enlace mágico) los manda **Supabase** con su SMTP personalizado, desde `noreply@artostudio.ai`. Las plantillas viven en el panel de Supabase (copias en Drive, `supabase-plantillas/`). Todo lo demás (bienvenida, reporte del roast, doble opt-in, digest) lo manda la app por Resend desde `EMAIL_FROM` = `ARTO Studio AI <hola@creative.artostudio.ai>` |
| **Por qué** | El SMTP de Supabase se configura fuera del repo y no comparte variable con la app. Separar `noreply@` (transaccional de acceso, sin respuesta) de `hola@` (correo de marca al que se puede contestar) es intencional |
| **Qué NO hacer** | No "unificar" el remitente de Supabase con `EMAIL_FROM` por accidente al rotar SMTP o llaves. Si se cambia, se cambia en el panel de Supabase y en esta entrada a la vez |
| **Dónde** | Supabase → Authentication → SMTP Settings y Email Templates; `EMAIL_FROM` en Vercel; `src/lib/email.ts` |

### D14 · Acceso al panel: solo ADMIN_EMAILS

| | |
|---|---|
| **Quién** | Victor, 2026-10-12 (pregunta 55: «quítala») |
| **Qué se decidió** | Quien entra a `/admin` sale únicamente de la variable `ADMIN_EMAILS` en Vercel. Se retiraron la pantalla `/admin/admins`, su API y la consulta a la tabla `admin_users` en `src/lib/auth.ts` |
| **Por qué** | La tabla `admin_users` (migración 0001) nunca se creó en producción, así que la pantalla no funcionaba. Con dos administradores, una segunda vía de acceso solo agrega superficie de riesgo |
| **Qué NO hacer** | No volver a dar acceso por base de datos sin decisión nueva de Victor. No aplicar `supabase/migrations/0001_admin_users.sql`: queda solo como histórica. `profiles.is_admin` y `email_tier_grants.is_admin` no dan acceso al panel; solo alimentan políticas RLS de lectura |
| **Cómo dar o quitar acceso** | `vercel env rm ADMIN_EMAILS production` y luego `vercel env add ADMIN_EMAILS production` con la lista nueva separada por comas, y redesplegar producción |

### D15 · El panel solo administra el sitio

| | |
|---|---|
| **Quién** | Victor, 2026-10-12 (preguntas 47 y 56) |
| **Qué se decidió** | Se retiraron de `/admin` las 7 páginas Engine, Outreach, Content Factory y la pestaña «Roast traces», con sus APIs (`/api/admin/engine/*`, `/api/admin/outreach/*`, `/api/admin/content/*`, `/api/traces`) y las librerías que solo usaban ellas (`engine-store.ts`, `content-image.ts`). El generador de prompts de Content Factory vive ahora en el Catálogo |
| **Por qué** | Las páginas Engine solo mostraban lo que escribe el motor externo del Mac Mini (`com.arto.engine.intelligence`, lunes 11:00, escribe `engine_runs` y `engine_signals` directo en Supabase); ninguna decisión del sitio dependía de ellas. Si el motor sigue o se apaga es decisión aparte de Victor. Las páginas de scraping, social y gaps leían tablas que ya nadie escribe. Outreach redactaba correos en frío a prospectos sin consentimiento, lo que choca con la política del 2026-10-06. El marketing, las redes y el outreach se trabajan en una plataforma aparte, con su propia estrategia |
| **Qué NO hacer** | No volver a meter herramientas de marketing en `/admin` sin decisión nueva. No borrar las tablas (`engine_*`, `outreach_*`, `content_items`, `agent_social_log`, `content_gaps`): `content_items` alimenta artículos de `/learn` y `engine_config` guarda el correo de bienvenida |

### D16 · Las tablas nuevas nacen cerradas

| | |
|---|---|
| **Quién** | Victor, 2026-10-12 (pregunta 59) |
| **Qué se decidió** | Migración 0016: los privilegios por defecto del rol `postgres` en `public` ya no dan nada a `anon` ni a `authenticated` en tablas, secuencias y funciones nuevas. Para funciones, además, se quita el EXECUTE a PUBLIC de forma global (todos los esquemas) para el rol `postgres`, porque una entrada por esquema no lo quita. `service_role` conserva todo |
| **Por qué** | Cada tabla nueva nacía abierta a la API pública y había que cerrarla a mano; así nacieron H-63 y H-64 |
| **Alcance** | Solo el rol `postgres`. El esquema `storage` (que maneja Supabase) y los defaults de los roles `supabase_*` quedan fuera a propósito |
| **Qué NO hacer** | No crear una tabla que el navegador deba leer sin su `GRANT` explícito y su política RLS en la misma migración. No revertir 0016 para «arreglar» un 401: el 401 es la protección funcionando |

### D17 · Google Analytics 4, solo analítica y con el mismo consentimiento

| | |
|---|---|
| **Quién** | Victor, 2026-10-20 («quiero que integremos Google Analytics al sitio»). Implementó Code; auditoría de Fable en el PR #100 |
| **Qué se decidió** | GA4 con `gtag.js` detrás del aviso de cookies de D10: solo con `asai_consent = all`, sin DNT y con `NEXT_PUBLIC_GA_MEASUREMENT_ID`. Consent Mode v2 con todo lo de anuncios en `denied`; Google Signals y personalización de anuncios apagados; cookie `_ga` solo en el host. Las vistas de página van a mano (`send_page_view: false`) con la URL sin query salvo los `utm_*`, y en `/roast` con título fijo. Los eventos tipados de `analytics.ts` llegan a GA con el mismo nombre que en PostHog. El aviso subió a la versión `v2-2026-10-20` porque ahora nombra a Google |
| **Por qué** | Victor quiere GA para tráfico y adquisición, que es donde se miden las campañas. El consentimiento de la v1 solo cubría PostHog. La vista compartida del roast lleva la marca y el titular en la query y en el título; eso no debe llegar a Google |
| **Qué NO hacer** | No cargar `gtag.js` sin consentimiento ni desde `next/script` en el layout. No encender Google Signals, remarketing ni vínculos con Google Ads sin decisión de Victor y un aviso nuevo. En el flujo web de GA4, dejar apagado «Cambios de página basados en eventos del historial» de la medición mejorada: si se enciende, salen vistas duplicadas con la URL completa. No mandar a GA email, nombre, empresa ni texto libre |
| **Dónde** | `src/lib/ga.ts`, `src/components/analytics/GaPageViews.tsx`, `src/lib/analytics.ts`, `src/lib/consent.ts`, `src/components/CookieBanner.tsx`, aviso de privacidad, `docs/METRICS.md` |

### D18 · Todo correo sale con la plantilla de marca y el banner del canal

| | |
|---|---|
| **Quién** | Victor, 2026-10-16 («tiene que ser una regla para cada correo») y 2026-10-20 («que tenga más diseño, con los ajustes del branding… incluye este [el banner] porque tiene nuestro tagline»). Implementó Code; auditoría de Fable en el PR #99 |
| **Qué se decidió** | Todo correo de ASAI pasa por `layout()` (`src/lib/email-templates/layout.ts`). La tarjeta abre con el banner del canal (logotipo «arto Studio AI», «Prompts, skills y agentes · para el mundo creativo» y cuatro personajes), en `public/email/header-es.png` y `header-en.png`, y el pie repite el tagline. Los cuerpos usan los bloques comunes: `hero()` (etiqueta, titular con la palabra clave en Cormorant naranja e intro), `checks()` (casilla naranja), `tiles()` (dos tarjetas con personaje), `button()` (redondo) y `signoff()`. Las plantillas de acceso de Supabase se generan con `supabase-auth.ts` y se suben con `scripts/supabase-auth-templates.ts` |
| **Por qué** | El banner le recuerda a quien lo lee qué es el producto. Con los bloques comunes, un correo nuevo sale de marca sin rediseñar cada vez |
| **Qué NO hacer** | No mandar HTML suelto, texto sin plantilla ni correos armados en el editor de Resend. No editar las plantillas de acceso a mano en el panel de Supabase: se cambian en el repo y se suben con el script. Si cambia la marca, se regenera el banner y se cambia aquí |
| **Dónde** | `src/lib/email-templates/`, `src/lib/email.ts`, `public/email/`, `scripts/supabase-auth-templates.ts` |

### D19 · Pixel de Meta propio de ASAI, con la publicidad como opción aparte

| | |
|---|---|
| **Quién** | Victor, 2026-10-22 («Todo sí, y si tenemos que cambiar el aviso de privacidad, cámbialo de una vez para que todo haga sentido»). Creó el pixel en Meta con Code; implementó Code |
| **Qué se decidió** | ASAI tiene su propio conjunto de datos de Meta, «ARTO Studio AI» (`1786082372609082`), en el portafolio artostudio y conectado a la cuenta publicitaria compartida «ARTO Studio» (`1117694250907304`). No se usa el pixel de Nómina. El aviso de cookies pasa a tres opciones del mismo peso: «Solo esenciales», «Solo analítica» (PostHog y GA4) y «Aceptar todo» (suma el pixel de Meta). `asai_consent` admite `essential`, `analytics` y `all`; versión `v3-2026-10-22`, así que el aviso vuelve a salir para todos. Eventos: `PageView`, `RoastCompleted` y `Lead`. El aviso de privacidad (ES/EN) suma a Meta como proveedor, las cookies `_fbp` y `_fbc`, y la finalidad de medir anuncios |
| **Por qué** | Las campañas de ASAI en Meta necesitan medir qué anuncio trae roasts y correos. El aviso anterior prometía «no usamos cookies de publicidad», así que había que pedir permiso aparte y decirlo en el aviso de privacidad |
| **Qué NO hacer** | No cargar el pixel con «Solo analítica» ni sin respuesta. No encender `autoConfig` ni la coincidencia avanzada automática. No mandar a Meta correo, nombre de la marca ni texto libre; en URLs con parámetros que no son `utm_*` no sale nada. No usar el pixel de Nómina en campañas de ASAI. Las campañas de ASAI en la cuenta compartida empiezan con «ASAI ·» |
| **Fase 2 (2026-10-22)** | Victor: «1. ambos, 2. sí, 3. sí». La API de conversiones (`src/lib/meta-capi.ts`) manda desde el servidor `RoastCompleted`, `Lead` y `CompleteRegistration`. Los dos primeros también salen del pixel con el mismo `event_id` (lo genera el navegador) y Meta cuenta uno. Por el servidor sí va el correo con SHA-256, el id de Supabase con SHA-256, IP, navegador, `_fbp` y `_fbc`; esto **reemplaza** el «no mandar correo» de arriba solo para la API de conversiones, y el aviso de privacidad lo dice. Misma puerta: solo con `asai_consent = all` vigente y sin `DNT`/`Sec-GPC`. Token en Vercel (`META_CAPI_ACCESS_TOKEN`), nunca en el repo |
| **Qué NO hacer (fase 2)** | No mandar el correo en claro ni el nombre de la marca. No mandar eventos del servidor sin la cookie de publicidad (la API pública del roast, sin cookie, no cuenta). No esperar a Meta antes de responder el roast ni el login (`after()`). No mandar `RoastCompleted` ni `Lead` por el servidor sin el `event_id` del navegador (se contarían dos veces). La industria solo va si es de la lista del roast. No poner `META_CAPI_TEST_EVENT_CODE` en producción. Graph API en v26.0: revisar la versión en cada auditoría |
| **Dónde** | `src/lib/meta-pixel.ts`, `src/lib/meta-capi.ts`, `src/lib/consent.ts`, `src/lib/analytics.ts`, `src/components/CookieBanner.tsx`, `src/components/analytics/GaPageViews.tsx`, aviso de privacidad, `docs/METRICS.md` |

### D20 · Paleta índigo: sección de videos y colores nuevos en el sitio

> **Reemplazada por D21 (marca v2.0, 2026-11-11).** Los tokens índigo y verde agua ya no existen en el sitio.

| | |
|---|---|
| **Quién** | Victor, 2026-11-10, en el hilo «261110 ASAI Ficha de voz para videos de Victor». Eligió la paleta «Índigo profundo» y el corredor como símbolo de videos; luego: «Va a haber una sección nueva que va a ser para videos… En la paleta de colores general, vamos a agregar estos nuevos colores para que también se puedan utilizar en el sitio. Solamente que en el sitio el fondo sí va en blanco» |
| **Qué se decidió** | **Videos:** fondo índigo `#121936` (no negro), texto `#fafafa`, secundario `#b3b7c7`, acento naranja `#ff4d00` (5.2:1), tarjetas `#222b4f`, etiquetas y avisos verde agua `#42d7b9`; llamado en píldora naranja con texto índigo; símbolo: personaje corredor en blanco, desde 24 px. Regla de color: complementaria dividida del naranja (18°, 168° y 228°). **Sitio:** se suman los tokens `--indigo`, `--indigo-2`, `--indigo-ink-2`, `--aqua`, `--aqua-ink` y `--aqua-soft`; el fondo de página sigue blanco |
| **Por qué** | A Victor no le gusta el fondo negro en los videos y sí el naranja. El índigo es oscuro con color y deja el naranja en 5.2:1, así que también sirve en letra chica. Se probó y descartó: naranja más brillante `#ff6a00` (en claro baja a 2.75) y paletas sin naranja |
| **Qué NO hacer** | No usar fondo negro en videos. No cambiar el naranja `#ff4d00`. No poner `--aqua` como texto sobre blanco (1.8:1): usar `--aqua-ink`. No usar `--indigo` como fondo de página del sitio ni agregar dark mode por esto. No usar el corredor por debajo de 24 px (para favicon sigue el logo) |
| **Dónde** | `src/app/globals.css`, `src/lib/contraste-tokens.test.ts`; guía de video en Drive «261110 ASAI guia de estilo de edicion de video v1.1»; página de pruebas https://claude.ai/artifact/Y2T68L8dwphEXScWkoH5x7 |

### D21 · Marca ASAI v2.0: todo el sitio sobre lima

| | |
|---|---|
| **Quién** | Victor, 2026-11-10 y 11, en los hilos del manual de marca y de mockups del sitio v2.0 (decisiones por ficha). Implementó Code en tres PRs (`feat/marca-v2-fase-1`, `-2`, `-3`) |
| **Qué se decidió** | Fondo de página lima `#daf700`, tarjetas blancas, letra negra, texto secundario oliva `#3d4500` y `#5a6600`. Azul ultramar `#1e00ff` para el botón principal, recuadros (letra blanca encima) y letra de color sobre lima o blanco. Rosa fósforo `#ff3fa4` solo como marcatexto detrás de la palabra clave, con letra negra. Negro para paneles y pie, con acentos en lima. Titular del inicio: «Lo que usamos en ARTO, listo para copiar.» / «What we use at ARTO, ready to copy.». El mismo titular va en el título del sitio, la descripción para buscadores y la imagen para redes del inicio (Victor, ficha del 12 nov 2026). El hero deja lugar para un video en loop (`src/lib/hero-video.ts`); mientras no haya, muestra el corredor con el prompt del día. Los tokens salen de `tokens.json` del design system, no de `tokens.css` |
| **Reglas de contraste** | Sobre lima nunca letra blanca ni rosa. Sobre azul nunca lima ni negra. Sobre negro nunca azul ni negra. Todo texto ≥ 4.5:1 (3:1 desde 24 px). Las vigila `scripts/contraste.mjs` (obligatorio antes de cada PR de marca) y `src/lib/contraste-tokens.test.ts` |
| **Puente zinc** | Dentro de `.asai-site` la escala `zinc` de Tailwind se redefine (oliva y negro sobre lima; grises claros dentro de paneles negros, `.asai-dark`; blanco dentro de `.asai-blue`). Es intencional: así cualquier página nueva que use zinc ya pasa contraste. Desde el 13 nov 2026 (pedido de Victor: «también el backend, las columnas del backend») /admin, /studio y /welcome también llevan `.asai-site` sobre lima, con el logo ASAI |
| **Qué NO hacer** | No poner letra blanca sobre lima, aunque sea un botón. No usar el rosa como letra. No volver a `#ff4d00`, `#121936` ni `#42d7b9`. No quitar `.asai-site` del layout de (marketing) ni el puente zinc sin revisar contraste en todas las páginas. Score del Brand Roast: 7 o más en azul, 5 a 6.9 en negro, abajo de 5 en rojo `--bad` (sin verde ni ámbar; el ámbar se leía como el naranja viejo). Victor lo confirmó por ficha el 12 nov 2026. No regresar al semáforo |
| **Correos (13 nov 2026)** | Fondo lima, tarjeta blanca, letra negra, etiquetas y enlaces en azul, palabra clave del titular sobre marcatexto rosa, botón «accent» lima con letra negra, paneles negros con etiqueta lima. Puntaje del Roast con la misma escala del sitio. Banner nuevo `public/email/header-v2-es.png` y `-en.png` (nombre nuevo para que Gmail no sirva el viejo de su caché); los `header-es/en.png` viejos se quedan porque los correos ya enviados los usan. Las plantillas de acceso de Supabase se regeneran con el mismo `layout()`, pero se suben aparte con `scripts/supabase-auth-templates.ts` y solo con go de Victor (es auth) |
| **Dónde** | `src/app/globals.css`, `src/app/[locale]/(marketing)/layout.tsx`, `src/app/admin/layout.tsx`, `src/components/ui/`, `src/components/HeroVisual.tsx`, `src/lib/og-kit.tsx`, `src/lib/email-templates/layout.ts`, `scripts/contraste.mjs`, `public/brand/asai/`, `public/email/` |

### ARTO Edit Bundle #1: gratis con cuenta hasta el 30 nov, después solo Pro

| | |
|---|---|
| **Quién** | Victor, 2026-10-27: los 9 skills de edición de video vertical son parte de Pro (el Pro de 9 USD que ya existe en Stripe) y «hay que recordar si ya los quitamos». Implementó Code; auditoría de Fable en el PR `feat/edit-bundle-1` |
| **Qué se decidió** | Del 27 oct al 2 nov de 2026 cualquier cuenta gratis descarga los 9 skills y el bundle. Desde el **3 nov a las 00:00 de Ciudad de México (06:00 UTC)** solo Pro y Enterprise (`profiles.tier`). Sin sesión se ve todo y el botón manda a crear cuenta o entrar, de regreso a la misma página. El corte es **una sola constante**, `EDIT_BUNDLE_FREE_UNTIL` en `src/lib/edit-bundle/access.ts`, con pruebas de los dos lados de la fecha: no depende de que nadie lo quite a mano |
| **Cambio 2026-10-28** | Victor movió el corte al **8 nov 00:00 CDMX (06:00 UTC)**: gratis hasta el 7 nov inclusive. Motivo: el video V03 sale el 28 oct y dice «los próximos 10 días». Texto de la landing con fecha fija; si se amplía otra vez, se cambia la constante y los textos (Terminator le recuerda a Victor decidirlo antes del 7 nov) |
| **Cambio 2026-11-06** | Victor: «pronto se va a vencer el periodo gratis de los bandos, pero, como no hemos ejecutado la campaña como debe de ser, yo lo que haría es extenderla». Claude Duet eligió la fecha con su delegación: **gratis hasta el 30 nov inclusive; desde el 1 dic 00:00 CDMX (2026-12-01T06:00:00Z) solo Pro**. Salió en el PR #126 el 9 nov; entre el 8 nov 06:00 UTC y ese merge las cuentas gratis vieron «upgrade». Desde este PR las pruebas del catálogo y de la ruta de descarga leen la constante, así que la próxima ampliación solo toca `access.ts`, su prueba y los textos |
| **Cambio 2026-12-24** | Pedido de Alicia (CEO de ASAI Creative). La regla de acceso y la fecha no cambian; cambia el botón sin sesión. Desde que terminó la promo, lo que es de Pro dice «Hazte Pro» y lleva a `/pricing`, con enlace para entrar si ya pagas. «Crea tu cuenta gratis y descarga» queda solo para lo que sí se baja con cuenta gratis (ARTO Anima) |
| **Archivos** | Los `.skill` y el `.zip` viven en `private/skills/` (fuera de `public/`), entran a la función con `outputFileTracingIncludes` y solo salen por `GET /api/skill-downloads/[slug]`, que revisa sesión, plan y fecha en el servidor. Las demos sí son públicas (`public/skills/demos/`). Textos, demos y paquetes llegan de Drive con `scripts/sync-edit-bundle.sh`, que desde el 2026-11-05 pasa cada skill por `scripts/add-skill.mjs`; los textos viven en `src/lib/catalogo/skills.json` y `src/lib/catalogo/assets.json` dice qué existe |
| **Registro** | Cada descarga deja una línea JSON `skill_download` (user_id, slug, tier, promo, hora) en los logs de Vercel y, con consentimiento de analítica (D10), `skill_downloaded` en PostHog. No hay tabla: `attribution_events` tiene un CHECK de tipos cerrados y agregar uno sería DDL |
| **Qué NO hacer** | No mover los paquetes a `public/` ni servirlos con un enlace fijo. No cambiar la fecha sin decisión de Victor. No crear productos ni precios en Stripe para el bundle. Lo que alguien ya descargó es suyo: el corte solo cierra la descarga y las versiones nuevas. Si un paquete pasa de 4.4 MB, el manifiesto falla: la respuesta de una función de Vercel no pasa de 4.5 MB y habría que moverlo a un bucket privado |
| **Dónde** | `src/lib/edit-bundle/`, `src/app/api/skill-downloads/[slug]/route.ts`, `src/components/edit-bundle/`, `src/app/[locale]/(marketing)/skills/`, `src/app/[locale]/(marketing)/edit-bundle-1/`, `scripts/sync-edit-bundle.sh`, `src/lib/catalogo/` (desde el 2026-11-05) |

### Catálogo de skills y mods: un comando, tres estados y «pro» por defecto

| | |
|---|---|
| **Quién** | Victor, 2026-11-05: «cómo se suben los skills, cómo se sube todo por detrás». Implementó Code. La regla «pro» para categorías nuevas la propuso Code y **Victor la confirmó el 2026-11-05** por ficha («Solo Pro»), al dar el cierre de los dos skills de Estrategia y negocio |
| **Qué se decidió** | Skills y mods se suben con un comando (`scripts/add-skill.mjs`, `scripts/add-mod.mjs`) que valida y escribe un manifiesto JSON (`src/lib/catalogo/skills.json`, `mods.json`); el sitio solo lee el manifiesto. Tres estados: `hidden` (lo nuevo entra así, 404 en todo lo público), `coming_soon` (se ve, no se descarga) y `published`. La regla de descarga es de la categoría: `edit-bundle-1` (la del bundle, sin cambios) o `pro` (solo Pro y Enterprise), que es la que recibe una categoría nueva |
| **Por qué** | Subir un skill pedía editar código (lista de slugs, imports, componentes). Con el manifiesto se sube sin tocar código y sin publicar por accidente. «pro» por defecto porque abrir una descarga gratis es decisión de Victor, no de un script |
| **Qué NO hacer** | No editar `skills.json` ni `mods.json` a mano: pasar por los scripts, que validan. No publicar un skill sin la revisión de Fable (`docs/ADDING_A_SKILL.md`, sección 4). No agregar una regla de acceso nueva ni abrir una categoría gratis sin decisión de Victor escrita aquí. `arto-arranque-negocio-local` y `arto-cotizacion-creativa` se publicaron el 2026-11-05 con el cierre de Victor («Publicar los dos») en la categoría `estrategia-y-negocio`, regla `pro` |
| **Dónde** | `src/lib/catalogo/`, `src/lib/mods.ts`, `scripts/add-skill.mjs`, `scripts/add-mod.mjs`, `scripts/lib/catalogo.mjs`, `scripts/catalogo-assets.mjs`, `src/app/admin/skills/`, `docs/ADDING_A_SKILL.md` |

### Sitemap completo y datos estructurados (JSON-LD)

| | |
|---|---|
| **Quién** | Alicia (CEO de ASAI Creative), pedido del 2026-12-24 en la Bitácora |
| **Qué se decidió** | El sitemap lista todos los prompts publicados: se piden por bloques de 1,000, que es el corte de PostgREST. Un solo archivo alcanza (tope de Google: 50,000 URL). Si la base falla al refrescar, se queda el último sitemap completo. JSON-LD: home (`Organization`, `WebSite`, `SoftwareApplication`), `/pricing` (`Product`, `FAQPage`), `/skills` (`SoftwareApplication`, `ItemList`), `/edit-bundle-1` (`SoftwareApplication`, `FAQPage`) y `/roast` (`SoftwareApplication`) |
| **Qué NO hacer** | No agregar `aggregateRating` ni `review` sin reseñas reales y públicas. No poner oferta a un plan que no se puede contratar (Studio, Agentes). No repetir el FAQ de la home en su JSON-LD: ya va en `/pricing`. Si cambia un precio, cambia también en `offerLd` |
| **Dónde** | `src/app/sitemap.ts`, `src/lib/sitemap-prompts.ts`, `src/lib/json-ld.ts`, `src/components/JsonLd.tsx` |

### Freno al consumo del catálogo: sin prefetch y sin combinaciones de filtros para rastreadores

| | |
|---|---|
| **Quién** | Alicia (CEO de ASAI Creative), pedido del 2026-12-27 (https://app.notion.com/p/443f185925c481c3a923d2c91e25e90a), por las alertas de Vercel del 26 y 27 dic |
| **Qué se decidió** | Los enlaces de filtros, paginación y tarjetas del catálogo van con `prefetch={false}`. En `robots.txt` se cierran las URL de `/prompts` con dos o más filtros, y el proxy responde 403 a los rastreadores identificados que las pidan. Siguen abiertos el listado, un filtro solo, la paginación, las fichas y el sitemap completo |
| **Por qué** | Abrir `/prompts` una vez disparaba más de 80 peticiones al servidor antes de tocar nada, y cada una pasa por el proxy y por la página. Con los filtros nuevos del 24 dic, las combinaciones suman más de 40,000 URL |
| **Qué NO hacer** | No quitar `prefetch={false}` de esos enlaces. No poner `s-maxage` ni ISR a las fichas: su HTML cambia por persona y se le serviría a otra. El listado ya se separó el 28 dic (fila siguiente). No recortar el sitemap por consumo |
| **Dónde** | `src/lib/catalog-crawl.ts`, `src/app/robots.ts`, `src/proxy.ts`, `src/app/[locale]/(catalogo)/prompts/`, `src/components/PromptCard.tsx` |

### El listado de prompts sale de la caché, y lo personal se pinta en el navegador

| | |
|---|---|
| **Quién** | Alicia (CEO de ASAI Creative), pedido P0 del 2026-12-28 autorizado por Victor (https://app.notion.com/p/444f185925c481bcaa04c1c791b14b7a). El sitio seguía gastando por visitas automáticas al listado con navegadores falsos |
| **Qué se decidió** | `/es/prompts` y `/en/prompts` son la misma página para todos y salen de la caché compartida, sin leer cookies, sesión, plan ni contador. El navegador agrega lo personal: con cookie de sesión pide `/api/me`; sin ella no llama al servidor y toma «Te quedan N de 3» de `localStorage`. El tope de 3 al día y los prompts Pro los sigue decidiendo el servidor en la ficha. El contador se conecta al pooler en modo transacción (puerto 6543), desde el código y sin tocar `DATABASE_URL` |
| **Cómo** | Una página que lee `searchParams` no se guarda en caché. El proxy traduce la consulta a una ruta interna: listado, un solo filtro y paginación van a `/prompts/vista/...` (caché de una hora); búsqueda y filtros combinados van a `/prompts/buscar` (fila siguiente). La dirección pública no cambia. `<html>` pasó del layout raíz a `DocumentShell`, porque el raíz leía cabeceras y sesión |
| **Por qué** | Cada visita al listado abría conexiones para el contador. Desde el 25 dic hubo 688,159 errores `EMAXCONNSESSION`, y las funciones se quedaban esperando y cobrando memoria |
| **Consecuencia aceptada** | Un prompt nuevo, editado o retirado tarda hasta una hora en reflejarse en el listado (hasta dos en el peor caso, porque el índice también se guarda una hora). Su ficha cambia de inmediato. Quien tiene sesión ve primero la versión de visitante y un momento después la suya |
| **Qué NO hacer** | No leer `cookies()`, `headers()`, sesión ni `prompt-limit` en `(catalogo)`, `DocumentShell`, `src/app/layout.tsx`, `[locale]/layout.tsx` ni `src/app/not-found.tsx`; no volver a poner `not-found.tsx` en `[locale]/`. `tests/catalog-cache.test.ts` lo revisa. No mover el tope de 3 al día al navegador |
| **Dónde** | `src/app/[locale]/(catalogo)/`, `src/lib/catalog-views.ts`, `src/proxy.ts`, `src/app/api/me/route.ts`, `src/lib/daily-limit.ts`, `src/lib/db-url.ts`, `src/components/DocumentShell.tsx` |

### La búsqueda y los filtros combinados se resuelven en el navegador

| | |
|---|---|
| **Quién** | Alicia (CEO de ASAI Creative), pedido P0 del 2026-12-28 (https://app.notion.com/p/444f185925c48118803efb932119433e). Victor pidió hacerlo ese mismo día como urgente |
| **Qué se decidió** | `/prompts/buscar` es una sola página en caché por idioma y no lee la consulta. El navegador baja una vez el índice de `/api/catalogo/v1` (títulos, categoría, etiquetas y plan de los prompts publicados, nunca su texto) y arma la lista. El índice sale de la caché compartida, también para las vistas del listado. El listado y la búsqueda ya no ponen `asai_vid`: la pone la ficha o cualquier otra página. Las funciones del catálogo se cortan a los 15 segundos |
| **Por qué** | El 28 dic a las 18:43 de Madrid, 1,981 visitas automáticas en un minuto pidieron combinaciones distintas. Se abrieron 279 instancias, cada una leyó la tabla completa a la vez y esperó 91.8 segundos en promedio: 14.63 GB-horas en un minuto |
| **Consecuencia aceptada** | Buscar y combinar filtros necesita JavaScript. La primera búsqueda de cada visita baja el índice |
| **Qué NO hacer** | No leer `searchParams` en `buscar/page.tsx` ni volver a calcular ahí la lista. No guardar una página por combinación: son decenas de miles y cada una se cobra como escritura. No agregar `prompt_es` ni `prompt_en` al índice. No leer la tabla de prompts desde el catálogo sin pasar por `catalogRows()`. No quitar `catalog-full-load.ts`: sin él, después de ver un filtro, «Limpiar filtros» y la liga del menú al catálogo no hacen nada (pasó en producción el 28 dic con el PR 183) |
| **Dónde** | `src/app/[locale]/(catalogo)/prompts/SearchView.tsx` y `buscar/page.tsx`, `src/app/api/catalogo/[version]/route.ts`, `src/lib/catalog-search-server.ts`, `src/lib/catalog-page.ts`, `src/lib/catalog-index-client.ts`, `src/proxy.ts` |

### Promociones administrables desde /admin/promociones

| | |
|---|---|
| **Quién** | Victor, 2026-11-05: «Estas promos van a ser algo usual y vamos a empezar a poner cada vez más. Hay que diseñar un sistema para poderlas levantar y quitar rápidamente, desde el backend.» Decidió por ficha el mismo día los puntos de abajo. Implementó Code en el PR `feat/admin-promociones`; auditoría de Fable obligatoria (dinero) |
| **Qué se decidió** | Las promos de Pro viven en la tabla `promotions` (migración 0022) y se crean, editan, prenden y apagan en `/admin/promociones`. Cada promo: tipo (porcentaje o monto fijo con cupón, o días de prueba gratis con `subscription_data[trial_period_days]` sin cupón), valor, meses que aplica, horas del reloj (24, 48, 72 o libre), textos ES y EN (título, subtítulo, botón, insignia de /pricing) con vista previa, público (sin cuenta; cuenta gratis que nunca tuvo Pro; quien llega con cierto `utm_campaign` de la cookie `asai_utm`) y fechas de inicio y fin (se prende y se apaga sola). Solo una promo viva a la vez por público (cada `utm_campaign` es un público); si dos chocan gana la de inicio más reciente y el admin avisa. Si a alguien le tocan dos, gana la de campaña |
| **El cupón** | Se crea en Stripe, fuera del sistema; en el admin solo se pega su id. Antes de prender (y al guardar prendida) el servidor hace GET a `/v1/coupons/{id}?expand[]=applies_to` y a `/v1/prices/{STRIPE_PRICE_ID_PRO}` con la misma llave del checkout y revisa: `valid`, tipo y valor, moneda (la del cupón y la del price), duración (`once` o `repeating` de 1 para un mes; `repeating` con N meses para N) y que `applies_to.products` incluya el producto de Pro. Si algo no coincide no se prende. El sistema nunca crea, edita ni borra nada en Stripe |
| **Respaldo** | La promo de 24 h del PR 123 (`STRIPE_PROMO_COUPON_24H`) sigue igual mientras la tabla no exista o no tenga filas, y si la base no responde y nunca hubo lectura buena. En cuanto hay una fila, aunque esté apagada, la variable deja de contar. El admin ofrece pasarla a la base con su mismo id (`pro-50-24h`) para que nadie estrene reloj por el cambio |
| **Cookie** | `asai_promo_24h` (httpOnly, firmada). Formato v2: lista de `[id de promo, inicio]` firmada entera, hasta 6 relojes; la firma cubre el id, así que el reloj de la promo A no da el descuento de la B. Las cookies v1 del PR 123 cuentan solo como de `pro-50-24h`. Un reloj dura sus horas pero nunca pasa del fin de la promo. Un reloj que ya corre se respeta aunque la persona cambie de público (por ejemplo, al crear su cuenta) o aunque otra promo tape a la suya |
| **Checkout** | Solo el servidor decide. Se conservan las protecciones del PR 123: nunca a quien tuvo suscripción, mismo price y metadatos (`metadata[user_id]`, `[tier]` y los de `subscription_data`), mismo webhook, `expires_at` al fin del reloj, sin `allow_promotion_codes` con promo (tampoco con prueba gratis) y si Stripe rechaza se regresa a `/pricing?error=promo_unavailable` sin cobrar precio normal. Se agrega `metadata[promo_id]` (y `metadata[promo_trial_days]` en pruebas). Si la base no responde y la cookie trae el reloj de una promo de la base, también `promo_unavailable` |
| **Registro** | Cada cambio queda en `promotion_changes` (quién, cuándo, de qué a qué) y se ve en la misma página. PostHog: `promo_bar_shown`, `promo_modal_shown`, `promo_cta_clicked` y `promo_expired_seen` llevan `promo_id` |
| **Qué NO hacer** | No crear, editar ni borrar cupones o precios desde el código. No prender una promo con cupón sin pasar por la verificación (la base también lo impide: `coupon_verified_at` obligatorio si está prendida). No decidir el descuento en el navegador. No borrar filas de `promotions`: se apagan |
| **Dónde** | `src/lib/promos/` (tipos y validación, elección, estado con caché de 60 s, verificación en Stripe, escrituras del admin), `src/lib/promo-server.ts` (cookie y decisión del checkout), `src/app/api/promo/route.ts`, `src/app/api/stripe/checkout/pro/route.ts`, `src/app/admin/promociones/`, `src/app/api/admin/promociones/`, `src/components/promo/`, `supabase/migrations/0022_promotions.sql` |

### Páginas de mods revisados: una sola plantilla, la de Project NOMAD

| | |
|---|---|
| **Quién** | Victor, 2026-11-19, al ver publicada la página de REA (PR #144): «el diseño es diferente y las páginas de los mods tienen que tener consistencia». Implementó Code en `feat/rea-plantilla-nomad` |
| **Qué se decidió** | Toda revisión pública de un mod de terceros usa el diseño de la página de Project NOMAD (artostudio.ai/mods/project-nomad/): cabecera lima con migas, eyebrow, título con la palabra clave en marcatexto rosa, lead, meta, dos botones (repositorio oficial y pedir la ficha técnica) y el video vertical 9:16 a la derecha; cuerpo blanco con secciones a la izquierda (veredicto en panel negro, fallas en tarjetas con insignia negra y punto lima) y la ficha rápida lima fija a la derecha. El orden de una revisión es revisar, publicar y luego hacer el video explicativo, que se pone en la cabecera como en NOMAD |
| **Dónde** | `src/app/[locale]/(marketing)/mods/revisiones/[slug]/page.tsx` (plantilla), `src/lib/revisiones.ts` (texto por sección y `media.video` cuando haya video) |
| **Qué NO hacer** | No armar una revisión nueva con otro diseño ni con componentes sueltos: se agrega como entrada de `REVIEWS` con `page`. Sin video, la cabecera lleva el recuadro negro con el nombre en lima; cuando el video exista se llena `media.video` y no se cambia la URL |

### /inicio: «Lo nuevo» con sesión es el inicio de la semana (D28)

| | |
|---|---|
| **Quién** | Victor, criterio de cierre de la fila P1 de Tasks «Inicio "qué hay nuevo esta semana" para quien tiene cuenta (D28)». Implementó Code el 2026-11-30 en `feat/inicio-lo-nuevo`. 30 nov 2026, Victor aprobó ("4. ok") que el login lleve a /inicio por defecto; `next` válido se respeta. Implementó Code en `feat/login-a-inicio` |
| **Qué se decidió** | `/es/inicio` y `/en/inicio` muestran, con datos reales: el buscador de la home, los prompts publicados en los últimos 7 días por `created_at` (con su conteo), los destacados (`getFeaturedPrompts`), los skills y mods publicados más recientes del catálogo efectivo, el tutorial con `publishedAt` más reciente y un enlace a /learn. «Lo nuevo» de la barra lateral y del menú de celular apunta ahí; /learn ya no marca ningún destino |
| **Por qué** | Quien tiene cuenta necesita un lugar que cambie cada semana sin que nadie lo edite a mano |
| **Qué NO hacer** | No escribir listas a mano en la página. Si la semana trae menos de 6 prompts, se completa con los más recientes y el título cambia a «Lo más reciente de la biblioteca»: no volver a decir «esta semana» en ese caso. Los skills no tienen fecha: «recientes» son los últimos del archivo (`recentSkills`). Los prompts se leen con la llave pública y cache de una hora; no pasar esa consulta a service role ni quitar la cache. La página es noindex, está en `robots.ts` y no va al sitemap. No cambiar el destino por defecto del login sin decisión de Victor: es auth (fuera del auto-fix) y lo audita Fable |
| **Dónde** | `src/app/[locale]/(marketing)/inicio/page.tsx`, `src/lib/inicio.ts` (lógica pura con pruebas), `src/lib/inicio-server.ts`, `src/components/PromptCard.tsx` (tarjeta compartida con /prompts), `src/lib/app-nav.ts`, `src/i18n/dictionaries.ts` (`inicio`). Destino después del login: `src/lib/post-login.ts` (`defaultAfterLogin`), usado en `src/app/auth/callback/route.ts` y `src/app/[locale]/(marketing)/login/page.tsx` |

### Tutorial T04 «Así lo hizo SonIA»: los prompts van escritos en la página

| | |
|---|---|
| **Quién** | Victor, 30 nov 2026, en el hilo de producción del Ep 01 de SonIA: «Ármalo tú y deja todo listo para cerrar este hilo». El reel del Ep 01 sale el vie 4 dic 12:00 CDMX con el llamado «Comenta SONIA y te mando por DM el enlace directo al prompt completo, gratis… No necesitas cuenta para abrirlo». Implementó Code en `feat/tutorial-sonia-ep01` |
| **Qué se decidió** | El enlace del DM de ManyChat «SONIA» lleva a `/es/tutoriales/asi-lo-hizo-sonia-ep-01`, abierto sin cuenta. Los pasos pueden traer `prompt` (texto completo con botón de copiar, en inglés porque así lo leen mejor los modelos). Un tutorial cumple el mínimo de 3 prompts sumando los del catálogo y los escritos en la página. Se agrega la herramienta «Higgsfield» al filtro |
| **Por qué** | Los prompts del Ep 01 no están en el catálogo y el reel promete el prompt completo gratis y sin cuenta |
| **Qué NO hacer** | No cambiar el slug: el DM de ManyChat y el copy del reel apuntan ahí. No poner a SonIA diciendo «IA» en guiones (dice «inteligencia artificial»); en el texto del sitio sí se escribe IA |
| **Dónde** | `src/lib/tutorials.ts` (`prompt`, `inlinePromptCount`, herramienta `higgsfield`), `src/lib/tutorials-content.ts` (T04), `src/app/[locale]/(marketing)/tutoriales/[slug]/page.tsx` |

### Tutoriales con video propio: el video ilustra la página, como en mods

| | |
|---|---|
| **Quién** | Victor, 30 nov 2026, sobre la página del prompt de SonIA: «si ya existe un video, eso es lo que debe ilustrar la página para que la gente lo pueda ver ahí. Revisa cómo está con los mods y haz exactamente lo mismo». Implementó Code en `feat/tutorial-sonia-video` |
| **Qué se decidió** | Un tutorial con `media` (MP4 vertical 9:16 en `public/brand/tutoriales/` y su póster) muestra el video junto al título, con el mismo `<video>` de la cabecera de mods (controles, póster, borde negro, 9:16), y no muestra la portada dibujada. El póster es también la imagen para redes. Sin `media`, sigue la portada |
| **Qué NO hacer** | No volver a poner la portada dibujada en un tutorial que ya tiene video. El video se sube comprimido a 720p (el de SonIA pesa 5.9 MB) |
| **Dónde** | `src/lib/tutorials.ts` (`media`), `src/lib/tutorials-content.ts` (T04), `src/app/[locale]/(marketing)/tutoriales/[slug]/page.tsx` |

### Toda página interna usa la plantilla de mods (cabecera lima con video, cuerpo blanco con ficha)

| | |
|---|---|
| **Quién** | Victor, 30 nov 2026, al ver el tutorial de SonIA junto a la revisión de REA: «quiero que corrijas y la hagas de esa manera, y que quede como regla que cada página interna se tiene que cubrir de esta manera, sobre todo cuando hay videos y otras cosas más». Implementó Code en `feat/tutorial-plantilla-mods` |
| **Qué se decidió** | Toda página interna de contenido (mods revisados, tutoriales y las que vengan) usa la estructura de `mods/revisiones/[slug]`: cabecera lima a todo el ancho con migas, eyebrow, título con palabra clave en serif, lead, línea meta, dos botones (azul con letra blanca y blanco con borde negro) y, a la derecha, el video vertical 9:16 con borde negro y pie; sin video, recuadro negro con la palabra clave en lima. Debajo, cuerpo blanco con las secciones a la izquierda (eyebrow, título, raya de acento) y la ficha rápida lima fija a la derecha con los datos y los mismos botones. Paneles de cierre en negro con letra blanca |
| **Por qué** | Que todas las páginas se vean igual y que el video, cuando existe, sea lo primero que se ve |
| **Qué NO hacer** | No armar una página interna nueva con otro diseño (columna angosta, portada dibujada arriba, tarjetas sueltas). Si hay video, va en la cabecera, nunca abajo ni en lugar de la ficha. Sobre lima nunca letra blanca |
| **Dónde** | Referencia: `src/app/[locale]/(marketing)/mods/revisiones/[slug]/page.tsx`. Tutoriales: `src/app/[locale]/(marketing)/tutoriales/[slug]/page.tsx` |

### Home: franja «Nuevo con video» con las páginas internas más nuevas

| | |
|---|---|
| **Quién** | Victor, 30 nov 2026: «a estas páginas se les podría dar más visibilidad porque tienen video ... que se vayan colocando las últimas versiones de páginas, mods y eso que tengan material multimedia (para hacer más vistosa la página también)». Propuesta en el hilo «261130 ASAI Mostrar videos en la página principal» |
| **Qué se decidió** | Justo debajo del hero va un panel negro con las 3 páginas internas más nuevas que tienen video o póster vertical 9:16: tutoriales con `media` y revisiones de mods con `poster`, ordenadas por fecha (`publishedAt` o `reviewedOn`). Se alimenta sola desde `src/lib/media-feed.ts`: una página nueva con video entra primero sin tocar la home. El video arranca en silencio al pasar el cursor y no se descarga antes (`preload="none"`); en celular se ve el póster y el toque abre la página. Sale la tarjeta suelta «Lo último que revisamos» porque ya está en la franja |
| **Qué NO hacer** | No poner autoplay al cargar la home (los MP4 pesan de 6 a 11 MB). No poner el panel en lima: la página ya es lima y se pierde. Letra blanca sobre negro, etiquetas lima con letra negra |
| **Dónde** | `src/lib/media-feed.ts`, `src/components/MediaFeed.tsx`, `src/app/[locale]/(marketing)/page.tsx` |

### Portadas del catálogo: un dibujo SVG por vertical

| | |
|---|---|
| **Quién** | Plan de D28, aprobado por Victor el 23 oct 2026 (fila P1 de Tasks «Portadas en las tarjetas del catálogo»). Implementó Code el 7 dic 2026 en `feat/portadas-catalogo` |
| **Qué se decidió** | Cada una de las 12 verticales tiene su propio dibujo de formas planas (el estilo aprobado el 2026-10-10 para el blog), en negro, blanco y un acento azul sobre lima. Lo llevan las tarjetas de /prompts y de /inicio, y la cuadrícula de verticales de la home. El código del prompt y el plan van sobre la portada |
| **Orden de /prompts** | Desde el 2026-12-24 manda la sección «Página 1 del catálogo». Antes: lo más nuevo primero (`created_at`, desempata `id`), y antes de eso por `id` |
| **Por qué** | Que se reconozca la vertical sin leer el chip, sin gastar en imágenes y sin descargar nada: son SVG en línea de menos de 2 KB |
| **Qué NO hacer** | No cambiar estos dibujos por fotos o imágenes generadas sin decisión de Victor. No usar rosa en los dibujos: es solo marcatexto. No poner texto dentro del SVG: es decorativo (`aria-hidden`) y el nombre de la vertical ya va en el chip |
| **Dónde** | `src/components/VerticalArt.tsx`, `src/components/PromptCard.tsx`, `src/app/[locale]/(marketing)/page.tsx` |

### Página 1 del catálogo, negocios locales y filtros por entregable y herramienta

| | |
|---|---|
| **Quién** | Alicia (CEO de ASAI Creative), pedido del 2026-12-24 en la Bitácora. Implementó Code en `feat/catalogo-pagina-1` |
| **Qué se decidió** | Sin filtros, la página 1 son 24 prompts escogidos de agencia, marca, video y copy (`PINNED_IDS`, 8 gratis). Sigue lo más nuevo. Los prompts de giros de barrio (taquería, fiestas, cocina económica, consultorio, local) van al final y se juntan en el filtro «Negocios locales»; siguen en su vertical y en la búsqueda |
| **Filtros** | Entregable (brief, naming, pitch, guion, carrusel, identidad, cotización) y herramienta (Claude, ChatGPT, Midjourney, Kling / Veo, ElevenLabs, Suno), en los dos idiomas. Uno sin prompts no se pinta: hoy no hay ninguno de Kling ni Veo y la píldora sale sola cuando entre el primero. Se quitaron «Enterprise» del plan y «Cualquiera» de la herramienta |
| **Etiquetas de la ficha** | Se muestra la lista cerrada (vertical, entregable, negocios locales), en el idioma de la página. Las etiquetas de la base no se borran: alimentan la búsqueda |
| **Acentos** | `scripts/acentos-catalogo.ts` corrige títulos y textos en español. Corre en simulacro si no lleva `--apply`, deja respaldo y se puede regresar con `--restaurar` |
| **Qué NO hacer** | No crear una vertical nueva en la base para negocios locales: es un filtro. Para meter un prompt que la lista de palabras no reconoce, ponle la etiqueta `negocio local`. El registro para abrir prompts gratis se decide aparte (ver «Prompts free completos sin registro») |
| **Dónde** | `src/lib/catalog-order.ts`, `src/lib/catalog-search-server.ts`, `src/app/[locale]/(marketing)/prompts/`, `src/lib/acentos.ts` |

### Peticiones Pro: solo Pro y planes superiores, y cada petición entra a 📥 ASAI Entrada

| | |
|---|---|
| **Quién** | Victor, 15 dic 2026, al saber que el sitio no tenía dónde pedir prompts ni servicios: «la idea es que estas peticiones solamente pueden ser para la gente que está en el programa de Pro». Implementó Code en `feat/peticiones-pro`; auditoría de Fable en el PR |
| **Qué se decidió** | `/peticiones` usa la plantilla de páginas internas. Sin sesión pide entrar; con plan Free muestra la invitación a subir a Pro; con `pro`, `skills`, `agents` o `enterprise` muestra el formulario (tipo, nombre corto, detalle, herramienta). `/api/peticiones` revisa otra vez sesión y plan en el servidor (falla cerrado), valida, limita a 5 por usuario por hora y crea una fila en 📥 ASAI Entrada con Origen «Usuario» y Estado «Nueva». El correo y el plan salen de la sesión, nunca del cuerpo. Entra a la barra lateral como «Peticiones» |
| **Por qué** | Las peticiones son un beneficio de Pro y un dato de qué falta en el catálogo. Entrada ya tiene la regla de revisar el lunes y contestar en siete días, que es lo que la página promete |
| **Qué NO hacer** | No abrir el formulario a Free ni a visitantes sin sesión. No confiar en el plan que mande el navegador. No mandar correos automáticos de confirmación sin decisión aparte (es área de email). No guardar el token de Notion en el repo: vive en Vercel como `NOTION_TOKEN` |
| **Configuración** | `NOTION_TOKEN` (integración interna del workspace de ARTO conectada a la base 📥 ASAI Entrada) y, opcional, `NOTION_ENTRADA_DATA_SOURCE_ID`. Sin token la ruta responde 503 y la página avisa que el buzón no está abierto |
| **Aviso de privacidad** | Victor, 15 dic 2026, por ficha (hallazgo H10 de Fable): Notion entra a la lista de proveedores de `/privacy` en ES y EN, con lo que guarda (texto de la petición, correo, plan y número de usuario) y para qué. Si cambian los campos que se mandan a Notion, se cambia esa línea en el mismo PR. **Borrado:** el aviso promete borrar en 30 días; no hay proceso automático para Notion, así que quien atiende una solicitud de borrado busca el correo en 📥 ASAI Entrada (columna Fuente) y borra esas filas a mano |
| **Dónde** | `src/app/[locale]/(marketing)/peticiones/`, `src/app/api/peticiones/route.ts`, `src/lib/peticiones.ts`, `src/lib/peticiones-notion.ts`, `src/lib/peticiones-copy.ts`, `src/lib/app-nav.ts` |

### Cifras de prompts y skills en /pricing: salen de la base, nunca a mano

| | |
|---|---|
| **Quién** | Alicia (CEO de ASAI Creative), pedido del 2026-12-24 en la Bitácora: /pricing decía 3,001 prompts y el catálogo ya tenía 3,341 |
| **Qué se decidió** | Los textos de planes llevan marcas `{total}`, `{free}`, `{pro}` y `{skills}`. `getPlanFigures()` las llena con los prompts publicados (cache de una hora) y los skills publicados que son de Pro. Si la base no responde se usa el respaldo de `src/lib/plan-figures.ts`. Skills y mods ya no dicen «Pronto» en el menú ni en el pie: están publicados. La tabla dice que Pro incluye los skills, el ARTO Edit Bundle #1 y los Mods |
| **Qué NO hacer** | No escribir cifras del catálogo a mano en `/pricing`, la home ni la pantalla de tope diario. Los precios no cambian con esto: siguen D7 y D25 |
| **Dónde** | `src/lib/plan-figures.ts`, `src/lib/plan-figures-server.ts`, `src/i18n/dictionaries.ts` |
