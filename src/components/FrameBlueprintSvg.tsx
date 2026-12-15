import { FrameSpecs } from '../types/eyewear';

interface FrameBlueprintSvgProps {
  productName: string;
  specs: FrameSpecs;
}

export function FrameBlueprintSvg({ productName, specs }: FrameBlueprintSvgProps) {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#F4F8FF] p-6 sm:p-8 select-none">
      <div className="flex items-center justify-between text-xs text-[#52525B]">
        <span className="font-semibold text-[#1D4ED8]">SAND PETER · OPTICAL SCHEMATIC</span>
        <span className="font-mono tabular-nums">
          {specs.lensWidth} □ {specs.bridgeWidth} — {specs.templeLength}
        </span>
      </div>

      {/* Architectural Front Frame & Temple Measurement SVG */}
      <svg
        viewBox="0 0 520 220"
        role="img"
        aria-label={`${productName} frame dimension schematic`}
        className="mx-auto my-4 w-full max-w-md text-[#111111]"
      >
        {/* Total Frame Width Measurement Line */}
        <line x1="65" y1="28" x2="455" y2="28" stroke="#2563EB" strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1="65" y1="20" x2="65" y2="36" stroke="#2563EB" strokeWidth="1.5" />
        <line x1="455" y1="20" x2="455" y2="36" stroke="#2563EB" strokeWidth="1.5" />
        <text x="260" y="20" textAnchor="middle" fill="#1D4ED8" fontSize="11" fontFamily="JetBrains Mono, monospace">
          Frame Width: {specs.frameWidth} mm
        </text>

        {/* Left Lens Frame */}
        <rect
          x="75"
          y="55"
          width="150"
          height="105"
          rx={specs.shape === 'Round' ? '52' : specs.shape === 'Cat-Eye' ? '26' : '16'}
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="3.5"
        />
        {/* Right Lens Frame */}
        <rect
          x="295"
          y="55"
          width="150"
          height="105"
          rx={specs.shape === 'Round' ? '52' : specs.shape === 'Cat-Eye' ? '26' : '16'}
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="3.5"
        />

        {/* Nose Bridge */}
        <path d="M 225 84 Q 260 72 295 84" fill="none" stroke="#111111" strokeWidth="4" />
        {/* End pieces */}
        <line x1="65" y1="74" x2="75" y2="74" stroke="#111111" strokeWidth="4.5" />
        <line x1="445" y1="74" x2="455" y2="74" stroke="#111111" strokeWidth="4.5" />

        {/* Lens Width Callout */}
        <line x1="78" y1="108" x2="222" y2="108" stroke="#2563EB" strokeWidth="1.25" />
        <text x="150" y="101" textAnchor="middle" fill="#111111" fontSize="11" fontFamily="JetBrains Mono, monospace">
          Lens {specs.lensWidth} mm
        </text>

        {/* Bridge Width Callout */}
        <line x1="227" y1="108" x2="293" y2="108" stroke="#2563EB" strokeWidth="1.25" />
        <text x="260" y="125" textAnchor="middle" fill="#1D4ED8" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
          Bridge {specs.bridgeWidth} mm
        </text>

        {/* Lens Height Callout */}
        <line x1="370" y1="58" x2="370" y2="157" stroke="#2563EB" strokeWidth="1.25" strokeDasharray="3 3" />
        <text x="370" y="182" textAnchor="middle" fill="#52525B" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
          Height {specs.lensHeight} mm
        </text>

        {/* Temple Length Callout */}
        <text x="150" y="182" textAnchor="middle" fill="#52525B" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
          Temple Arm: {specs.templeLength} mm
        </text>
      </svg>

      <div className="grid grid-cols-3 gap-3 border-t border-black/8 pt-3 text-center text-xs">
        <div>
          <div className="text-[#71717A]">Fit Profile</div>
          <div className="font-semibold text-[#111111]">{specs.fit}</div>
        </div>
        <div>
          <div className="text-[#71717A]">Weight</div>
          <div className="font-semibold text-[#111111] tabular-nums">{specs.weightGrams}g</div>
        </div>
        <div>
          <div className="text-[#71717A]">Material</div>
          <div className="font-semibold text-[#111111] truncate">{specs.material}</div>
        </div>
      </div>
    </div>
  );
}
