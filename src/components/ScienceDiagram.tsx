import React from 'react';
import type { ScienceDiagramId } from '../types/pastPapers';

interface ScienceDiagramProps {
  diagramId: ScienceDiagramId;
}

const DIAGRAM_META: Record<ScienceDiagramId, { title: string; ariaLabel: string }> = {
  plant_cell: {
    title: 'Labelled Diagram: Plant Cell',
    ariaLabel: 'Plant cell diagram showing cell wall, cell membrane, cytoplasm, nucleus, chloroplast, and large central vacuole',
  },
  animal_cell: {
    title: 'Labelled Diagram: Animal Cell',
    ariaLabel: 'Animal cell diagram showing cell membrane, cytoplasm, nucleus, mitochondrion, and small vacuole',
  },
  flower_parts: {
    title: 'Labelled Diagram: Structure of a Flower',
    ariaLabel: 'Flower diagram showing petal, sepal, anther, filament, stigma, style, and ovary',
  },
  water_cycle: {
    title: 'Labelled Diagram: The Water Cycle',
    ariaLabel: 'Water cycle diagram showing evaporation, condensation, precipitation, and collection',
  },
  simple_circuit: {
    title: 'Labelled Diagram: Simple Electric Circuit',
    ariaLabel: 'Simple electric circuit showing battery, connecting wire, switch, and bulb',
  },
  concave_lens: {
    title: 'Labelled Diagram: Concave (Diverging) Lens',
    ariaLabel: 'Concave diverging lens ray diagram showing principal axis, optical centre, focus F, and diverging parallel rays',
  },
};

export const ScienceDiagram: React.FC<ScienceDiagramProps> = ({ diagramId }) => {
  const meta = DIAGRAM_META[diagramId];

  return (
    <figure className="my-2 rounded-2xl bg-pink-50/60 dark:bg-slate-800/70 border border-pink-200/80 dark:border-slate-700 p-3">
      <figcaption className="text-[11px] font-black text-pink-700 dark:text-pink-300 mb-2">
        {meta.title}
      </figcaption>
      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 360 190"
          role="img"
          aria-label={meta.ariaLabel}
          className="w-full max-w-[360px] mx-auto block"
        >
          {diagramId === 'plant_cell' && (
            <>
              <rect x="70" y="20" width="190" height="150" rx="16" fill="#bbf7d0" stroke="#15803d" strokeWidth="5" />
              <rect x="80" y="30" width="170" height="130" rx="11" fill="#ecfdf5" stroke="#0d9488" strokeWidth="2.5" strokeDasharray="5 3" />
              <rect x="135" y="65" width="95" height="75" rx="14" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
              <circle cx="110" cy="60" r="18" fill="#c4b5fd" stroke="#6d28d9" strokeWidth="2" />
              <circle cx="110" cy="60" r="6" fill="#5b21b6" />
              <ellipse cx="105" cy="120" rx="16" ry="9" fill="#4ade80" stroke="#166534" strokeWidth="1.5" />
              <ellipse cx="215" cy="48" rx="16" ry="8" fill="#4ade80" stroke="#166534" strokeWidth="1.5" />
              <text x="8" y="34" fontSize="10" fontWeight="700" fill="#15803d">Cell Wall</text>
              <line x1="56" y1="31" x2="72" y2="31" stroke="#15803d" strokeWidth="1.2" />
              <text x="8" y="54" fontSize="10" fontWeight="700" fill="#6d28d9">Nucleus</text>
              <line x1="52" y1="51" x2="92" y2="57" stroke="#6d28d9" strokeWidth="1.2" />
              <text x="8" y="124" fontSize="9.5" fontWeight="700" fill="#166534">Chloroplast</text>
              <line x1="65" y1="120" x2="89" y2="120" stroke="#166534" strokeWidth="1.2" />
              <text x="268" y="42" fontSize="9.5" fontWeight="700" fill="#0d9488">Cell Membrane</text>
              <line x1="250" y1="45" x2="266" y2="40" stroke="#0d9488" strokeWidth="1.2" />
              <text x="268" y="102" fontSize="10" fontWeight="700" fill="#0284c7">Large Vacuole</text>
              <line x1="230" y1="100" x2="266" y2="99" stroke="#0284c7" strokeWidth="1.2" />
              <text x="268" y="146" fontSize="10" fontWeight="700" fill="#475569">Cytoplasm</text>
              <line x1="242" y1="142" x2="266" y2="142" stroke="#475569" strokeWidth="1.2" />
            </>
          )}

          {diagramId === 'animal_cell' && (
            <>
              <ellipse cx="170" cy="95" rx="95" ry="70" fill="#fce7f3" stroke="#be185d" strokeWidth="3" />
              <circle cx="155" cy="92" r="24" fill="#ddd6fe" stroke="#6d28d9" strokeWidth="2" />
              <circle cx="155" cy="92" r="8" fill="#5b21b6" />
              <ellipse cx="215" cy="70" rx="18" ry="9" fill="#fed7aa" stroke="#c2410c" strokeWidth="1.8" />
              <path d="M203 70 Q209 65 215 70 Q221 75 227 70" fill="none" stroke="#c2410c" strokeWidth="1.4" />
              <circle cx="122" cy="128" r="10" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.5" />
              <circle cx="205" cy="125" r="3.5" fill="#475569" />
              <circle cx="115" cy="68" r="3.5" fill="#475569" />
              <text x="6" y="45" fontSize="9.5" fontWeight="700" fill="#be185d">Cell Membrane</text>
              <line x1="78" y1="43" x2="105" y2="54" stroke="#be185d" strokeWidth="1.2" />
              <text x="8" y="95" fontSize="10" fontWeight="700" fill="#6d28d9">Nucleus</text>
              <line x1="52" y1="92" x2="131" y2="92" stroke="#6d28d9" strokeWidth="1.2" />
              <text x="8" y="138" fontSize="9.5" fontWeight="700" fill="#0284c7">Small Vacuole</text>
              <line x1="78" y1="135" x2="112" y2="128" stroke="#0284c7" strokeWidth="1.2" />
              <text x="272" y="64" fontSize="9.5" fontWeight="700" fill="#c2410c">Mitochondrion</text>
              <line x1="233" y1="68" x2="270" y2="62" stroke="#c2410c" strokeWidth="1.2" />
              <text x="272" y="128" fontSize="10" fontWeight="700" fill="#475569">Cytoplasm</text>
              <line x1="242" y1="115" x2="270" y2="125" stroke="#475569" strokeWidth="1.2" />
            </>
          )}

          {diagramId === 'flower_parts' && (
            <>
              <rect x="172" y="140" width="16" height="42" fill="#16a34a" rx="3" />
              <path d="M172 140 Q120 120 105 70 Q150 65 172 115" fill="#fbcfe8" stroke="#db2777" strokeWidth="2" />
              <path d="M188 140 Q240 120 255 70 Q210 65 188 115" fill="#fbcfe8" stroke="#db2777" strokeWidth="2" />
              <path d="M172 142 L132 145 L155 128 Z" fill="#4ade80" stroke="#15803d" strokeWidth="1.5" />
              <path d="M188 142 L228 145 L205 128 Z" fill="#4ade80" stroke="#15803d" strokeWidth="1.5" />
              <ellipse cx="180" cy="122" rx="18" ry="22" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
              <rect x="176" y="55" width="8" height="48" fill="#fef08a" stroke="#b45309" strokeWidth="1.5" />
              <ellipse cx="180" cy="52" rx="14" ry="7" fill="#f59e0b" stroke="#92400e" strokeWidth="1.8" />
              <line x1="158" y1="118" x2="144" y2="62" stroke="#78350f" strokeWidth="2.5" />
              <ellipse cx="144" cy="60" rx="8" ry="5" fill="#fb923c" stroke="#9a3412" strokeWidth="1.5" />
              <line x1="202" y1="118" x2="216" y2="62" stroke="#78350f" strokeWidth="2.5" />
              <ellipse cx="216" cy="60" rx="8" ry="5" fill="#fb923c" stroke="#9a3412" strokeWidth="1.5" />
              <text x="16" y="50" fontSize="10" fontWeight="700" fill="#9a3412">Anther</text>
              <line x1="56" y1="48" x2="136" y2="59" stroke="#9a3412" strokeWidth="1.2" />
              <text x="16" y="84" fontSize="10" fontWeight="700" fill="#78350f">Filament</text>
              <line x1="62" y1="81" x2="149" y2="85" stroke="#78350f" strokeWidth="1.2" />
              <text x="16" y="148" fontSize="10" fontWeight="700" fill="#15803d">Sepal</text>
              <line x1="48" y1="145" x2="132" y2="143" stroke="#15803d" strokeWidth="1.2" />
              <text x="276" y="48" fontSize="10" fontWeight="700" fill="#92400e">Stigma</text>
              <line x1="194" y1="51" x2="274" y2="45" stroke="#92400e" strokeWidth="1.2" />
              <text x="276" y="82" fontSize="10" fontWeight="700" fill="#b45309">Style</text>
              <line x1="184" y1="82" x2="274" y2="80" stroke="#b45309" strokeWidth="1.2" />
              <text x="276" y="106" fontSize="10" fontWeight="700" fill="#db2777">Petal</text>
              <line x1="244" y1="92" x2="274" y2="103" stroke="#db2777" strokeWidth="1.2" />
              <text x="276" y="132" fontSize="10" fontWeight="700" fill="#b45309">Ovary</text>
              <line x1="198" y1="126" x2="274" y2="129" stroke="#b45309" strokeWidth="1.2" />
            </>
          )}

          {diagramId === 'water_cycle' && (
            <>
              <circle cx="52" cy="38" r="20" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
              <ellipse cx="185" cy="40" rx="52" ry="18" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
              <ellipse cx="220" cy="36" rx="28" ry="14" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
              <rect x="20" y="135" width="320" height="36" rx="6" fill="#38bdf8" stroke="#0284c7" strokeWidth="2" />
              <path d="M245 135 L290 85 L340 135 Z" fill="#86efac" stroke="#15803d" strokeWidth="2" />
              <path d="M90 128 Q90 95 110 72" fill="none" stroke="#0369a1" strokeWidth="2.5" markerEnd="url(#arr)" />
              <path d="M120 128 Q120 95 140 72" fill="none" stroke="#0369a1" strokeWidth="2.5" />
              <line x1="185" y1="62" x2="185" y2="112" stroke="#1d4ed8" strokeWidth="2" strokeDasharray="4 4" />
              <line x1="205" y1="62" x2="205" y2="112" stroke="#1d4ed8" strokeWidth="2" strokeDasharray="4 4" />
              <line x1="225" y1="62" x2="225" y2="112" stroke="#1d4ed8" strokeWidth="2" strokeDasharray="4 4" />
              <text x="135" y="18" fontSize="10" fontWeight="700" fill="#475569">2. Condensation (Clouds)</text>
              <text x="24" y="102" fontSize="10" fontWeight="700" fill="#0369a1">1. Evaporation</text>
              <text x="234" y="88" fontSize="10" fontWeight="700" fill="#1d4ed8">3. Precipitation</text>
              <text x="108" y="157" fontSize="10.5" fontWeight="700" fill="#0c4a6e">4. Collection (Rivers, Lakes, Sea)</text>
              <text x="38" y="42" fontSize="9.5" fontWeight="700" fill="#713f12">Sun</text>
            </>
          )}

          {diagramId === 'simple_circuit' && (
            <>
              <rect x="65" y="40" width="230" height="105" rx="8" fill="none" stroke="#334155" strokeWidth="3" />
              <rect x="160" y="128" width="40" height="32" rx="4" fill="#fef08a" stroke="#b45309" strokeWidth="2" />
              <line x1="173" y1="133" x2="173" y2="155" stroke="#1e293b" strokeWidth="4" />
              <line x1="187" y1="138" x2="187" y2="150" stroke="#1e293b" strokeWidth="2" />
              <circle cx="180" cy="40" r="18" fill="#fef9c3" stroke="#ca8a04" strokeWidth="2.5" />
              <path d="M172 40 Q180 28 188 40" fill="none" stroke="#ca8a04" strokeWidth="2" />
              <line x1="50" y1="90" x2="80" y2="90" stroke="#dc2626" strokeWidth="3" />
              <rect x="280" y="75" width="32" height="34" rx="4" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
              <line x1="296" y1="75" x2="296" y2="109" stroke="#e2e8f0" strokeWidth="4" />
              <line x1="296" y1="104" x2="284" y2="80" stroke="#0f766e" strokeWidth="3" />
              <circle cx="296" cy="104" r="3" fill="#0f766e" />
              <text x="150" y="16" fontSize="10.5" fontWeight="700" fill="#a16207">Light Bulb</text>
              <text x="145" y="180" fontSize="10.5" fontWeight="700" fill="#92400e">Battery (+ / −)</text>
              <text x="20" y="70" fontSize="9.5" fontWeight="700" fill="#334155">Wire</text>
              <text x="316" y="96" fontSize="10" fontWeight="700" fill="#0f766e">Switch</text>
            </>
          )}

          {diagramId === 'concave_lens' && (
            <>
              <line x1="20" y1="95" x2="340" y2="95" stroke="#64748b" strokeWidth="1.5" strokeDasharray="5 4" />
              <path d="M168 25 L192 25 Q176 95 192 165 L168 165 Q184 95 168 25 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" />
              <line x1="30" y1="55" x2="180" y2="55" stroke="#db2777" strokeWidth="2.2" />
              <line x1="180" y1="55" x2="320" y2="22" stroke="#db2777" strokeWidth="2.2" />
              <line x1="180" y1="55" x2="105" y2="95" stroke="#db2777" strokeWidth="1.4" strokeDasharray="4 3" />
              <line x1="30" y1="135" x2="180" y2="135" stroke="#db2777" strokeWidth="2.2" />
              <line x1="180" y1="135" x2="320" y2="168" stroke="#db2777" strokeWidth="2.2" />
              <line x1="180" y1="135" x2="105" y2="95" stroke="#db2777" strokeWidth="1.4" strokeDasharray="4 3" />
              <circle cx="105" cy="95" r="3.5" fill="#7c3aed" />
              <circle cx="180" cy="95" r="3.5" fill="#0284c7" />
              <text x="98" y="114" fontSize="10" fontWeight="700" fill="#7c3aed">F</text>
              <text x="176" y="114" fontSize="10" fontWeight="700" fill="#0284c7">O</text>
              <text x="135" y="16" fontSize="10" fontWeight="700" fill="#0369a1">Concave Lens</text>
              <text x="24" y="48" fontSize="9.5" fontWeight="700" fill="#be185d">Parallel rays</text>
              <text x="242" y="20" fontSize="9.5" fontWeight="700" fill="#be185d">Diverging rays</text>
              <text x="246" y="110" fontSize="9.5" fontWeight="700" fill="#475569">Principal axis</text>
            </>
          )}
        </svg>
      </div>
    </figure>
  );
};
