/* Acentos y eñes que faltan en los textos en espanol del catalogo (24 dic 2026, pedido de Alicia).
 * Las primeras tandas se guardaron sin acentos («sesion», «diseno»). Logica pura; la usa
 * scripts/acentos-catalogo.ts.
 *
 * Solo palabras con una lectura: nada de como/que/si/publico/formula/practica/critica, que dependen
 * de la frase. No toca lo que va entre corchetes (variables del prompt), comillas invertidas ni URLs. */

const WORDS = `
acordeón acústica acústico aérea algodón algorítmico almacén analógicas análisis analítica analíticas anatomía anatómico
ángulo ángulos antología antropomórfica año años apocalíptica apocalíptico arquitectónica arquitectónico arquitectónicos artesanía
artículo artículos asiático atmosférica atómicos audífonos auditoría auténticas axonométrica axonométrico ayúdame baño básica básicas
básico básicos benéfica biofílica biofílico biología biológica biológicos biomimético botánica botánicas botánico botón búsqueda café
cálculo cámara cámaras capítulo capítulos cápsula característica características carnívoras cartografía catálogo categoría categorías
científica científico ciclovías cinemática cinemáticas cinemático cinemáticos cinematográfica cinematográfico cinematógrafos cinética círculo
clásica climática climático climáticos clínica clínicas código códigos común consultoría contemporánea contemporáneas contemporáneo contemporáneos
daltónicos décadas desempeño desértica después día días diagnóstico diálogo dinámicas diseña diseñador diseñadora diseñadores diseñando
diseñar diseño diseños dramática dueño dueños económico eléctricos electrónica electrónico energético energía entomológica envío envíos época ergonomía
ergonómica ergonómicas específica específico específicos espécimen espontánea esquelética estadística estadísticas estándar estándares estética
estético estímulo estratégica estratégicas estratégico estratégicos ética éxito fantasía fantástica fantástico figurín físicas fotografía
fotografías fotográfica fotográfico fotógrafos frío galería género geográfico geológica geometría geométricas geométrico geométricos
gráfica gráfico gráficos guía guías hábito heurística híbridas hídrica histórica históricamente histórico históricas históricos iconografía íconos
inalámbricos infografía infográfico ingeniería isométrica isométricas isométrico isométricos jabón jardín jerarquía joyería láctea lámina latinoamérica
líderes línea líneas lingüísticas lingüístico lingüísticos líquido logística maniquí marítimo máscaras matemáticas máximo médica
mensajería menú metálicas metálico metodología métodos métrica métricas méxico mitológica montaña móvil móviles multipágina múltiples música
navideña neón niños oceánico opinión orgánico orgánicos ortográficas pabellón página páginas paisajística paisajístico panorámica papelería
paramétrica partículas patrón película películas pequeña pequeñas pequeño pequeños periódico pictográficos pizarrón plafón plástico plomería poesía
póster portátil proteína propósito próxima quirúrgico raíces rápida rápidas rápido rápidos recién rediseño reggaetón reseña reseñas
reunión según señales señalética señalización señalizaciones serigrafía simetría sintético síntesis sistemática sistemático sistemáticos sombrerería símbolos tamaño
tapicería taxonomía técnica técnicas técnico técnicos tecnología tecnologías tecnológico tecnológicos teléfono telefónica temática temáticas temático teoría
terapéutico térmica terminología termográfica tipografía tipográfica tipográficas tipográfico título títulos topográfica tostaduría
tráfico tránsito través triángulo tríptico trófica última último única únicas único únicos utilería vehículo videografía volcán xilografía
`.trim().split(/\s+/);

const strip = (s: string) => s.replace(/ñ/g, "\u0001").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\u0001/g, "n").normalize("NFC");
const MAP = new Map(WORDS.filter((w) => strip(w) !== w).map((w) => [strip(w), w]));

/* -cion, -sion, -xion siempre llevan acento en singular. Fuera las palabras inglesas (session, action). */
const ION_RE = /^(.*[^s](?:c|s|x)|.*x)ion$/;

function fixWord(word: string): string {
  const low = word.toLowerCase();
  let fixed = MAP.get(low);
  if (!fixed && ION_RE.test(low)) fixed = `${low.slice(0, -2)}ón`;
  if (!fixed) return word;
  if (word === word.toUpperCase() && word.length > 1) return fixed.toUpperCase();
  return word[0] === low[0] ? fixed : fixed[0].toUpperCase() + fixed.slice(1);
}

/** Texto con los acentos puestos. Lo que ya los trae queda igual. */
export function fixAccents(text: string): string {
  return text.replace(/\[[^\]]*\]|\{[^}]*\}|`[^`]*`|https?:\/\/\S+|\S+@\S+|[\p{L}\p{M}]+/gu, (m) => (/^\p{L}+$/u.test(m) ? fixWord(m) : m));
}
