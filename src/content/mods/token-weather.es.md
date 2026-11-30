# token-weather: el pronóstico del clima de tu conversación con Claude

| Versión revisada por ASAI |  |
| --- | --- |
| Mod | token-weather (el original del autor, sin cambios de ASAI) |
| Autor | Claude Code DevRel, de Anthropic ([anthropics/claude-code-playground](https://github.com/anthropics/claude-code-playground)) · licencia Apache-2.0 |
| Versión | 0.1.0 |
| Commit revisado | <code>569c5283d9a0a7ee7938df85bb32e4f48cbb8c86</code> |
| Fecha de revisión | 25 de octubre de 2026 |
| Veredicto | Revisado, listo (sin replay-theater al lado) |
| Alcance | Mac, con la app de escritorio de Claude y Claude Code 2.1.308 |
| Estado | Vigente |

## Qué es

token-weather es un mod para Claude Code (un mod, o plugin, es un complemento que le agrega una función a Claude Code). Dibuja arriba del cuadro de texto qué tan llena está la conversación: un ícono de clima, el porcentaje de la ventana de contexto que llevas, los tokens usados y una gráfica de los últimos 12 turnos.

La ventana de contexto es lo que Claude puede tener presente en una sesión. Cuando se llena, Claude tiene que resumir o empezar de nuevo. Con este mod lo ves venir de un vistazo, como ves si va a llover.

En nuestra prueba en vivo, la franja salió desde el arranque con «☀ Clear 0% of context 0 / 1M» y al cerrar el turno ya decía 4 %, 38.9k de 1M, con la gráfica.

## Para qué te sirve

- <b>Saber cuánto te queda sin preguntar.</b> El número es el mismo que muestra la línea de estado de Claude Code: el mod se lo pide a Claude Code y solo lo redondea.
- <b>Ver cómo crece.</b> La gráfica muestra los últimos 12 turnos y, si la ventana es ancha, cuánto sumó el último turno.
- <b>Un clima por tramo.</b> El ícono y la palabra cambian según el porcentaje (los textos salen en inglés):

| Llevas | Pronóstico |
| --- | --- |
| menos de 25 % | ☀ Clear |
| de 25 a 49 % | ☁ Cloudy |
| de 50 a 74 % | ☂ Showers |
| de 75 a 89 % | ☇ Storm |
| 90 % o más | ↯ Compact soon |

## Lo que no te prometemos

- <b>Mide contra la ventana completa, no contra tu punto de relevo.</b> Si usas un relevo automático, como nuestro mod auto-handoff, el relevo llega antes de que la franja se vea llena. Ejemplo: con el relevo en 400,000 tokens y una ventana de 1M, el relevo llega al 40 % y la franja no lo marca.
- <b>Ocupa la franja de arriba del texto, y esa franja solo la usa un mod a la vez.</b> Con replay-theater al lado, le tapa el aviso: lo vimos en la prueba aun con la ventana ancha. Con blast-radius, en una ventana angosta, el recuadro de blast-radius se dibuja en esa misma franja y sus botones pueden no salir. Por eso el veredicto dice «sin replay-theater al lado».
- <b>Se actualiza una vez por turno</b>, al terminar, no mientras Claude trabaja. Los turnos de subagentes no cuentan.
- <b>La gráfica se borra</b> cada vez que empieza una sesión.
- <b>Las barras de la gráfica son relativas</b> al turno más lleno que se muestra: enseñan cómo crece, no qué tan llena está la ventana. El dato absoluto es el porcentaje.
- <b>No coincide con el aviso de contexto de Claude Code.</b> Ese aviso cuenta contra el punto de compactación automática, que llega antes que la ventana completa. En la prueba del autor la franja decía 81 % cuando el aviso decía 90 %.
- <b>Puede que no se vea en la pestaña Code de la app.</b> Lo probamos en el panel de Terminal; el README del autor dice que la franja se dibuja solo en la terminal.
- <b>En una ventana angosta</b> la gráfica y el aumento del último turno no salen (se necesitan 60 columnas), y en nuestra prueba el texto se partió en dos líneas. Es cosmético.

## Qué necesitas antes de empezar

- <b>Una Mac.</b> Lo probamos en vivo en Mac, con Claude Code 2.1.308.
- <b>La app de escritorio de Claude con Claude Code 2.1.287 o más.</b> La app traía 2.1.308 en nuestra revisión. La instalación la hace Claude desde una sesión de Claude Code. En nuestra revisión, el <code>claude</code> de la Terminal estaba en 2.1.77 y no cargaba los mods.
- <b>Trabajar en una terminal</b>, como el panel de Terminal de la app. En la pestaña Code no lo comprobamos.
- <b>No tener replay-theater instalado</b>, y no combinarlo con blast-radius si trabajas en una ventana angosta.

## Instalación desde Claude Code

No vas a escribir comandos. Le vas a pasar a Claude un mensaje con los pasos exactos; Claude los corre, te enseña el resultado de cada uno y se detiene si algo no sale.

### Paso 1 · Descarga el paquete

Descárgalo desde el botón de esta página. Queda en tu carpeta Descargas como un archivo <code>.zip</code> (o, si usas Safari, ya como una carpeta <code>asai-mods-token-weather</code>). No tienes que abrirlo: Claude lo hace.

Adentro vienen tres cosas: el código del mod tal como lo publicó el autor, la lista de huellas para comprobar que nadie cambió el código, y el archivo que registra el paquete en Claude Code. La lista de huellas es la del release completo de ASAI y trae líneas de otros mods que no vienen en este paquete; el paso 3 revisa solo las 9 de token-weather.

### Paso 2 · Abre una sesión de Claude Code en la app

Abre la app de escritorio de Claude y empieza una sesión nueva de Claude Code, en cualquier carpeta.

### Paso 3 · Pega este mensaje y envíalo

Copia todo el recuadro, pégalo en la sesión y envíalo.

```txt
Instala el mod token-weather 0.1.0 revisado por ASAI. Corre estos comandos uno por uno, en este orden y sin cambiarlos. Muéstrame el resultado de cada uno. Si alguno falla, o si un resultado no es el que te digo, detente y explícame qué pasó; no intentes otra vía. No toques ningún otro archivo.

1. Revisar que no haya una instalación anterior. Si dice "YA EXISTE", detente y pregúntame:
test -e ~/asai-mods-token-weather && echo "YA EXISTE ~/asai-mods-token-weather" || echo "libre"

2. Poner el paquete en mi carpeta personal:
if [ -d ~/Downloads/asai-mods-token-weather ]; then mv ~/Downloads/asai-mods-token-weather ~/asai-mods-token-weather; else Z=$(ls -t ~/Downloads/*asai-mods*token-weather*.zip | head -1) && mkdir -p ~/Downloads/asai-mods-token-weather-descomprimido && unzip -q -o "$Z" -d ~/Downloads/asai-mods-token-weather-descomprimido && mv ~/Downloads/asai-mods-token-weather-descomprimido/asai-mods-token-weather ~/asai-mods-token-weather && rmdir ~/Downloads/asai-mods-token-weather-descomprimido; fi

3. Comprobar las huellas. Tienen que salir 9 líneas OK y al final "HUELLAS CORRECTAS". Si sale FAILED o "did NOT match", detente y no instales nada:
cd ~/asai-mods-token-weather && grep ' plugins/token-weather/' SHA256SUMS.txt | shasum -a 256 -c && echo "HUELLAS CORRECTAS"

4. Registrar el mercado de ASAI para este mod:
"${CLAUDE_CODE_EXECPATH:-claude}" plugin marketplace add ~/asai-mods-token-weather

5. Instalar el mod:
"${CLAUDE_CODE_EXECPATH:-claude}" plugin install token-weather@asai-mods-token-weather --scope user

6. Confirmar la instalación. Tiene que aparecer token-weather@asai-mods-token-weather con Version 0.1.0 y Status enabled:
"${CLAUDE_CODE_EXECPATH:-claude}" plugin list

Al terminar, dime en una línea si todo salió bien y recuérdame cerrar la app de Claude por completo (Cmd + Q) y volver a abrirla.
```

### Paso 4 · Acepta los permisos

Claude Code puede pedirte permiso antes de correr cada comando. Revisa que sea el del paso que toca y acéptalo.

### Paso 5 · Revisa lo que te dice Claude

Si todo salió bien, Claude te dice que el mod quedó instalado con la versión 0.1.0. Si se detuvo, te explica en qué paso y por qué. Los casos más comunes:

- <b>"YA EXISTE \~/asai-mods-token-weather" (paso 1):</b> ya habías instalado o empezado antes. Pídele a Claude que te muestre qué hay en esa carpeta antes de decidir.
- <b>Huellas con FAILED (paso 3):</b> el código no es el que revisamos. No sigas y escríbenos.
- <b>"command not found: claude" (paso 4):</b> la sesión no encontró el programa de Claude Code. Escríbenos y te damos la instalación desde la Terminal.

### Paso 6 · Reinicia la app

Cierra la app de Claude por completo (Cmd + Q, no solo la ventana) y vuelve a abrirla. Las sesiones de Claude Code que abras a partir de ahora cargan el mod.

<b>Importante:</b> no muevas ni borres la carpeta <code>asai-mods-token-weather</code> de tu carpeta personal. Claude Code lee el mod desde ahí.

## Cómo saber que ya funciona

Abre Claude Code en una terminal (nuestra prueba fue en el panel de Terminal de la app). Arriba del cuadro de texto debe verse la franja, por ejemplo «☀ Clear 0% of context». Antes de la primera respuesta marca 0 %, porque todavía no hay nada que medir; después de cada turno se actualiza.

<b>Con honestidad:</b> nuestra prueba en vivo fue en el panel de Terminal de la app. En la pestaña Code de la app no lo comprobamos, y el README del autor dice que esa franja se dibuja solo en la terminal: si trabajas solo en esa pestaña, puede que no la veas.

## Cómo apagarlo o quitarlo

<b>Apagarlo o encenderlo:</b> en una sesión de Claude Code escribe <code>/plugin</code>, entra a la pestaña Installed y apágalo o enciéndelo ahí.

<b>Quitarlo del todo</b>: pídele a Claude que corra estos dos comandos, en este orden, y después reinicia la app.

```txt
"${CLAUDE_CODE_EXECPATH:-claude}" plugin uninstall token-weather@asai-mods-token-weather --scope user
```

```txt
"${CLAUDE_CODE_EXECPATH:-claude}" plugin marketplace remove asai-mods-token-weather
```

Después ya puedes mandar a la Papelera la carpeta <code>asai-mods-token-weather</code> de tu carpeta personal.

## Hallazgos y mitigaciones

Esto es lo que encontramos al revisar el código y al probarlo, con lo que recomendamos hacer.

| # | Hallazgo | Riesgo | Mitigación |
| --- | --- | --- | --- |
| 1 | Ocupa la franja de arriba del texto, que solo un mod puede usar a la vez. En la prueba le tapó el aviso a replay-theater, aun con la ventana ancha. | Bajo | No lo cargues junto con replay-theater. |
| 2 | En una ventana angosta, el recuadro de blast-radius se dibuja en esa misma franja. Si token-weather la ocupa, los botones pueden no salir y el comando se rechaza. | Bajo | En ventana angosta, no lo combines con blast-radius. |
| 3 | Mide contra la ventana completa, no contra el punto donde un relevo automático corta la sesión. | Informativo | Si usas auto-handoff u otro relevo, toma en cuenta que el relevo llega antes de que la franja se vea llena. |
| 4 | Pide Claude Code 2.1.287 o más. | Informativo | Usa la app de escritorio o actualiza el <code>claude</code> de la Terminal. |
| 5 | Proyecto joven: un autor, 3 commits, compartido tal cual y sin soporte. Que venga de Anthropic no cambia nuestra regla. | Informativo | Esta revisión solo vale para el commit indicado. Revisamos cada versión nueva. |

## Por qué ASAI

Un mod corre código en tu computadora, dentro de tus sesiones de Claude. Por eso no lo recomendamos solo porque alguien lo publicó: <b>revisamos cada versión antes de recomendarla.</b>

<b>Qué revisamos, en concreto:</b>

- Leímos línea a línea el código de una <b>versión exacta</b> (el commit <code>569c528</code>, una foto fija del código en GitHub). Son 122 líneas, sin dependencias de terceros ni scripts de instalación.
- Lo único que lee es el uso de la sesión (<code>$.session.usage</code>, lo mismo que muestra la línea de estado) y lo único que hace es dibujar la franja (<code>$.ui</code>). Sin red, sin procesos, sin archivos y sin variables de entorno. Las lecturas se quedan en memoria y nada sale de tu equipo.
- El validador de Claude Code (<code>claude plugin validate</code>, versión 2.1.308) aprobó el mod. Su único aviso es que no trae ícono, sin efecto en seguridad.
- Lo probamos en vivo en Mac, en el panel de Terminal de la app.
- Anotamos cada hallazgo con su riesgo y su mitigación, y decimos por escrito <b>qué no verificamos.</b> En esta versión: cómo se ve en la pestaña Code de la app, la instalación pegando el mensaje dentro de la app en una Mac nueva, Windows, Linux y cualquier versión posterior a la indicada.

<b>Qué ajustamos nosotros:</b> nada. Instalas el código del autor tal cual; lo de ASAI es la revisión, el empaque y estas instrucciones. El paquete lleva huellas SHA-256 para que compruebes que es el que revisamos (paso 3 del mensaje).

<b>Nuestro compromiso:</b> cuando salga una versión nueva del original, la revisamos antes de cambiar esta página. El sello vale solo para la versión que se indica. Próxima revisión: al salir una versión nueva y, como mínimo, en enero de 2027.

<b>Última revisión:</b> 25 de octubre de 2026 · versión 0.1.0 · sobre el commit <code>569c528</code>.

## Crédito y licencia

token-weather es obra de <b>Claude Code DevRel</b>, de Anthropic, en el repositorio [github.com/anthropics/claude-code-playground](https://github.com/anthropics/claude-code-playground). El autor lo comparte tal cual, como ejemplo, sin soporte, y aclara que no es un producto oficial de Anthropic. Se distribuye con licencia <b>Apache-2.0</b>; el texto completo viene en el paquete, en <code>plugins/token-weather/LICENSE</code>. El mod es obra de su autor; lo de ASAI es la revisión y estas instrucciones. El <code>README.md</code> del paquete es el del autor.
