import type { ReactElement } from "react";
import type { Category } from "@/types/prompt";

/* Dibujo de cada vertical para las tarjetas del catalogo, /inicio y la home (D28, 7 dic 2026).
 * Mismo estilo que BlogCover (formas planas aprobadas el 2026-10-10, marca v2.0): negro, blanco y un
 * solo acento azul sobre lima. Aqui cada vertical tiene su propio dibujo, para reconocerla sin leer.
 * SVG en linea: sin imagenes que descargar. Es decorativo; el nombre de la vertical va en texto. */

const INK = "#000000";
const PAPER = "#ffffff";
const LIME = "#daf700";
const ACCENT = "#1e00ff";

/* Caja de 120 x 72. */
export const VERTICAL_ART: Record<Category, ReactElement> = {
  // una fila de iguales y uno que se distingue
  branding: (
    <>
      {[12, 30, 48, 108].map((x) => (
        <circle key={x} cx={x} cy={36} r={7} fill={INK} />
      ))}
      <circle cx={78} cy={36} r={19} fill={ACCENT} />
    </>
  ),
  // cuadrado, circulo y triangulo
  graphic_design: (
    <>
      <rect x={6} y={16} width={40} height={40} fill={INK} />
      <circle cx={60} cy={36} r={20} fill={PAPER} />
      <path d="M74 56 L94 16 L114 56 Z" fill={ACCENT} />
    </>
  ),
  // renglones y cursor
  copywriting: (
    <>
      <rect x={8} y={12} width={96} height={9} fill={INK} />
      <rect x={8} y={31} width={74} height={9} fill={INK} />
      <rect x={8} y={50} width={44} height={9} fill={INK} />
      <rect x={58} y={45} width={6} height={19} fill={ACCENT} />
    </>
  ),
  // camara
  photography: (
    <>
      <rect x={42} y={8} width={30} height={12} fill={INK} />
      <rect x={14} y={16} width={92} height={48} rx={5} fill={INK} />
      <circle cx={57} cy={40} r={19} fill={PAPER} />
      <circle cx={57} cy={40} r={11} fill={ACCENT} />
      <circle cx={94} cy={27} r={4} fill={LIME} />
    </>
  ),
  // cuadro con play y perforaciones de pelicula
  video: (
    <>
      <rect x={10} y={8} width={100} height={56} fill={INK} />
      {[17, 33, 49, 65, 81, 97].flatMap((x) => [
        <rect key={`a${x}`} x={x} y={12} width={7} height={5} fill={LIME} />,
        <rect key={`b${x}`} x={x} y={55} width={7} height={5} fill={LIME} />,
      ])}
      <path d="M50 23 L76 36 L50 49 Z" fill={PAPER} />
    </>
  ),
  // ventana con boton
  ux_ui: (
    <>
      <rect x={12} y={8} width={96} height={56} rx={5} fill={PAPER} stroke={INK} strokeWidth={3} />
      <rect x={12} y={8} width={96} height={12} rx={5} fill={INK} />
      <rect x={22} y={29} width={34} height={26} fill={LIME} />
      <rect x={64} y={29} width={34} height={6} fill={INK} />
      <rect x={64} y={43} width={34} height={12} rx={6} fill={ACCENT} />
    </>
  ),
  // trazo a mano con su punto
  illustration: (
    <>
      <path d="M8 54 C22 4 40 4 46 34 S70 66 82 30" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <circle cx={100} cy={22} r={12} fill={ACCENT} />
    </>
  ),
  // barras que suben
  marketing: (
    <>
      <rect x={12} y={46} width={20} height={18} fill={INK} />
      <rect x={38} y={34} width={20} height={30} fill={PAPER} />
      <rect x={64} y={22} width={20} height={42} fill={INK} />
      <circle cx={102} cy={18} r={11} fill={ACCENT} />
    </>
  ),
  // ecualizador
  music: (
    <>
      {([[10, 20], [26, 42], [42, 28], [58, 58], [74, 36], [90, 48], [106, 18]] as const).map(([x, h], i) => (
        <rect key={x} x={x} y={36 - h / 2} width={9} height={h} rx={4.5} fill={i === 3 ? ACCENT : INK} />
      ))}
    </>
  ),
  // fachada con arcos
  architecture: (
    <>
      <rect x={14} y={10} width={92} height={54} fill={INK} />
      <path d="M22 64 V38 A11 11 0 0 1 44 38 V64 Z" fill={LIME} />
      <path d="M49 64 V38 A11 11 0 0 1 71 38 V64 Z" fill={ACCENT} />
      <path d="M76 64 V38 A11 11 0 0 1 98 38 V64 Z" fill={LIME} />
      <rect x={6} y={64} width={108} height={3} fill={INK} />
    </>
  ),
  // gancho de ropa
  fashion: (
    <>
      <path d="M60 24 V20 A7 7 0 1 0 53 13" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <path d="M60 24 L108 54 H12 Z" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={34} y={54} width={52} height={14} fill={ACCENT} />
    </>
  ),
  // pendientes con uno terminado
  creative_productivity: (
    <>
      {[10, 30, 50].map((y, i) => (
        <g key={y}>
          <rect x={14} y={y} width={14} height={14} fill={i === 0 ? ACCENT : PAPER} stroke={i === 0 ? ACCENT : INK} strokeWidth={2.5} />
          <rect x={38} y={y + 3} width={i === 1 ? 46 : 68} height={8} fill={INK} />
        </g>
      ))}
      <path d="M17 17 L20 20.5 L25.5 13.5" fill="none" stroke={PAPER} strokeWidth={2.5} />
    </>
  ),
};

export default function VerticalArt({ category, className = "" }: { category: Category; className?: string }) {
  return (
    <svg viewBox="0 0 120 72" className={className} aria-hidden="true" focusable="false" data-vertical-art={category}>
      {VERTICAL_ART[category]}
    </svg>
  );
}
