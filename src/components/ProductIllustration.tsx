import React, { useState } from 'react';
import { BrandId, Product } from '../types/catalog';

interface ProductIllustrationProps {
  type: Product['illustrationType'];
  brand: BrandId;
  modelCode: string;
  customImageUrl?: string;
  className?: string;
}

export const ProductIllustration: React.FC<ProductIllustrationProps> = ({
  type,
  brand,
  modelCode,
  customImageUrl,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  // Brand accent colors in the luxury palette:
  // FALCONS: Brushed Champagne Gold (#00838B) + Obsidian (#18181B)
  // OKHR: Deep Bronze Crimson (#991B1B) + Warm Gold (#00838B) + Obsidian (#18181B)
  const primaryAccent = brand === 'FALCONS' ? '#00838B' : '#991B1B';
  const secondaryAccent = '#00838B';

  const [rotationDeg, setRotationDeg] = useState<number>(0);
  const [imgLoaded, setImgLoaded] = useState(false);

  if (customImageUrl && !imgError) {
    const isRotatedVertical = rotationDeg === 90 || rotationDeg === 270;
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center bg-gradient-to-b from-[#F8F6F1] to-[#EFECE4] overflow-hidden ${className}`}
      >
        <img
          src={customImageUrl}
          alt={`${brand} ${modelCode}`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
          style={{
            transform: rotationDeg
              ? `rotate(${rotationDeg}deg) scale(${isRotatedVertical ? 0.82 : 1})`
              : undefined,
          }}
          className={`w-full h-full object-contain p-5 transition-[transform,opacity] duration-500 ease-out group-hover:scale-[1.06] ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {!imgLoaded && (
          <span
            aria-hidden="true"
            className="absolute inset-0 product-shimmer"
          />
        )}
        <span
          role="button"
          tabIndex={0}
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            setRotationDeg((prev) => (prev + 90) % 360);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.stopPropagation();
              e.preventDefault();
              setRotationDeg((prev) => (prev + 90) % 360);
            }
          }}
          title="تدوير زاوية الصورة 90°"
          aria-label="Rotate product photo 90 degrees"
          className="absolute bottom-2 end-2 z-10 w-6 h-6 rounded-md bg-white/80 hover:bg-white border border-[#E6E1D6] text-[11px] font-mono-tabular text-[#57534E] hover:text-[#18181B] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
        >
          ↻
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center bg-gradient-to-b from-[#F7F5F0] to-[#EFECE4] overflow-hidden select-none ${className}`}
    >
      {/* Subtle architectural grid lines on travertine studio backdrop */}
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full p-4 transition-transform duration-200 group-hover:scale-[1.03]"
        role="img"
        aria-label={`${brand} ${modelCode}`}
      >
        <defs>
          <linearGradient id={`metal-${modelCode}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E5E4E0" />
            <stop offset="50%" stopColor="#B8B5AD" />
            <stop offset="100%" stopColor="#78756E" />
          </linearGradient>
          <linearGradient id={`obsidian-${modelCode}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2E2E32" />
            <stop offset="100%" stopColor="#141417" />
          </linearGradient>
          <linearGradient id={`gold-${modelCode}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22B2BC" />
            <stop offset="50%" stopColor="#00838B" />
            <stop offset="100%" stopColor="#006B72" />
          </linearGradient>
          <radialGradient id={`shadow-${modelCode}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(24,24,27,0.18)" />
            <stop offset="70%" stopColor="rgba(24,24,27,0.05)" />
            <stop offset="100%" stopColor="rgba(24,24,27,0)" />
          </radialGradient>
        </defs>

        {/* Studio Pedestal Shadow */}
        <ellipse
          cx="200"
          cy="258"
          rx="125"
          ry="14"
          fill={`url(#shadow-${modelCode})`}
        />

        {/* Subtle Architectural Calibration Arc */}
        <circle
          cx="200"
          cy="145"
          r="98"
          fill="none"
          stroke="#DFD9CC"
          strokeWidth="0.75"
          strokeDasharray="3 3"
        />

        {type === 'grinder-cordless' && (
          <g>
            {/* Grinding Disc 125mm */}
            <circle
              cx="118"
              cy="125"
              r="54"
              fill={`url(#metal-${modelCode})`}
              stroke="#57534E"
              strokeWidth="1.5"
            />
            <circle
              cx="118"
              cy="125"
              r="38"
              fill="none"
              stroke="#00838B"
              strokeWidth="1"
              strokeDasharray="4 2"
            />
            {/* Safety Guard */}
            <path
              d="M 118 66 A 59 59 0 0 1 175 140 L 145 140 A 30 30 0 0 0 118 95 Z"
              fill={`url(#obsidian-${modelCode})`}
            />
            {/* Gearbox Head */}
            <rect
              x="110"
              y="104"
              width="52"
              height="40"
              rx="6"
              fill={`url(#metal-${modelCode})`}
              stroke="#57534E"
              strokeWidth="1"
            />
            <circle
              cx="118"
              cy="125"
              r="11"
              fill={`url(#gold-${modelCode})`}
            />
            {/* Auxiliary Handle */}
            <path
              d="M 134 104 L 145 60 L 160 63 L 146 104 Z"
              fill={`url(#obsidian-${modelCode})`}
            />
            {/* Main Brushless Motor Body */}
            <rect
              x="156"
              y="108"
              width="125"
              height="36"
              rx="8"
              fill={`url(#obsidian-${modelCode})`}
            />
            {/* Brand Accent Stripe */}
            <rect
              x="166"
              y="114"
              width="86"
              height="14"
              rx="3"
              fill={primaryAccent}
            />
            <text
              x="209"
              y="124"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="8"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              {brand}
            </text>
            {/* Ventilation Louvers */}
            <line x1="258" y1="114" x2="258" y2="138" stroke="#00838B" strokeWidth="2" />
            <line x1="264" y1="114" x2="264" y2="138" stroke="#00838B" strokeWidth="2" />
            <line x1="270" y1="114" x2="270" y2="138" stroke="#00838B" strokeWidth="2" />
            {/* 21V Li-Ion Battery Pack at Rear */}
            <rect
              x="276"
              y="98"
              width="44"
              height="58"
              rx="6"
              fill={`url(#obsidian-${modelCode})`}
              stroke="#00838B"
              strokeWidth="1.2"
            />
            <rect x="283" y="136" width="30" height="12" rx="2" fill={`url(#gold-${modelCode})`} />
            <text
              x="298"
              y="145"
              textAnchor="middle"
              fill="#18181B"
              fontSize="7"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              21V
            </text>
          </g>
        )}

        {type === 'impact-wrench' && (
          <g>
            {/* 1/2" Square Anvil */}
            <rect
              x="105"
              y="96"
              width="20"
              height="18"
              rx="2"
              fill={`url(#metal-${modelCode})`}
              stroke="#57534E"
            />
            {/* Hammer Case Nose */}
            <path
              d="M 125 84 L 165 76 L 165 134 L 125 126 Z"
              fill={`url(#metal-${modelCode})`}
            />
            {/* Main Brushless Housing */}
            <rect
              x="162"
              y="72"
              width="96"
              height="66"
              rx="14"
              fill={`url(#obsidian-${modelCode})`}
            />
            <rect
              x="174"
              y="84"
              width="68"
              height="20"
              rx="4"
              fill={primaryAccent}
            />
            <text
              x="208"
              y="97"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="8.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              {brand} 850N.m
            </text>
            {/* Gold Brushless Ring */}
            <rect
              x="160"
              y="74"
              width="5"
              height="62"
              fill={`url(#gold-${modelCode})`}
            />
            {/* Ergonomic Handle */}
            <path
              d="M 192 136 L 204 208 L 238 208 L 230 136 Z"
              fill={`url(#obsidian-${modelCode})`}
            />
            {/* Trigger */}
            <rect
              x="182"
              y="144"
              width="12"
              height="22"
              rx="3"
              fill={`url(#gold-${modelCode})`}
            />
            {/* Heavy 5.0Ah Battery Base */}
            <rect
              x="174"
              y="204"
              width="86"
              height="38"
              rx="7"
              fill={`url(#obsidian-${modelCode})`}
              stroke="#00838B"
              strokeWidth="1.2"
            />
            <rect
              x="186"
              y="214"
              width="62"
              height="16"
              rx="3"
              fill={`url(#gold-${modelCode})`}
            />
            <text
              x="217"
              y="225"
              textAnchor="middle"
              fill="#18181B"
              fontSize="8"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              21V 5.0Ah
            </text>
          </g>
        )}

        {type === 'rotary-hammer' && (
          <g>
            {/* SDS-Plus Bit & Chuck */}
            <line
              x1="66"
              y1="112"
              x2="116"
              y2="112"
              stroke="#78756E"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <rect
              x="112"
              y="98"
              width="34"
              height="28"
              rx="4"
              fill={`url(#obsidian-${modelCode})`}
            />
            {/* Magnesium Barrel */}
            <rect
              x="146"
              y="92"
              width="58"
              height="40"
              rx="4"
              fill={`url(#metal-${modelCode})`}
            />
            {/* Mode Selector Dial */}
            <circle
              cx="176"
              cy="112"
              r="11"
              fill={`url(#gold-${modelCode})`}
              stroke="#18181B"
              strokeWidth="1.5"
            />
            {/* Front Auxiliary Grip */}
            <rect
              x="152"
              y="132"
              width="16"
              height="64"
              rx="5"
              fill={`url(#obsidian-${modelCode})`}
            />
            {/* Main Motor & Anti-Vibration Housing */}
            <rect
              x="202"
              y="86"
              width="96"
              height="58"
              rx="10"
              fill={`url(#obsidian-${modelCode})`}
            />
            <rect
              x="214"
              y="96"
              width="72"
              height="18"
              rx="3"
              fill={primaryAccent}
            />
            <text
              x="250"
              y="108"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="8"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              {brand} SDS+
            </text>
            {/* D-Handle Rear */}
            <path
              d="M 270 142 L 270 212 L 302 212 L 302 88 L 284 88"
              fill="none"
              stroke="#18181B"
              strokeWidth="18"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="212"
              y="144"
              width="38"
              height="52"
              rx="6"
              fill={`url(#gold-${modelCode})`}
            />
          </g>
        )}

        {(type === 'cordless-drill' || type === 'impact-driver') && (
          <g>
            {/* 13mm Keyless Metal Chuck */}
            <polygon
              points="112,102 134,94 134,122 112,114"
              fill={`url(#metal-${modelCode})`}
            />
            <rect
              x="134"
              y="90"
              width="28"
              height="36"
              rx="3"
              fill={`url(#obsidian-${modelCode})`}
              stroke="#00838B"
              strokeWidth="1"
            />
            {/* Torque Ring Numerals */}
            <rect
              x="162"
              y="88"
              width="16"
              height="40"
              fill={`url(#gold-${modelCode})`}
            />
            {/* Compact Drill Body */}
            <rect
              x="178"
              y="84"
              width="86"
              height="48"
              rx="12"
              fill={`url(#obsidian-${modelCode})`}
            />
            <rect
              x="188"
              y="94"
              width="62"
              height="16"
              rx="3"
              fill={primaryAccent}
            />
            <text
              x="219"
              y="105"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="8"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              {brand}
            </text>
            {/* Handle */}
            <path
              d="M 204 130 L 214 202 L 244 202 L 238 130 Z"
              fill={`url(#obsidian-${modelCode})`}
            />
            <rect
              x="194"
              y="138"
              width="10"
              height="20"
              rx="3"
              fill={`url(#gold-${modelCode})`}
            />
            {/* Battery Pack */}
            <rect
              x="190"
              y="200"
              width="74"
              height="34"
              rx="6"
              fill={`url(#obsidian-${modelCode})`}
              stroke="#00838B"
              strokeWidth="1.2"
            />
            <rect
              x="202"
              y="210"
              width="50"
              height="14"
              rx="2"
              fill={`url(#gold-${modelCode})`}
            />
          </g>
        )}

        {type === 'tool-kit' && (
          <g>
            {/* Open Luxury Engineering Armor Case */}
            <rect
              x="86"
              y="64"
              width="228"
              height="166"
              rx="12"
              fill={`url(#obsidian-${modelCode})`}
              stroke="#00838B"
              strokeWidth="1.5"
            />
            <rect
              x="98"
              y="76"
              width="204"
              height="142"
              rx="6"
              fill="#232329"
            />
            {/* Chrome-Vanadium Sockets Row */}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <rect
                key={i}
                x={110 + i * 23}
                y="88"
                width="16"
                height="26"
                rx="3"
                fill={`url(#metal-${modelCode})`}
              />
            ))}
            {/* Ratchet Handles in Gold & Chrome */}
            <rect
              x="112"
              y="128"
              width="115"
              height="12"
              rx="4"
              fill={`url(#metal-${modelCode})`}
            />
            <rect
              x="185"
              y="125"
              width="44"
              height="18"
              rx="5"
              fill={primaryAccent}
            />
            <rect
              x="112"
              y="156"
              width="88"
              height="10"
              rx="3"
              fill={`url(#gold-${modelCode})`}
            />
            {/* Center Brand Plate */}
            <rect
              x="216"
              y="152"
              width="74"
              height="52"
              rx="6"
              fill={`url(#gold-${modelCode})`}
            />
            <text
              x="253"
              y="176"
              textAnchor="middle"
              fill="#18181B"
              fontSize="10"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              {brand}
            </text>
            <text
              x="253"
              y="192"
              textAnchor="middle"
              fill="#18181B"
              fontSize="8"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
            >
              108 PCS Cr-V
            </text>
          </g>
        )}

        {type === 'grinder-heavy' && (
          <g>
            {/* Large 180mm Industrial Disc */}
            <circle
              cx="112"
              cy="142"
              r="64"
              fill={`url(#metal-${modelCode})`}
              stroke="#57534E"
              strokeWidth="2"
            />
            <circle
              cx="112"
              cy="142"
              r="42"
              fill="none"
              stroke={primaryAccent}
              strokeWidth="1.5"
              strokeDasharray="6 3"
            />
            <circle
              cx="112"
              cy="142"
              r="14"
              fill={`url(#gold-${modelCode})`}
            />
            {/* Heavy Gearbox & 2200W Body */}
            <rect
              x="118"
              y="116"
              width="165"
              height="48"
              rx="10"
              fill={`url(#obsidian-${modelCode})`}
            />
            <rect
              x="156"
              y="126"
              width="95"
              height="22"
              rx="4"
              fill={primaryAccent}
            />
            <text
              x="203"
              y="140"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="9"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              {brand} 2200W
            </text>
            {/* Rear Trigger Handle */}
            <path
              d="M 282 124 L 328 124 L 328 158 L 282 158 Z"
              fill={`url(#gold-${modelCode})`}
            />
          </g>
        )}

        {type === 'fasteners-box' && (
          <g>
            {/* Organizer Box */}
            <rect
              x="92"
              y="70"
              width="216"
              height="156"
              rx="10"
              fill={`url(#obsidian-${modelCode})`}
              stroke="#00838B"
              strokeWidth="1.5"
            />
            {/* Gold Galvanized Screws Compartments */}
            {[0, 1, 2].map((row) =>
              [0, 1, 2].map((col) => (
                <g key={`${row}-${col}`}>
                  <rect
                    x={106 + col * 64}
                    y={84 + row * 44}
                    width="56"
                    height="36"
                    rx="4"
                    fill="#27272A"
                    stroke="#3F3F46"
                  />
                  <line
                    x1={116 + col * 64}
                    y1={96 + row * 44}
                    x2={150 + col * 64}
                    y2={96 + row * 44}
                    stroke={secondaryAccent}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <line
                    x1={116 + col * 64}
                    y1={108 + row * 44}
                    x2={144 + col * 64}
                    y2={108 + row * 44}
                    stroke="#D4D4D8"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </g>
              ))
            )}
          </g>
        )}

        {/* Bottom Technical Engraving */}
        <text
          x="200"
          y="284"
          textAnchor="middle"
          fill="#8A8270"
          fontSize="10"
          fontWeight="600"
          fontFamily="JetBrains Mono, Readex Pro, sans-serif"
          letterSpacing="0.08em"
        >
          {brand} · {modelCode}
        </text>
      </svg>
    </div>
  );
};
