/**
 * SpecialBuildingsSVGs.js
 * Premium v2.0 vector city street-map SVGs for the 12 special buildings.
 * Custom aligned to support 6px road margin borders.
 */

export const SPECIAL_BUILDINGS_SVGS = {
  town_hall: `<svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- BASE acera -->
    <rect x="4" y="4" width="120" height="120" rx="6" fill="#F4F3F0" stroke="#D4D1CA" stroke-width="2"/>
    <!-- Caminos peatonales -->
    <rect x="52" y="4" width="24" height="120" fill="#EAE8E4"/>
    <rect x="4" y="52" width="120" height="24" fill="#EAE8E4"/>
    <!-- Zona verde interna (Jardines del Ayuntamiento) -->
    <rect x="18" y="18" width="92" height="92" rx="4" fill="#E2F0D9"/>
    <!-- Estructuras del edificio en U -->
    <rect x="24" y="24" width="80" height="24" rx="2" fill="#4A5759" stroke="#1D3557" stroke-width="1.5"/>
    <rect x="24" y="48" width="24" height="56" rx="2" fill="#A8DADC" stroke="#1D3557" stroke-width="1.5"/>
    <rect x="80" y="48" width="24" height="56" rx="2" fill="#A8DADC" stroke="#1D3557" stroke-width="1.5"/>
    <!-- Plaza Cívica Interior -->
    <rect x="48" y="48" width="32" height="40" fill="#E6E4DF" stroke="#D0CDC7" stroke-width="1"/>
    <!-- Fuente circular -->
    <circle cx="64" cy="68" r="10" fill="#A2D2FF" stroke="#4EA8DE" stroke-width="1"/>
    <circle cx="64" cy="68" r="5" fill="#BDE0FE"/>
    <circle cx="64" cy="68" r="1.5" fill="#FFFFFF"/>
    <!-- Árboles paisajísticos -->
    <circle cx="36" cy="88" r="4.5" fill="#2D6A4F"/>
    <circle cx="36" cy="88" r="2.5" fill="#52B788"/>
    <circle cx="92" cy="88" r="4.5" fill="#2D6A4F"/>
    <circle cx="92" cy="88" r="2.5" fill="#52B788"/>
    <!-- Cúpula administrativa -->
    <circle cx="64" cy="36" r="6" fill="#1A3636" opacity="0.15"/>
    <circle cx="64" cy="36" r="4" fill="#4A5759" stroke="#FFFFFF" stroke-width="0.75"/>
    <!-- Escotillas mecánicas en los techos -->
    <rect x="28" y="54" width="6" height="6" fill="#1D3557"/>
    <rect x="94" y="54" width="6" height="6" fill="#1D3557"/>
  </svg>`,

  hospital: `<svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- BASE acera irregular en L perfecta -->
    <path d="M4,4 H124 V60 H60 V124 H4 Z" fill="#F4F3F0" stroke="#D4D1CA" stroke-width="2" stroke-linejoin="round"/>
    <!-- Acera del complejo -->
    <path d="M10,10 H118 V58 H58 V118 H10 Z" fill="#EAE8E4" stroke="#D0CDC7" stroke-width="1.5" stroke-linejoin="round"/>
    <!-- Ala Principal (Oeste) -->
    <rect x="20" y="20" width="30" height="88" rx="2" fill="#E0F2F1" stroke="#00796B" stroke-width="1.5"/>
    <!-- Ala Secundaria (Norte) -->
    <rect x="50" y="20" width="58" height="30" rx="2" fill="#E0F2F1" stroke="#00796B" stroke-width="1.5"/>
    <!-- Cruz de Urgencias en tejado principal -->
    <path d="M31,44 H39 V52 H47 V60 H39 V68 H31 V60 H23 V52 H31 Z" fill="#D32F2F"/>
    <!-- Helipuerto técnico de emergencias en el ala Norte -->
    <circle cx="78" cy="35" r="9" fill="#546E7A" stroke="#FFFFFF" stroke-width="1.5"/>
    <text x="78" y="38" fill="#FFFFFF" font-family="sans-serif" font-weight="900" font-size="9" text-anchor="middle">H</text>
    <!-- Patio Interior Ajardinado en el hueco de la L -->
    <rect x="62" y="62" width="46" height="46" rx="4" fill="#E2F0D9"/>
    <path d="M62,85 C75,85 75,65 108,65" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="2,2"/>
    <!-- Ambulancia y zona de aparcamiento -->
    <rect x="70" y="100" width="8" height="12" rx="1" fill="#FFFFFF" stroke="#374151" stroke-width="1"/>
    <rect x="70" y="100" width="8" height="4" fill="#D32F2F"/>
    <circle cx="72" cy="111" r="1" fill="#111827"/>
    <circle cx="76" cy="111" r="1" fill="#111827"/>
  </svg>`,

  stadium: `<svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- BASE acera -->
    <rect x="4" y="4" width="120" height="120" rx="6" fill="#F4F3F0" stroke="#D4D1CA" stroke-width="2"/>
    <!-- Explanada exterior pavimentada -->
    <circle cx="64" cy="64" r="54" fill="#EAE8E4" stroke="#D0CDC7" stroke-width="1"/>
    <!-- Gradas Exteriores Ovaladas -->
    <ellipse cx="64" cy="64" rx="48" ry="40" fill="#ECEFF1" stroke="#90A4AE" stroke-width="3"/>
    <!-- Gradas Interiores -->
    <ellipse cx="64" cy="64" rx="40" ry="32" fill="#B0BEC5" stroke="#78909C" stroke-width="2"/>
    <!-- Campo de fútbol de césped -->
    <rect x="36" y="44" width="56" height="40" rx="3" fill="#4CAF50" stroke="#388E3C" stroke-width="1.5"/>
    <!-- Líneas del campo -->
    <rect x="40" y="47" width="48" height="34" fill="none" stroke="#FFFFFF" stroke-width="1" opacity="0.8"/>
    <line x1="64" y1="47" x2="64" y2="81" stroke="#FFFFFF" stroke-width="1" opacity="0.8"/>
    <circle cx="64" cy="64" r="6" fill="none" stroke="#FFFFFF" stroke-width="1" opacity="0.8"/>
    <!-- Focos de luz olímpicos (Torres de iluminación) -->
    <circle cx="20" cy="20" r="5" fill="#455A64" stroke="#FFFFFF" stroke-width="1"/>
    <line x1="20" y1="20" x2="28" y2="28" stroke="#455A64" stroke-width="1.5"/>
    <circle cx="108" cy="20" r="5" fill="#455A64" stroke="#FFFFFF" stroke-width="1"/>
    <line x1="108" y1="20" x2="100" y2="28" stroke="#455A64" stroke-width="1.5"/>
    <circle cx="20" cy="108" r="5" fill="#455A64" stroke="#FFFFFF" stroke-width="1"/>
    <line x1="20" y1="108" x2="28" y2="100" stroke="#455A64" stroke-width="1.5"/>
    <circle cx="108" cy="108" r="5" fill="#455A64" stroke="#FFFFFF" stroke-width="1"/>
    <line x1="108" y1="108" x2="100" y2="100" stroke="#455A64" stroke-width="1.5"/>
  </svg>`,

  school: `<svg viewBox="0 0 128 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- BASE acera -->
    <rect x="4" y="4" width="120" height="56" rx="6" fill="#F4F3F0" stroke="#D4D1CA" stroke-width="1.5"/>
    <!-- Patio escolar de asfalto -->
    <rect x="8" y="8" width="112" height="48" rx="4" fill="#EAE8E4"/>
    <!-- Pista polideportiva (Baloncesto/Fútbol sala) -->
    <rect x="14" y="14" width="40" height="24" rx="2" fill="#E07A5F" stroke="#F4A261" stroke-width="1"/>
    <rect x="18" y="17" width="32" height="18" fill="none" stroke="#FFFFFF" stroke-width="0.75" opacity="0.9"/>
    <line x1="34" y1="17" x2="34" y2="35" stroke="#FFFFFF" stroke-width="0.75" opacity="0.9"/>
    <circle cx="34" cy="26" r="3" fill="none" stroke="#FFFFFF" stroke-width="0.75" opacity="0.9"/>
    <!-- Edificio Escolar en L -->
    <rect x="64" y="12" width="50" height="24" rx="1.5" fill="#3D5A80" stroke="#293241" stroke-width="1.25"/>
    <rect x="94" y="36" width="20" height="16" rx="1" fill="#3D5A80" stroke="#293241" stroke-width="1.25"/>
    <!-- Ventanas claraboya de tejado (Líneas blancas) -->
    <line x1="70" y1="18" x2="108" y2="18" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="3,1" opacity="0.6"/>
    <line x1="70" y1="24" x2="108" y2="24" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="3,1" opacity="0.6"/>
    <!-- Zona verde y arbolitos decorativos -->
    <circle cx="64" cy="46" r="4.5" fill="#52B788"/>
    <circle cx="64" cy="46" r="2.5" fill="#74C69D"/>
    <circle cx="80" cy="46" r="3.5" fill="#52B788"/>
  </svg>`,

  bus_station: `<svg viewBox="0 0 64 128" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- BASE acera -->
    <rect x="4" y="4" width="56" height="120" rx="6" fill="#F4F3F0" stroke="#D4D1CA" stroke-width="1.5"/>
    <!-- Zona de maniobra de asfalto oscuro -->
    <rect x="8" y="8" width="48" height="112" rx="4" fill="#6C757D"/>
    <!-- Líneas divisorias de carriles del andén (Marcas de carretera) -->
    <line x1="18" y1="12" x2="18" y2="116" stroke="#FFFFFF" stroke-dasharray="4,4" stroke-width="1" opacity="0.6"/>
    <!-- Estructura de la terminal (Edificio central techado) -->
    <rect x="36" y="12" width="16" height="104" rx="2" fill="#212529" stroke="#495057" stroke-width="1"/>
    <!-- Claraboyas terminal -->
    <rect x="41" y="24" width="6" height="16" fill="#48CAE4" opacity="0.8"/>
    <rect x="41" y="56" width="6" height="16" fill="#48CAE4" opacity="0.8"/>
    <rect x="41" y="88" width="6" height="16" fill="#48CAE4" opacity="0.8"/>
    <!-- Autobuses aparcados en las dársenas en 45 grados -->
    <g transform="translate(20, 32) rotate(45)">
      <rect x="-5" y="-12" width="10" height="24" rx="2" fill="#F77F00" stroke="#FFFFFF" stroke-width="0.75"/>
      <rect x="-4" y="-10" width="8" height="5" fill="#E2E8F0"/>
      <line x1="-3" y1="2" x2="3" y2="2" stroke="#FFFFFF" stroke-width="1"/>
    </g>
    <g transform="translate(20, 64) rotate(45)">
      <rect x="-5" y="-12" width="10" height="24" rx="2" fill="#F77F00" stroke="#FFFFFF" stroke-width="0.75"/>
      <rect x="-4" y="-10" width="8" height="5" fill="#E2E8F0"/>
      <line x1="-3" y1="2" x2="3" y2="2" stroke="#FFFFFF" stroke-width="1"/>
    </g>
    <g transform="translate(20, 96) rotate(45)">
      <rect x="-5" y="-12" width="10" height="24" rx="2" fill="#023E8A" stroke="#FFFFFF" stroke-width="0.75"/>
      <rect x="-4" y="-10" width="8" height="5" fill="#E2E8F0"/>
      <line x1="-3" y1="2" x2="3" y2="2" stroke="#FFFFFF" stroke-width="1"/>
    </g>
  </svg>`,

  police: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- BASE acera -->
    <rect x="4" y="4" width="56" height="56" rx="6" fill="#F4F3F0" stroke="#D4D1CA" stroke-width="1.5"/>
    <!-- Acera blindada -->
    <rect x="8" y="8" width="48" height="48" rx="3" fill="#EAE8E4"/>
    <!-- Edificio Fortificado Central -->
    <rect x="14" y="14" width="36" height="36" rx="2" fill="#1D3557" stroke="#000000" stroke-width="1.5"/>
    <!-- Helipuerto de patrulla aérea -->
    <circle cx="32" cy="32" r="10" fill="#343A40" stroke="#FFFFFF" stroke-width="1"/>
    <text x="32" y="35" fill="#FFFFFF" font-family="sans-serif" font-weight="900" font-size="8" text-anchor="middle">H</text>
    <!-- Antena de radio / telecomunicación en esquina del tejado -->
    <circle cx="18" cy="18" r="2" fill="#E63946"/>
    <line x1="18" y1="18" x2="18" y2="24" stroke="#FFFFFF" stroke-width="1"/>
    <!-- Coche de Policía aparcado fuera -->
    <rect x="42" y="8" width="6" height="10" rx="1" fill="#0077B6" stroke="#FFFFFF" stroke-width="0.75"/>
    <rect x="42" y="10" width="6" height="3" fill="#FFFFFF"/>
    <!-- Destellador de policía -->
    <circle cx="45" cy="11" r="1" fill="#E63946"/>
  </svg>`,

  fire_station: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- BASE acera -->
    <rect x="4" y="4" width="56" height="56" rx="6" fill="#F4F3F0" stroke="#D4D1CA" stroke-width="1.5"/>
    <!-- Patio del parque -->
    <rect x="8" y="8" width="48" height="48" rx="3" fill="#CED4DA"/>
    <!-- Edificio principal de control -->
    <rect x="8" y="8" width="48" height="20" fill="#E63946" stroke="#C1121F" stroke-width="1"/>
    <!-- Tres puertas de cochera -->
    <rect x="14" y="24" width="8" height="4" fill="#343A40"/>
    <rect x="28" y="24" width="8" height="4" fill="#343A40"/>
    <rect x="42" y="24" width="8" height="4" fill="#343A40"/>
    <!-- Camión de bomberos listo en el patio de maniobras -->
    <rect x="27" y="30" width="10" height="22" rx="1.5" fill="#C1121F" stroke="#FFFFFF" stroke-width="0.75"/>
    <!-- Sirenas y escaleras mecánicas amarillas -->
    <rect x="30" y="36" width="4" height="12" fill="#FCA311"/>
    <circle cx="30" cy="32" r="1" fill="#48CAE4"/>
    <circle cx="34" cy="32" r="1" fill="#48CAE4"/>
  </svg>`,

  monument: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- BASE acera -->
    <rect x="4" y="4" width="56" height="56" rx="6" fill="#F4F3F0" stroke="#D4D1CA" stroke-width="1.5"/>
    <!-- Plaza circular adoquinada -->
    <circle cx="32" cy="32" r="24" fill="#EAE8E4" stroke="#D0CDC7" stroke-width="1"/>
    <!-- Círculos concéntricos ornamentales -->
    <circle cx="32" cy="32" r="18" fill="none" stroke="#D4D1CA" stroke-width="1" stroke-dasharray="2,2"/>
    <circle cx="32" cy="32" r="12" fill="none" stroke="#D4D1CA" stroke-width="1"/>
    <!-- Canteros triangulares radiales de césped -->
    <path d="M32,14 L35,20 L29,20 Z" fill="#E2F0D9"/>
    <path d="M32,50 L35,44 L29,44 Z" fill="#E2F0D9"/>
    <path d="M14,32 L20,35 L20,29 Z" fill="#E2F0D9"/>
    <path d="M50,32 L44,35 L44,29 Z" fill="#E2F0D9"/>
    <!-- Sombra dramática del obelisco (Simula altura) -->
    <polygon points="32,32 54,14 50,12" fill="rgba(0,0,0,0.15)" transform="rotate(45, 32, 32)"/>
    <!-- Base de piedra gris -->
    <rect x="28" y="28" width="8" height="8" rx="1" fill="#495057" stroke="#343A40" stroke-width="1"/>
    <!-- El pilar obelisco central -->
    <circle cx="32" cy="32" r="2" fill="#F8F9FA" stroke="#6C757D" stroke-width="1"/>
  </svg>`,

  university: `<svg viewBox="0 0 192 192" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- BASE acera -->
    <rect x="4" y="4" width="184" height="184" rx="8" fill="#F4F3F0" stroke="#D4D1CA" stroke-width="3"/>
    <!-- Plaza Peatonal Central -->
    <rect x="18" y="18" width="156" height="156" rx="8" fill="#EAE8E4"/>
    <!-- Caminos cruzados con patrones -->
    <path d="M90,18 H102 V174 H90 Z" fill="#E2E0D9"/>
    <path d="M18,90 H174 V102 H18 Z" fill="#E2E0D9"/>
    <!-- Bloques ajardinados -->
    <rect x="28" y="28" width="54" height="54" rx="4" fill="#E2F0D9"/>
    <rect x="110" y="28" width="54" height="54" rx="4" fill="#E2F0D9"/>
    <rect x="28" y="110" width="54" height="54" rx="4" fill="#E2F0D9"/>
    <rect x="110" y="110" width="54" height="54" rx="4" fill="#E2F0D9"/>
    <!-- Edificio Biblioteca (Norte) -->
    <rect x="56" y="16" width="80" height="24" rx="2" fill="#E07A5F" stroke="#3D405B" stroke-width="1.5"/>
    <line x1="62" y1="22" x2="130" y2="22" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="4,2"/>
    <!-- Facultad de Ciencias (Este) -->
    <rect x="152" y="56" width="24" height="80" rx="2" fill="#81B29A" stroke="#3D405B" stroke-width="1.5"/>
    <line x1="164" y1="62" x2="164" y2="130" stroke="#FFFFFF" stroke-dasharray="3,1" stroke-width="2"/>
    <!-- Facultad de Tecnología (Oeste) -->
    <rect x="16" y="56" width="24" height="80" rx="2" fill="#3D5A80" stroke="#3D405B" stroke-width="1.5"/>
    <!-- Rectorado (Sur) con cúpula acristalada central -->
    <rect x="66" y="152" width="60" height="24" rx="2" fill="#F4F1DE" stroke="#3D405B" stroke-width="1.5"/>
    <circle cx="96" cy="164" r="7" fill="#81B29A" stroke="#3D405B" stroke-width="1"/>
    <!-- Gran Estanque con Fuente Central -->
    <circle cx="96" cy="96" r="18" fill="#A2D2FF" stroke="#4EA8DE" stroke-width="1.5"/>
    <circle cx="96" cy="96" r="8" fill="#BDE0FE"/>
    <circle cx="96" cy="96" r="3" fill="#FFFFFF"/>
    <!-- Arbolitos paisajísticos -->
    <circle cx="40" cy="40" r="5" fill="#2D6A4F"/>
    <circle cx="152" cy="40" r="5" fill="#2D6A4F"/>
    <circle cx="40" cy="152" r="5" fill="#2D6A4F"/>
    <circle cx="152" cy="152" r="5" fill="#2D6A4F"/>
  </svg>`,

  mega_park: `<svg viewBox="0 0 256 192" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- BASE acera -->
    <rect x="4" y="4" width="248" height="184" rx="8" fill="#E2F0D9" stroke="#D4D1CA" stroke-width="3"/>
    <!-- Lago de Formas Orgánicas -->
    <path d="M60,60 C90,40 130,40 160,50 C190,60 210,90 190,120 C170,150 120,160 90,140 C60,120 30,80 60,60 Z" fill="#A2D2FF" stroke="#4EA8DE" stroke-width="2"/>
    <path d="M120,90 C130,90 140,80 140,70" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="0.4"/>
    <!-- Isla Central en el lago -->
    <ellipse cx="120" cy="96" rx="14" ry="8" fill="#E2F0D9" stroke="#D4D1CA" stroke-width="1"/>
    <circle cx="120" cy="96" r="3" fill="#2D6A4F"/>
    <!-- Caminos peatonales de arena fina con curvas bellas -->
    <path d="M16,16 C80,30 40,160 120,176 C190,190 230,120 240,16" stroke="#EAE8E4" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M240,176 C180,160 170,110 200,80" stroke="#EAE8E4" stroke-width="3" fill="none" stroke-linecap="round"/>
    <!-- Puente decorativo que cruza el lago -->
    <line x1="168" y1="88" x2="192" y2="92" stroke="#A27B5C" stroke-width="3" stroke-linecap="round"/>
    <line x1="168" y1="88" x2="192" y2="92" stroke="#FFFFFF" stroke-width="1" stroke-dasharray="1,1" stroke-linecap="round"/>
    <!-- Monumento neoclásico en la orilla del lago -->
    <rect x="135" y="42" width="18" height="8" fill="#F8F9FA" stroke="#6C757D" stroke-width="1"/>
    <circle cx="144" cy="38" r="3" fill="#6C757D"/>
    <!-- Arbolado denso con varios tipos de verdes -->
    <circle cx="36" cy="36" r="8" fill="#1B4332"/>
    <circle cx="36" cy="36" r="5" fill="#2D6A4F"/>
    <circle cx="48" cy="44" r="6" fill="#40916C"/>
    <circle cx="28" cy="148" r="9" fill="#1B4332"/>
    <circle cx="220" cy="148" r="8" fill="#2D6A4F"/>
    <circle cx="228" cy="138" r="6" fill="#52B788"/>
    <circle cx="220" cy="48" r="7" fill="#40916C"/>
    <circle cx="196" cy="32" r="6" fill="#1B4332"/>
  </svg>`,

  mega_mall: `<svg viewBox="0 0 192 192" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- BASE acera irregular perfecta -->
    <path d="M4,4 H188 V124 H124 V188 H4 Z" fill="#F4F3F0" stroke="#D4D1CA" stroke-width="3" stroke-linejoin="round"/>
    <!-- Acera del complejo -->
    <path d="M4,4 H188 V124 H124 V188 H4 Z" fill="#EAE8E4" stroke="#D4D1CA" stroke-width="1.5" stroke-linejoin="round"/>
    <!-- Aparcamiento Exterior Marcado -->
    <rect x="116" y="116" width="68" height="68" fill="#546E7A" stroke="#78909C" stroke-width="1"/>
    <!-- Líneas de estacionamiento de precisión -->
    <line x1="124" y1="124" x2="176" y2="124" stroke="#FFFFFF" stroke-width="0.75" stroke-dasharray="2,2"/>
    <line x1="124" y1="136" x2="176" y2="136" stroke="#FFFFFF" stroke-width="0.75" stroke-dasharray="2,2"/>
    <line x1="124" y1="148" x2="176" y2="148" stroke="#FFFFFF" stroke-width="0.75" stroke-dasharray="2,2"/>
    <line x1="124" y1="160" x2="176" y2="160" stroke="#FFFFFF" stroke-width="0.75" stroke-dasharray="2,2"/>
    <!-- Coches de colores aparcados -->
    <rect x="130" y="121" width="8" height="5" rx="1" fill="#D32F2F"/>
    <rect x="150" y="133" width="8" height="5" rx="1" fill="#1976D2"/>
    <rect x="140" y="157" width="8" height="5" rx="1" fill="#388E3C"/>
    <!-- Ala de Edificio Comercial Norte -->
    <rect x="16" y="16" width="160" height="44" rx="3" fill="#263238" stroke="#374151" stroke-width="2"/>
    <!-- Ala de Edificio Oeste -->
    <rect x="16" y="60" width="60" height="116" rx="3" fill="#263238" stroke="#374151" stroke-width="2"/>
    <!-- Claraboya acristalada del edificio -->
    <rect x="28" y="24" width="136" height="12" rx="1" fill="#00E5FF" opacity="0.3"/>
    <rect x="28" y="70" width="12" height="90" rx="1" fill="#00E5FF" opacity="0.3"/>
    <!-- Entrada principal con marquesina redonda -->
    <circle cx="76" cy="76" r="16" fill="#37474F" stroke="#78909C" stroke-width="1.5"/>
    <circle cx="76" cy="76" r="8" fill="#F8F9FA"/>
  </svg>`,

  industrial_complex: `<svg viewBox="0 0 256 128" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- BASE acera -->
    <rect x="4" y="4" width="248" height="120" rx="8" fill="#F4F3F0" stroke="#D4D1CA" stroke-width="3"/>
    <!-- Suelo industrial de grava/asfalto -->
    <rect x="10" y="10" width="236" height="108" rx="6" fill="#90A4AE" opacity="0.3"/>
    <!-- Nave Industrial de Ensamble de tejados en diente de sierra -->
    <path d="M16,24 L48,12 L48,44 L80,12 L80,44 L112,12 L112,44 L144,12 L144,44 H16 Z" fill="#455A64" stroke="#37474F" stroke-width="1.5"/>
    <!-- Ventanas en diente de sierra (Detalle de cota) -->
    <line x1="48" y1="12" x2="48" y2="44" stroke="#00E5FF" stroke-width="2"/>
    <line x1="80" y1="12" x2="80" y2="44" stroke="#00E5FF" stroke-width="2"/>
    <line x1="112" y1="12" x2="112" y2="44" stroke="#00E5FF" stroke-width="2"/>
    <!-- Silos de Almacenamiento vertical -->
    <circle cx="180" cy="36" r="16" fill="#ECEFF1" stroke="#37474F" stroke-width="1.5"/>
    <circle cx="216" cy="36" r="14" fill="#ECEFF1" stroke="#37474F" stroke-width="1.5"/>
    <!-- Líneas de remache técnico en los silos -->
    <circle cx="180" cy="36" r="11" fill="none" stroke="#B0BEC5" stroke-dasharray="3,3"/>
    <circle cx="216" cy="36" r="9" fill="none" stroke="#B0BEC5" stroke-dasharray="3,3"/>
    <!-- Tuberías aéreas de conexión técnica -->
    <path d="M144,32 H164 V44 H202" stroke="#37474F" stroke-width="3" fill="none"/>
    <!-- Zona de muelles de carga con camión aparcado -->
    <rect x="40" y="80" width="80" height="32" fill="#37474F"/>
    <line x1="50" y1="80" x2="50" y2="112" stroke="#FFFFFF" stroke-width="1"/>
    <line x1="70" y1="80" x2="70" y2="112" stroke="#FFFFFF" stroke-width="1"/>
    <line x1="90" y1="80" x2="90" y2="112" stroke="#FFFFFF" stroke-width="1"/>
    <!-- Camión de carga (Minitrailer) -->
    <rect x="86" y="84" width="8" height="24" rx="1" fill="#ECEFF1" stroke="#37474F" stroke-width="0.75"/>
    <rect x="86" y="104" width="8" height="4" fill="#D32F2F"/>
  </svg>`
};
