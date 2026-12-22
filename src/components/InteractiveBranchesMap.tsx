import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Clock,
  Compass,
  ExternalLink,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { BranchInfo, Language } from '../types/catalog';
import {
  estimateGovernorateDispatch,
  GovernorateLogisticsInfo,
  SYRIAN_GOVERNORATES_LOGISTICS,
} from '../utils/catalogLogic';

interface InteractiveBranchesMapProps {
  branches: BranchInfo[];
  selectedBranch: BranchInfo;
  onSelectBranch: (branch: BranchInfo) => void;
  lang: Language;
  compact?: boolean;
  /** Optional shipment route drawn over the map: from one branch to another. */
  route?: { fromId: 'sarmada' | 'aleppo' | 'tartus'; toId: 'sarmada' | 'aleppo' | 'tartus'; progress: number };
  /** Map only: hides the header and the dispatch panel (used on tracking). */
  mapOnly?: boolean;
}

const BRANCH_COORDS: Record<
  'sarmada' | 'aleppo' | 'tartus',
  { x: number; y: number; code: string; labelDx: number; labelDy: number }
> = {
  sarmada: { x: 206, y: 178, code: 'HQ-01', labelDx: -48, labelDy: -26 },
  aleppo: { x: 254, y: 168, code: 'BR-02', labelDx: 48, labelDy: -26 },
  tartus: { x: 142, y: 297, code: 'BR-03', labelDx: -56, labelDy: 4 },
};

const GOVERNORATE_LABEL_OFFSETS: Record<
  string,
  { dx: number; dy: number; anchor: 'start' | 'middle' | 'end' }
> = {
  latakia: { dx: -10, dy: 4, anchor: 'end' },
  hama: { dx: 12, dy: 4, anchor: 'start' },
  homs: { dx: 12, dy: 4, anchor: 'start' },
  damascus: { dx: -10, dy: -4, anchor: 'end' },
  'rif-dimashq': { dx: 12, dy: 4, anchor: 'start' },
  quneitra: { dx: -10, dy: 4, anchor: 'end' },
  daraa: { dx: -10, dy: 14, anchor: 'end' },
  suwayda: { dx: 12, dy: 14, anchor: 'start' },
  raqqa: { dx: 0, dy: -11, anchor: 'middle' },
  'deir-ez-zor': { dx: 10, dy: -10, anchor: 'start' },
  hasakah: { dx: 0, dy: -11, anchor: 'middle' },
};

export const InteractiveBranchesMap: React.FC<InteractiveBranchesMapProps> = ({
  branches,
  selectedBranch,
  onSelectBranch,
  lang,
  compact = false,
  route,
  mapOnly = false,
}) => {
  const isAr = lang === 'ar';
  const [selectedGovId, setSelectedGovId] = useState<string>('idlib-sarmada');
  const [hoveredBranchId, setHoveredBranchId] = useState<string | null>(null);

  const activeBranch = useMemo(() => {
    return (
      branches.find((b) => b.id === selectedBranch.id) ||
      branches[0]
    );
  }, [branches, selectedBranch]);

  const dispatchResult = useMemo(
    () => estimateGovernorateDispatch(selectedGovId, branches),
    [selectedGovId, branches]
  );

  const handleSelectBranchNode = (branch: BranchInfo) => {
    onSelectBranch(branch);
    if (branch.id === 'sarmada') setSelectedGovId('idlib-sarmada');
    if (branch.id === 'aleppo') setSelectedGovId('aleppo');
    if (branch.id === 'tartus') setSelectedGovId('tartus');
  };

  const handleSelectGov = (gov: GovernorateLogisticsInfo) => {
    setSelectedGovId(gov.id);
    const linkedBranch = branches.find((b) => b.id === gov.nearestBranchId);
    if (linkedBranch) {
      onSelectBranch(linkedBranch);
    }
  };

  const activeBranchCoord =
    BRANCH_COORDS[activeBranch.id as 'sarmada' | 'aleppo' | 'tartus'] ||
    BRANCH_COORDS.sarmada;

  const isSelectedGovDirectBranch =
    selectedGovId === 'idlib-sarmada' ||
    selectedGovId === 'aleppo' ||
    selectedGovId === 'tartus';

  return (
    <div
      className={`rounded-3xl border border-[#E6E1D6] bg-white overflow-hidden shadow-sm ${
        compact ? '' : 'shadow-md'
      }`}
      data-testid="interactive-branches-map"
    >
      {/* Top Interactive Header Strip */}
      {!mapOnly && (
      <div className="px-6 sm:px-8 py-5 bg-[#18181B] text-[#FAF9F5] border-b border-[#00838B]/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono-tabular uppercase tracking-widest text-[#22B2BC] font-bold flex items-center gap-1.5 mb-1">
            <Compass className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? 'خريطة سوريا الكاملة وشبكة فروع شركة دُسُر التفاعلية'
                : 'FULL SYRIA LOGISTICS MAP & INTERACTIVE DUSSUR BRANCHES'}
            </span>
          </span>
          <h3 className="text-lg sm:text-xl font-bold text-[#FAF9F5]">
            {isAr
              ? 'خريطة الجمهورية العربية السورية الكاملة (14 محافظة · 3 فروع رسمية مثبتة)'
              : 'Complete Map of Syria (All 14 Governorates · 3 Fixed Official Branches)'}
          </h3>
        </div>

        {/* Quick 3 Fixed Branch Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {branches.map((branch) => {
            const isSelected = activeBranch.id === branch.id;
            return (
              <button
                key={branch.id}
                type="button"
                data-testid={`map-branch-btn-${branch.id}`}
                onClick={() => handleSelectBranchNode(branch)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-[#00838B] text-white shadow-md scale-[1.02]'
                    : 'bg-white/10 text-[#FAF9F5] hover:bg-white/20 border border-white/15'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>
                  {branch.id === 'sarmada'
                    ? isAr
                      ? 'سرمدا (المقر)'
                      : 'Sarmada (HQ)'
                    : branch.id === 'aleppo'
                      ? isAr
                        ? 'فرع حلب'
                        : 'Aleppo'
                      : isAr
                        ? 'فرع طرطوس'
                        : 'Tartus'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      )}
      {/* Main Interactive Map + Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Interactive Full Syria Vector Map (7 cols) */}
        <div className={`${mapOnly ? 'lg:col-span-12' : 'lg:col-span-7'} relative bg-[#0F1316] p-5 sm:p-7 flex flex-col justify-between min-h-[460px] overflow-hidden`}>
          {/* Topographic Grid Backdrop */}
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(#00838B 1px, transparent 1px), linear-gradient(to right, rgba(0,131,139,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,131,139,0.14) 1px, transparent 1px)',
              backgroundSize: '28px 28px, 56px 56px, 56px 56px',
            }}
          />

          {/* Map Telemetry Legend */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tabular text-[#D6CEBF] mb-3">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00838B] ring-2 ring-[#22B2BC]/60 inline-block" />
                {isAr ? 'فرع رسمي مثبت (3 فروع)' : 'Fixed Official Branch (3)'}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#4DD0D9] inline-block" />
                {isAr ? 'محافظة سورية مخدّمة (14)' : 'Syrian Governorate (14)'}
              </span>
            </div>
            <span className="text-[#4DD0D9] font-semibold">
              32.3°N–37.3°N · 35.6°E–42.4°E
            </span>
          </div>

          {/* Complete Geographically Accurate SVG Map of Syria */}
          <div className="relative z-10 w-full flex-1 flex items-center justify-center">
            <svg
              viewBox="0 0 760 580"
              direction="ltr"
              className="w-full h-auto max-h-[440px] select-none"
              role="img"
              aria-label={
                isAr
                  ? 'خريطة الجمهورية العربية السورية الكاملة وفروع شركة دُسُر المثبتة في سرمدا وحلب وطرطوس'
                  : 'Complete interactive map of Syria with fixed Dussur branches in Sarmada, Aleppo, and Tartus'
              }
            >
              <defs>
                <linearGradient
                  id="syriaFullLandGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#1B2A2E" />
                  <stop offset="55%" stopColor="#162124" />
                  <stop offset="100%" stopColor="#12181C" />
                </linearGradient>
                <linearGradient
                  id="medSeaGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#00838B" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#00838B" stopOpacity="0.03" />
                </linearGradient>
                <linearGradient
                  id="corridorTealGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#00838B" />
                  <stop offset="100%" stopColor="#4DD0D9" />
                </linearGradient>
                <filter
                  id="tealGlow"
                  x="-35%"
                  y="-35%"
                  width="170%"
                  height="170%"
                >
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Mediterranean Sea Western Basin */}
              <path
                d="M 16 140 L 146 198 L 130 239 L 144 253 L 146 270 L 141 297 L 148 321 L 122 410 L 16 410 Z"
                fill="url(#medSeaGrad)"
              />
              <text
                x="62"
                y="265"
                textAnchor="middle"
                fill="#4DD0D9"
                fillOpacity="0.55"
                fontSize="10"
                fontWeight="600"
              >
                {isAr ? 'البحر المتوسط' : 'Mediterranean'}
              </text>

              {/* Neighboring Border Context Labels */}
              <text
                x="410"
                y="62"
                textAnchor="middle"
                fill="#78888C"
                fillOpacity="0.6"
                fontSize="10"
                fontWeight="600"
              >
                {isAr ? 'تركيا · TURKEY' : 'TURKEY'}
              </text>
              <text
                x="635"
                y="310"
                textAnchor="middle"
                fill="#78888C"
                fillOpacity="0.6"
                fontSize="10"
                fontWeight="600"
              >
                {isAr ? 'العراق · IRAQ' : 'IRAQ'}
              </text>
              <text
                x="355"
                y="525"
                textAnchor="middle"
                fill="#78888C"
                fillOpacity="0.6"
                fontSize="10"
                fontWeight="600"
              >
                {isAr ? 'الأردن · JORDAN' : 'JORDAN'}
              </text>
              <text
                x="118"
                y="374"
                textAnchor="middle"
                fill="#78888C"
                fillOpacity="0.6"
                fontSize="9"
                fontWeight="600"
              >
                {isAr ? 'لبنان' : 'Lebanon'}
              </text>

              {/* Compass Rose Top-Right */}
              <g transform="translate(692, 495)" opacity="0.55">
                <circle
                  cx="0"
                  cy="0"
                  r="20"
                  fill="none"
                  stroke="#00838B"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                <path d="M 0 -15 L 4 -3 L 0 -6 L -4 -3 Z" fill="#4DD0D9" />
                <path d="M 0 15 L 3 4 L 0 7 L -3 4 Z" fill="#78888C" />
                <line
                  x1="-12"
                  y1="0"
                  x2="12"
                  y2="0"
                  stroke="#00838B"
                  strokeWidth="0.8"
                />
                <text
                  x="0"
                  y="-24"
                  textAnchor="middle"
                  fill="#4DD0D9"
                  fontSize="9"
                  fontWeight="700"
                >
                  N
                </text>
              </g>

              {/* Complete Syrian Arab Republic Silhouette (Accurate National Borders including Golan & Al-Hasakah) */}
              <motion.path
                d="M 144 201 L 130 239 L 144 253 L 146 270 L 141 297 L 148 321 L 195 334 L 191 369 L 152 406 L 138 433 L 122 447 L 122 487 L 124 499 L 155 512 L 218 533 L 377 436 L 555 339 L 574 229 L 642 120 L 668 92 L 653 74 L 574 96 L 481 116 L 391 130 L 341 112 L 314 119 L 236 135 L 206 122 L 197 171 L 206 176 L 177 199 Z"
                fill="url(#syriaFullLandGrad)"
                stroke="#00838B"
                strokeWidth="2.4"
                strokeLinejoin="round"
                initial={{ pathLength: 0.4, opacity: 0.5 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
              />

              {/* Internal Administrative Borders of all 14 Syrian Governorates */}
              <g
                fill="none"
                stroke="#00838B"
                strokeOpacity="0.34"
                strokeWidth="1.05"
                strokeDasharray="3 3"
              >
                {/* Latakia / Idlib / Hama */}
                <path d="M 177 199 L 176 268 L 146 270" />
                {/* Tartus / Homs */}
                <path d="M 176 268 L 182 329" />
                {/* Idlib / Aleppo / Hama */}
                <path d="M 206 176 L 228 192 L 234 228 L 176 232" />
                {/* Aleppo / Raqqa */}
                <path d="M 234 228 L 325 225 L 341 112" />
                {/* Hama / Homs */}
                <path d="M 178 294 L 258 294 L 316 266 L 325 225" />
                {/* Homs / Rif Dimashq */}
                <path d="M 191 369 L 265 368 L 377 436" />
                {/* Homs / Deir ez-Zor */}
                <path d="M 316 266 L 410 285 L 435 404" />
                {/* Raqqa / Hasakah & Deir ez-Zor */}
                <path d="M 448 121 L 444 218 L 410 285" />
                <path d="M 444 218 L 574 229" />
                {/* Quneitra / Daraa / Suwayda */}
                <path d="M 138 433 L 150 448 L 146 498" />
                <path d="M 150 448 L 182 454 L 180 520" />
                <path d="M 182 454 L 236 462 L 245 516" />
              </g>

              {/* Euphrates River & Lake Assad */}
              <path
                d="M 314 119 Q 332 158 345 182 Q 368 196 395 199 Q 442 215 487 256 Q 524 296 555 339"
                fill="none"
                stroke="#4DD0D9"
                strokeOpacity="0.45"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <ellipse
                cx="349"
                cy="184"
                rx="13"
                ry="5"
                transform="rotate(24 349 184)"
                fill="#00838B"
                fillOpacity="0.55"
              />

              {/* Fixed Dussur Backbone Corridors connecting Sarmada HQ <-> Aleppo <-> Tartus */}
              <g
                stroke="#00838B"
                strokeOpacity="0.55"
                strokeWidth="1.9"
                strokeDasharray="5 5"
              >
                <line
                  x1={BRANCH_COORDS.sarmada.x}
                  y1={BRANCH_COORDS.sarmada.y}
                  x2={BRANCH_COORDS.aleppo.x}
                  y2={BRANCH_COORDS.aleppo.y}
                />
                <line
                  x1={BRANCH_COORDS.sarmada.x}
                  y1={BRANCH_COORDS.sarmada.y}
                  x2={BRANCH_COORDS.tartus.x}
                  y2={BRANCH_COORDS.tartus.y}
                />
                <line
                  x1={BRANCH_COORDS.aleppo.x}
                  y1={BRANCH_COORDS.aleppo.y}
                  x2={BRANCH_COORDS.tartus.x}
                  y2={BRANCH_COORDS.tartus.y}
                />
              </g>

              {/* Active Animated Logistics Line from Assigned Branch to Selected Governorate */}
              {!isSelectedGovDirectBranch && (
                <motion.line
                  key={`corridor-${selectedGovId}`}
                  x1={
                    BRANCH_COORDS[dispatchResult.governorate.nearestBranchId].x
                  }
                  y1={
                    BRANCH_COORDS[dispatchResult.governorate.nearestBranchId].y
                  }
                  x2={dispatchResult.governorate.svgX}
                  y2={dispatchResult.governorate.svgY}
                  stroke="url(#corridorTealGrad)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.2 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.65, ease: 'easeOut' }}
                  filter="url(#tealGlow)"
                />
              )}

              {/* All Other 11 Syrian Governorates (Interactive Clickable Nodes) */}
              {SYRIAN_GOVERNORATES_LOGISTICS.filter(
                (g) =>
                  g.id !== 'idlib-sarmada' &&
                  g.id !== 'aleppo' &&
                  g.id !== 'tartus'
              ).map((gov) => {
                const isSelected = selectedGovId === gov.id;
                const offset = GOVERNORATE_LABEL_OFFSETS[gov.id] || {
                  dx: 0,
                  dy: 16,
                  anchor: 'middle',
                };
                const shortNameAr = gov.nameAr.split('·')[0].trim();
                const shortNameEn = gov.nameEn.split('·')[0].trim();

                return (
                  <g
                    key={gov.id}
                    className="cursor-pointer group"
                    onClick={() => handleSelectGov(gov)}
                  >
                    {isSelected && (
                      <motion.circle
                        cx={gov.svgX}
                        cy={gov.svgY}
                        r={15}
                        fill="none"
                        stroke="#4DD0D9"
                        strokeWidth="1.8"
                        initial={{ scale: 0.7, opacity: 0.9 }}
                        animate={{ scale: 1.5, opacity: 0 }}
                        transition={{ repeat: Infinity, duration: 1.8 }}
                      />
                    )}
                    <circle
                      cx={gov.svgX}
                      cy={gov.svgY}
                      r={isSelected ? 6.5 : 4.6}
                      fill={isSelected ? '#4DD0D9' : '#00838B'}
                      stroke="#FAF9F5"
                      strokeWidth={isSelected ? 2 : 1.2}
                    />
                    <text
                      x={gov.svgX + offset.dx}
                      y={gov.svgY + offset.dy}
                      textAnchor={offset.anchor}
                      fill={isSelected ? '#4DD0D9' : '#E2ECEE'}
                      stroke="#0F1316"
                      strokeWidth="3.2"
                      paintOrder="stroke"
                      fontSize={isSelected ? '11.5' : '10.5'}
                      fontWeight={isSelected ? '700' : '600'}
                    >
                      {isAr ? shortNameAr : shortNameEn}
                    </text>
                  </g>
                );
              })}

              {/* 3 Fixed Official Dussur Branch Pins (Sarmada HQ, Aleppo, Tartus) */}
              {branches.map((branch) => {
                const coord =
                  BRANCH_COORDS[branch.id as 'sarmada' | 'aleppo' | 'tartus'];
                if (!coord) return null;
                const isSelected = activeBranch.id === branch.id;
                const isHovered = hoveredBranchId === branch.id;

                const pinTitle =
                  branch.id === 'sarmada'
                    ? isAr
                      ? 'سرمدا (المقر)'
                      : 'Sarmada HQ'
                    : branch.id === 'aleppo'
                      ? isAr
                        ? 'فرع حلب'
                        : 'Aleppo'
                      : isAr
                        ? 'فرع طرطوس'
                        : 'Tartus';

                const badgeX = coord.x + coord.labelDx;
                const badgeY = coord.y + coord.labelDy;

                return (
                  <g
                    key={branch.id}
                    className="cursor-pointer"
                    onClick={() => handleSelectBranchNode(branch)}
                    onMouseEnter={() => setHoveredBranchId(branch.id)}
                    onMouseLeave={() => setHoveredBranchId(null)}
                    data-testid={`svg-branch-node-${branch.id}`}
                  >
                    {/* Pulsing Radar Ring */}
                    <motion.circle
                      cx={coord.x}
                      cy={coord.y}
                      r={isSelected ? 20 : 14}
                      fill="none"
                      stroke={isSelected ? '#4DD0D9' : '#00838B'}
                      strokeWidth="1.8"
                      initial={{ scale: 0.8, opacity: 0.85 }}
                      animate={{ scale: 1.65, opacity: 0 }}
                      transition={{
                        repeat: Infinity,
                        duration: isSelected ? 1.7 : 2.5,
                        ease: 'easeOut',
                      }}
                    />

                    {/* Subtle Leader Line to Badge */}
                    <line
                      x1={coord.x}
                      y1={coord.y}
                      x2={badgeX}
                      y2={badgeY + (coord.labelDy < 0 ? 10 : 0)}
                      stroke={isSelected ? '#4DD0D9' : '#00838B'}
                      strokeWidth="1"
                      strokeOpacity="0.8"
                    />

                    {/* Outer Ring */}
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r={isSelected || isHovered ? 10.5 : 8.5}
                      fill={isSelected ? '#00838B' : '#18181B'}
                      stroke={isSelected ? '#FAF9F5' : '#4DD0D9'}
                      strokeWidth="2.5"
                      filter={isSelected ? 'url(#tealGlow)' : undefined}
                    />
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r="3.2"
                      fill="#FFFFFF"
                    />

                    {/* Branch Label Pill */}
                    <g transform={`translate(${badgeX}, ${badgeY})`}>
                      <rect
                        x="-46"
                        y="-11"
                        width="92"
                        height="22"
                        rx="6"
                        fill={isSelected ? '#00838B' : '#18181B'}
                        fillOpacity="0.96"
                        stroke={isSelected ? '#4DD0D9' : '#00838B'}
                        strokeWidth={isSelected ? '1.6' : '1.1'}
                      />
                      <text
                        x="0"
                        y="3.5"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="10.5"
                        fontWeight="700"
                      >
                        {pinTitle}
                      </text>
                    </g>
                  </g>
                );
              })}
              {route && BRANCH_COORDS[route.fromId] && BRANCH_COORDS[route.toId] && route.fromId === route.toId && (
                <g data-testid="shipment-route">
                  <circle cx={BRANCH_COORDS[route.toId].x} cy={BRANCH_COORDS[route.toId].y} r="16" fill="#C9A227" opacity="0.25" />
                  <circle cx={BRANCH_COORDS[route.toId].x} cy={BRANCH_COORDS[route.toId].y} r="5" fill="#C9A227" />
                </g>
              )}
              {route && BRANCH_COORDS[route.fromId] && BRANCH_COORDS[route.toId] && route.fromId !== route.toId && (() => {
                const a = BRANCH_COORDS[route.fromId];
                const b = BRANCH_COORDS[route.toId];
                const cx = (a.x + b.x) / 2;
                const cy = Math.min(a.y, b.y) - 70;
                const t = Math.max(0, Math.min(1, route.progress));
                const px = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cx + t * t * b.x;
                const py = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cy + t * t * b.y;
                const d = `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`;
                return (
                  <g data-testid="shipment-route">
                    <path d={d} fill="none" stroke="#22B2BC" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 6" />
                    <path d={d} fill="none" stroke="#C9A227" strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray={`${t} 1`} />
                    <circle cx={px} cy={py} r="9" fill="#C9A227" opacity="0.25" />
                    <circle cx={px} cy={py} r="4" fill="#C9A227" />
                  </g>
                );
              })()}
            </svg>
          </div>

          {/* All 14 Syrian Governorates Quick Selector */}
          <div className="relative z-10 mt-3 pt-3 border-t border-white/10">
            <p className="text-[11px] text-[#A8B5B8] mb-2">
              {isAr
                ? 'اختر أي محافظة من خريطة سوريا (14 محافظة) لحساب أقرب فرع وتوقيت التوريد:'
                : 'Select any of the 14 Syrian governorates to calculate nearest hub & dispatch ETA:'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SYRIAN_GOVERNORATES_LOGISTICS.map((gov) => {
                const active = selectedGovId === gov.id;
                const isOfficialHub =
                  gov.id === 'idlib-sarmada' ||
                  gov.id === 'aleppo' ||
                  gov.id === 'tartus';
                return (
                  <button
                    key={gov.id}
                    type="button"
                    onClick={() => handleSelectGov(gov)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      active
                        ? 'bg-[#00838B] text-white shadow-xs'
                        : isOfficialHub
                          ? 'bg-[#00838B]/20 text-[#4DD0D9] hover:bg-[#00838B]/35 border border-[#00838B]/45'
                          : 'bg-white/8 text-[#D6E2E3] hover:bg-white/16 border border-white/10'
                    }`}
                  >
                    {isAr
                      ? gov.nameAr.split('·')[0].trim()
                      : gov.nameEn.split('·')[0].trim()}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Interactive Branch & Dispatch Details Inspector (5 cols) */}
        {!mapOnly && (
        <div className="lg:col-span-5 p-6 sm:p-8 bg-[#FAF9F5] flex flex-col justify-between gap-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeBranch.id}-${selectedGovId}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="space-y-5"
            >
              {/* Active Branch Badge & Title */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-mono-tabular uppercase tracking-wider font-bold text-[#00838B] bg-[#00838B]/10 px-2.5 py-1 rounded-md border border-[#00838B]/30">
                    {isAr ? activeBranch.badgeAr : activeBranch.badgeEn}
                  </span>
                  <span className="text-xs font-mono-tabular text-[#78716C]">
                    {activeBranchCoord.code}
                  </span>
                </div>

                <h4 className="text-xl font-bold text-[#18181B]">
                  {isAr ? activeBranch.cityAr : activeBranch.cityEn}
                </h4>
                <p className="text-xs text-[#57534E] leading-relaxed mt-1.5">
                  {isAr ? activeBranch.addressAr : activeBranch.addressEn}
                </p>
              </div>

              {/* Logistics Dispatch Estimation Box */}
              <div className="p-4 rounded-2xl bg-white border border-[#00838B]/35 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#18181B] flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-[#00838B]" />
                    <span>
                      {isAr ? 'تغطية الشحن للمحافظة المختارة' : 'Selected Governorate Dispatch'}
                    </span>
                  </span>
                  <span className="font-mono-tabular text-[11px] text-[#00838B] font-bold">
                    {dispatchResult.governorate.distanceKm === 0
                      ? isAr
                        ? 'فرع مباشر'
                        : 'Direct Hub'
                      : `${dispatchResult.governorate.distanceKm} km`}
                  </span>
                </div>

                <p className="text-xs font-semibold text-[#18181B]">
                  {isAr
                    ? dispatchResult.governorate.nameAr
                    : dispatchResult.governorate.nameEn}
                </p>
                <p className="text-xs text-[#57534E]">
                  {isAr
                    ? dispatchResult.governorate.etaAr
                    : dispatchResult.governorate.etaEn}
                </p>
                <p className="text-[11px] text-[#006B72] font-medium">
                  {isAr
                    ? dispatchResult.governorate.dispatchTypeAr
                    : dispatchResult.governorate.dispatchTypeEn}
                </p>
              </div>

              {/* Direct Contact & Working Hours */}
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between py-2 border-b border-[#E6E1D6]">
                  <span className="text-[#78716C] flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#00838B]" />
                    {isAr ? 'الهاتف المباشر' : 'Direct Phone'}
                  </span>
                  <a
                    href={`tel:${activeBranch.phone.replace(/\s+/g, '')}`}
                    dir="ltr"
                    className="font-mono-tabular font-bold text-[#18181B] hover:text-[#00838B]"
                  >
                    {activeBranch.phone}
                  </a>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-[#E6E1D6]">
                  <span className="text-[#78716C] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#00838B]" />
                    {isAr ? 'ساعات الدوام' : 'Business Hours'}
                  </span>
                  <span className="font-medium text-[#18181B] text-end">
                    {isAr ? activeBranch.hoursAr : activeBranch.hoursEn}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2">
                  <span className="text-[#78716C] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#00838B]" />
                    {isAr ? 'خدمات الفرع' : 'Hub Services'}
                  </span>
                  <span className="font-semibold text-[#18181B]">
                    {isAr
                      ? 'جملة (-15% / -20%) · تجزئة · صيانة'
                      : 'B2B (-15%/-20%) · Retail · QC'}
                  </span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[#E6E1D6]">
            <a
              href={`https://wa.me/${activeBranch.whatsapp}?text=${encodeURIComponent(
                isAr
                  ? `مرحباً ${activeBranch.cityAr}، أرغب بالتنسيق بخصوص توريد معدات إلى ${dispatchResult.governorate.nameAr}.`
                  : `Hello ${activeBranch.cityEn}, I would like to coordinate equipment dispatch to ${dispatchResult.governorate.nameEn}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 px-4 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] font-bold text-xs flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{isAr ? 'تواصل مع الفرع (واتساب)' : 'WhatsApp Branch'}</span>
            </a>

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                `${activeBranch.cityEn}, ${activeBranch.addressEn}, Syria`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 px-4 rounded-xl bg-white text-[#18181B] border border-[#D6CEBF] hover:border-[#00838B] font-bold text-xs flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Navigation className="w-3.5 h-3.5 text-[#00838B]" />
              <span>{isAr ? 'خرائط Google' : 'Google Maps'}</span>
              <ExternalLink className="w-3 h-3 opacity-70" />
            </a>
          </div>
        </div>
        )}
      </div>
    </div>
  );
};
