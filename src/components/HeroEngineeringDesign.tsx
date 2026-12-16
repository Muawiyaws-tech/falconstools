import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Compass,
  Cpu,
  MapPin,
  Mouse,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { BrandId, Language, PageId } from '../types/catalog';
import { computeMouseTiltTransform } from '../utils/catalogLogic';

interface HeroEngineeringDesignProps {
  lang: Language;
  branchesCount: number;
  onNavigate: (page: PageId) => void;
  onSelectBrandCatalog: (brand: BrandId) => void;
}

type DesignSlideId = 'crest' | 'engineering' | 'network';

export const HeroEngineeringDesign: React.FC<HeroEngineeringDesignProps> = ({
  lang,
  branchesCount,
  onNavigate,
  onSelectBrandCatalog,
}) => {
  const isAr = lang === 'ar';
  const [activeDesign, setActiveDesign] = useState<DesignSlideId>('crest');
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({
    rotateX: 0,
    rotateY: 0,
    spotlightX: 50,
    spotlightY: 50,
  });

  const designTabs: {
    id: DesignSlideId;
    labelAr: string;
    labelEn: string;
    code: string;
  }[] = [
    {
      id: 'crest',
      labelAr: 'الهوية المعمارية',
      labelEn: 'Architectural Crest',
      code: '01',
    },
    {
      id: 'engineering',
      labelAr: 'هندسة المحركات',
      labelEn: 'Core Engineering',
      code: '02',
    },
    {
      id: 'network',
      labelAr: 'الربط اللوجستي',
      labelEn: 'Logistics Matrix',
      code: '03',
    },
  ];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;
    setTilt(computeMouseTiltTransform(normX, normY, 6));
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, spotlightX: 50, spotlightY: 50 });
  };

  return (
    <motion.div
      ref={cardRef}
      data-testid="hero-engineering-design"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{
        rotateX: tilt.rotateX,
        rotateY: tilt.rotateY,
      }}
      transition={{ type: 'spring', stiffness: 170, damping: 22 }}
      style={{ transformPerspective: 1000 }}
      className="relative h-full flex flex-col justify-between rounded-3xl overflow-hidden border border-[#00838B]/45 bg-[#121214] text-[#FAF9F5] shadow-2xl"
    >
      {/* Dynamic Cursor-Following Matte Gold Spotlight & Architectural Grid Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30 transition-opacity duration-300"
        style={{
          backgroundImage: `radial-gradient(380px circle at ${tilt.spotlightX}% ${tilt.spotlightY}%, rgba(0,131,139, 0.42), transparent 68%), linear-gradient(to right, rgba(0,131,139, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,131,139, 0.08) 1px, transparent 1px)`,
          backgroundSize: '100% 100%, 28px 28px, 28px 28px',
        }}
      />

      {/* Top Architectural Header Bar */}
      <div className="relative z-10 px-6 py-4 border-b border-[#00838B]/25 bg-[#18181B]/90 backdrop-blur-md space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00838B] animate-pulse shrink-0" />
            <span className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#00838B] font-bold">
              {isAr
                ? 'التصميم الهندسي التفاعلي · 3D INTERACTIVE MONOGRAM'
                : 'DUSSUR 3D INTERACTIVE MONOGRAM'}
            </span>
          </div>
          <span className="text-[10px] font-mono-tabular text-[#D6CEBF] px-2 py-0.5 rounded-md bg-white/5 border border-[#00838B]/25 shrink-0 inline-flex items-center gap-1">
            <Mouse className="w-3 h-3 text-[#00838B]" />
            <span>3D TILT</span>
          </span>
        </div>

        {/* 3-Mode Interactive Design Switcher (Full-Width 3-Column Grid — Zero Clipping) */}
        <div
          className="grid grid-cols-3 gap-1.5 bg-white/5 p-1 rounded-xl border border-[#00838B]/25"
          role="tablist"
          aria-label={isAr ? 'أطوار التصميم الهندسي' : 'Engineering design modes'}
        >
          {designTabs.map((tab) => {
            const isActive = activeDesign === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveDesign(tab.id)}
                className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-all text-center truncate ${
                  isActive
                    ? 'bg-[#00838B] text-white font-bold shadow-xs'
                    : 'text-[#D6CEBF] hover:text-white'
                }`}
              >
                <span className="font-mono-tabular me-1">{tab.code}</span>
                <span>{isAr ? tab.labelAr : tab.labelEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Center Interactive Graphic Composition Area */}
      <div className="relative z-10 flex-1 flex flex-col justify-center p-6 sm:p-8 min-h-[340px]">
        <AnimatePresence mode="wait">
          {activeDesign === 'crest' && (
            <motion.div
              key="design-crest"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -10 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="flex flex-col items-center justify-between gap-6"
            >
              {/* Animated SVG Golden Compass & Architectural Emblem */}
              <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center">
                <svg
                  viewBox="0 0 260 260"
                  className="w-full h-full overflow-visible"
                  aria-label={
                    isAr
                      ? 'شعار دُسُر الهندسي الذهبي'
                      : 'Dussur Golden Architectural Emblem'
                  }
                >
                  <defs>
                    <linearGradient
                      id="dussurGoldGrad"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#22B2BC" />
                      <stop offset="50%" stopColor="#00838B" />
                      <stop offset="100%" stopColor="#00575D" />
                    </linearGradient>
                    <radialGradient id="dussurCoreGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#00838B" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#121214" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Ambient Core Glow */}
                  <circle cx="130" cy="130" r="115" fill="url(#dussurCoreGlow)" />

                  {/* Outer Precision Degree Ring (Slow Clockwise Rotation) */}
                  <motion.g
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 38,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    style={{ transformOrigin: '130px 130px' }}
                  >
                    <circle
                      cx="130"
                      cy="130"
                      r="112"
                      fill="none"
                      stroke="url(#dussurGoldGrad)"
                      strokeWidth="1.2"
                      strokeDasharray="6 6"
                      opacity="0.65"
                    />
                    <circle
                      cx="130"
                      cy="18"
                      r="4"
                      fill="#00838B"
                    />
                    <circle
                      cx="242"
                      cy="130"
                      r="3"
                      fill="#00838B"
                    />
                    <circle
                      cx="130"
                      cy="242"
                      r="4"
                      fill="#00838B"
                    />
                    <circle
                      cx="18"
                      cy="130"
                      r="3"
                      fill="#00838B"
                    />
                  </motion.g>

                  {/* Middle Architectural Octagon & Gear Ring (Counter-Clockwise) */}
                  <motion.g
                    animate={{ rotate: -360 }}
                    transition={{
                      duration: 28,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    style={{ transformOrigin: '130px 130px' }}
                  >
                    <polygon
                      points="130,36 196,64 224,130 196,196 130,224 64,196 36,130 64,64"
                      fill="none"
                      stroke="url(#dussurGoldGrad)"
                      strokeWidth="1.4"
                      opacity="0.55"
                    />
                    <polygon
                      points="130,36 196,64 224,130 196,196 130,224 64,196 36,130 64,64"
                      fill="none"
                      stroke="#00838B"
                      strokeWidth="1"
                      opacity="0.3"
                      transform="rotate(22.5 130 130)"
                    />
                  </motion.g>

                  {/* Inner Solid Gold Shield Ring */}
                  <circle
                    cx="130"
                    cy="130"
                    r="68"
                    fill="#18181B"
                    stroke="url(#dussurGoldGrad)"
                    strokeWidth="2.2"
                  />
                  <circle
                    cx="130"
                    cy="130"
                    r="58"
                    fill="none"
                    stroke="#00838B"
                    strokeWidth="0.8"
                    strokeDasharray="3 3"
                    opacity="0.6"
                  />

                  {/* Crosshair Precision Lines */}
                  <line
                    x1="130"
                    y1="8"
                    x2="130"
                    y2="52"
                    stroke="#00838B"
                    strokeWidth="1"
                    opacity="0.45"
                  />
                  <line
                    x1="130"
                    y1="208"
                    x2="130"
                    y2="252"
                    stroke="#00838B"
                    strokeWidth="1"
                    opacity="0.45"
                  />
                  <line
                    x1="8"
                    y1="130"
                    x2="52"
                    y2="130"
                    stroke="#00838B"
                    strokeWidth="1"
                    opacity="0.45"
                  />
                  <line
                    x1="208"
                    y1="130"
                    x2="252"
                    y2="130"
                    stroke="#00838B"
                    strokeWidth="1"
                    opacity="0.45"
                  />

                  {/* Center Monogram Typography */}
                  <text
                    x="130"
                    y="112"
                    textAnchor="middle"
                    fill="#00838B"
                    fontSize="10"
                    fontWeight="700"
                    letterSpacing="2.5"
                    className="font-mono-tabular"
                  >
                    EST · 2014
                  </text>
                  <text
                    x="130"
                    y="138"
                    textAnchor="middle"
                    fill="#FAF9F5"
                    fontSize="22"
                    fontWeight="800"
                    letterSpacing="2"
                  >
                    {isAr ? 'دُسُــر' : 'DUSSUR'}
                  </text>
                  <text
                    x="130"
                    y="156"
                    textAnchor="middle"
                    fill="#D6CEBF"
                    fontSize="8.5"
                    fontWeight="600"
                    letterSpacing="1.8"
                    className="font-mono-tabular"
                  >
                    FALCONS × OKHR
                  </text>
                </svg>

                {/* Floating Corner Telemetry Badges */}
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -top-1 start-0 bg-[#18181B]/95 border border-[#00838B]/45 rounded-xl px-3 py-1.5 shadow-lg"
                >
                  <span className="text-[10px] font-mono-tabular text-[#00838B] block font-bold">
                    DIN-ISO / IGBT
                  </span>
                  <span className="text-[10px] text-[#FAF9F5] font-semibold">
                    {isAr ? 'معيار صناعي أوروبي' : 'Industrial Spec'}
                  </span>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 5, 0] }}
                  transition={{
                    duration: 4.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute -bottom-1 end-0 bg-[#18181B]/95 border border-[#00838B]/45 rounded-xl px-3 py-1.5 shadow-lg"
                >
                  <span className="text-[10px] font-mono-tabular text-[#00838B] block font-bold">
                    100% COPPER
                  </span>
                  <span className="text-[10px] text-[#FAF9F5] font-semibold">
                    {isAr ? 'محركات نحاسية نقية' : 'Pure Copper Core'}
                  </span>
                </motion.div>
              </div>

              {/* Dual-Brand Architectural Medallions (Interactive Triggers) */}
              <div className="w-full grid grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => onSelectBrandCatalog('FALCONS')}
                  className="group p-4 rounded-2xl bg-white/[0.04] hover:bg-white/[0.09] border border-[#00838B]/30 hover:border-[#00838B] text-start transition-all"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono-tabular font-bold text-[#00838B]">
                      FALCONS TOOLS
                    </span>
                    <Zap className="w-3.5 h-3.5 text-[#00838B] group-hover:scale-110 transition-transform" />
                  </div>
                  <p className="text-[11px] text-[#D6CEBF] leading-relaxed">
                    {isAr
                      ? 'هندسة اللحام الرقمي IGBT ومنظومة البطارية 21V Brushless'
                      : 'Digital IGBT Welding & 21V Brushless Power Division'}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectBrandCatalog('OKHR')}
                  className="group p-4 rounded-2xl bg-white/[0.04] hover:bg-white/[0.09] border border-[#00838B]/30 hover:border-[#00838B] text-start transition-all"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono-tabular font-bold text-[#00838B]">
                      OKHR TOOLS
                    </span>
                    <Award className="w-3.5 h-3.5 text-[#00838B] group-hover:scale-110 transition-transform" />
                  </div>
                  <p className="text-[11px] text-[#D6CEBF] leading-relaxed">
                    {isAr
                      ? 'أطقم الكروم فاناديوم المصفحة ومطارق التكسير SDS الثقيلة'
                      : 'Armored Chrome-Vanadium Kits & Heavy SDS Division'}
                  </p>
                </button>
              </div>
            </motion.div>
          )}

          {activeDesign === 'engineering' && (
            <motion.div
              key="design-engineering"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -10 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <span className="text-[11px] font-mono-tabular text-[#00838B] font-bold block">
                    TECHNICAL ARCHITECTURE · 2026
                  </span>
                  <h3 className="text-base font-bold text-white">
                    {isAr
                      ? 'المخطط الهندسي لمنظومة الأداء الصناعي'
                      : 'Industrial Performance Architecture Blueprint'}
                  </h3>
                </div>
                <Cpu className="w-6 h-6 text-[#00838B]" />
              </div>

              {/* Animated SVG Oscilloscope & Stator Blueprint */}
              <div className="bg-[#18181B] border border-[#00838B]/30 rounded-2xl p-4">
                <svg
                  viewBox="0 0 360 110"
                  className="w-full h-24"
                  aria-label="IGBT Digital Inverter Waveform"
                >
                  {/* Grid lines */}
                  <line
                    x1="0"
                    y1="25"
                    x2="360"
                    y2="25"
                    stroke="#00838B"
                    strokeOpacity="0.15"
                    strokeDasharray="4 4"
                  />
                  <line
                    x1="0"
                    y1="55"
                    x2="360"
                    y2="55"
                    stroke="#00838B"
                    strokeOpacity="0.25"
                  />
                  <line
                    x1="0"
                    y1="85"
                    x2="360"
                    y2="85"
                    stroke="#00838B"
                    strokeOpacity="0.15"
                    strokeDasharray="4 4"
                  />
                  {/* Animated IGBT High-Frequency Pulse Wave */}
                  <motion.path
                    d="M 10 55 Q 35 12, 60 55 T 110 55 T 160 55 T 210 55 T 260 55 T 310 55 T 350 55"
                    fill="none"
                    stroke="#00838B"
                    strokeWidth="2.5"
                    initial={{ pathLength: 0, opacity: 0.4 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      repeatType: 'reverse',
                      ease: 'easeInOut',
                    }}
                  />
                  <text
                    x="12"
                    y="18"
                    fill="#00838B"
                    fontSize="9"
                    className="font-mono-tabular"
                  >
                    IGBT SYNERGIC INVERTER · 40kHz PWM STABILIZED
                  </text>
                  <text
                    x="12"
                    y="102"
                    fill="#D6CEBF"
                    fontSize="9"
                    className="font-mono-tabular"
                  >
                    21V LI-ION BRUSHLESS STATOR · ZERO CARBON FRICTION
                  </text>
                </svg>
              </div>

              {/* 3 Live Telemetry Gauges */}
              <div className="space-y-3">
                {[
                  {
                    labelAr: 'نقاوة الملفات النحاسية في المحركات والمحولات',
                    labelEn: 'Pure Copper Winding Stator Grade',
                    val: '99.9%',
                    pct: '99%',
                  },
                  {
                    labelAr: 'كفاءة العزم في محركات Brushless بدون فحمات',
                    labelEn: 'Brushless Torque Transfer Efficiency',
                    val: '96.4%',
                    pct: '96%',
                  },
                  {
                    labelAr: 'معيار العزل الحراري ومقاومة الغبار الصناعي',
                    labelEn: 'Industrial Thermal & Dust Protection',
                    val: 'IP54 PRO',
                    pct: '92%',
                  },
                ].map((metric, i) => (
                  <div
                    key={i}
                    className="bg-white/[0.04] border border-white/10 rounded-xl p-3"
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-[#D6CEBF] font-medium">
                        {isAr ? metric.labelAr : metric.labelEn}
                      </span>
                      <span className="font-mono-tabular font-bold text-[#00838B]">
                        {metric.val}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: metric.pct }}
                        transition={{ duration: 0.8, delay: i * 0.12 }}
                        className="h-full bg-gradient-to-r from-[#00575D] via-[#00838B] to-[#22B2BC] rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeDesign === 'network' && (
            <motion.div
              key="design-network"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -10 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <span className="text-[11px] font-mono-tabular text-[#00838B] font-bold block">
                    SYRIA REGIONAL SUPPLY MATRIX
                  </span>
                  <h3 className="text-base font-bold text-white">
                    {isAr
                      ? 'منظومة التوريد الإقليمي للفروع الثلاثة'
                      : 'Tri-Hub Regional Fulfillment Architecture'}
                  </h3>
                </div>
                <Compass className="w-6 h-6 text-[#00838B]" />
              </div>

              {/* Architectural Schematic of the 3 Hubs */}
              <div className="bg-[#18181B] border border-[#00838B]/30 rounded-2xl p-4">
                <svg
                  viewBox="0 0 360 130"
                  className="w-full h-28"
                  aria-label="Tri-Hub Logistics Network Diagram"
                >
                  {/* Animated supply lines */}
                  <motion.line
                    x1="180"
                    y1="32"
                    x2="290"
                    y2="52"
                    stroke="#00838B"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                    animate={{ strokeDashoffset: [20, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  />
                  <motion.line
                    x1="180"
                    y1="32"
                    x2="75"
                    y2="98"
                    stroke="#00838B"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                    animate={{ strokeDashoffset: [20, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  />
                  <line
                    x1="75"
                    y1="98"
                    x2="290"
                    y2="52"
                    stroke="#00838B"
                    strokeWidth="1"
                    strokeOpacity="0.4"
                  />

                  {/* Node 1: Sarmada HQ */}
                  <circle
                    cx="180"
                    cy="32"
                    r="12"
                    fill="#00838B"
                    fillOpacity="0.2"
                  />
                  <circle cx="180" cy="32" r="6" fill="#00838B" />
                  <text
                    x="180"
                    y="15"
                    textAnchor="middle"
                    fill="#FAF9F5"
                    fontSize="10"
                    fontWeight="700"
                  >
                    {isAr ? 'المقر الرئيسي · سرمدا' : 'SARMADA HQ'}
                  </text>

                  {/* Node 2: Aleppo */}
                  <circle
                    cx="290"
                    cy="52"
                    r="10"
                    fill="#00838B"
                    fillOpacity="0.2"
                  />
                  <circle cx="290" cy="52" r="5" fill="#00838B" />
                  <text
                    x="290"
                    y="75"
                    textAnchor="middle"
                    fill="#D6CEBF"
                    fontSize="9.5"
                    fontWeight="600"
                  >
                    {isAr ? 'فرع حلب · الخندق' : 'ALEPPO HUB'}
                  </text>

                  {/* Node 3: Tartus */}
                  <circle
                    cx="75"
                    cy="98"
                    r="10"
                    fill="#00838B"
                    fillOpacity="0.2"
                  />
                  <circle cx="75" cy="98" r="5" fill="#00838B" />
                  <text
                    x="75"
                    y="120"
                    textAnchor="middle"
                    fill="#D6CEBF"
                    fontSize="9.5"
                    fontWeight="600"
                  >
                    {isAr ? 'فرع طرطوس · الخريبات' : 'TARTUS HUB'}
                  </text>
                </svg>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="bg-white/[0.04] border border-white/10 rounded-xl p-2.5">
                  <span className="text-xs font-mono-tabular font-bold text-[#00838B] block">
                    36.18° N
                  </span>
                  <span className="text-[11px] text-[#FAF9F5] font-semibold">
                    {isAr ? 'سرمدا · إدلب' : 'Sarmada HQ'}
                  </span>
                </div>
                <div className="bg-white/[0.04] border border-white/10 rounded-xl p-2.5">
                  <span className="text-xs font-mono-tabular font-bold text-[#00838B] block">
                    36.20° N
                  </span>
                  <span className="text-[11px] text-[#FAF9F5] font-semibold">
                    {isAr ? 'جادة الخندق · حلب' : 'Aleppo Hub'}
                  </span>
                </div>
                <div className="bg-white/[0.04] border border-white/10 rounded-xl p-2.5">
                  <span className="text-xs font-mono-tabular font-bold text-[#00838B] block">
                    34.89° N
                  </span>
                  <span className="text-[11px] text-[#FAF9F5] font-semibold">
                    {isAr ? 'الخريبات · طرطوس' : 'Tartus Hub'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('branches')}
                className="w-full py-3 px-4 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <MapPin className="w-4 h-4" />
                <span>
                  {isAr
                    ? 'افتح خريطة الفروع التفاعلية الكاملة'
                    : 'Open Full Interactive Branches Map'}
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Architectural Seal & Heritage Bar */}
      <div className="relative z-10 px-6 py-4 bg-[#18181B]/95 border-t border-[#00838B]/25 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#00838B] shrink-0" />
          <span className="text-xs text-[#D6CEBF] font-medium">
            {isAr
              ? `كفالة ذهبية شاملة · ${branchesCount} مراكز إقليمية`
              : `12-Month Gold Warranty · ${branchesCount} Regional Hubs`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('about')}
          className="text-xs font-mono-tabular font-bold text-[#00838B] hover:underline flex items-center gap-1"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>
            {isAr ? 'اكتشف الهوية الهندسية ←' : 'Explore Engineering Heritage →'}
          </span>
        </button>
      </div>
    </motion.div>
  );
};
