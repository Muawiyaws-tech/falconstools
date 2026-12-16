import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from 'motion/react';
import {
  ArrowUpRight,
  Cpu,
  Disc,
  Flame,
  Gauge,
  Layers,
  Mouse,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { BrandId, Language, PageId } from '../types/catalog';
import {
  computeMouseTiltTransform,
  computeScrollStageFromProgress,
  ENGINEERING_SCROLL_STAGES,
  EngineeringScrollHotspot,
} from '../utils/catalogLogic';

interface InteractiveScrollShowcaseProps {
  lang: Language;
  onNavigate: (page: PageId) => void;
  onSelectBrandCatalog: (brand: BrandId) => void;
}

export const InteractiveScrollShowcase: React.FC<InteractiveScrollShowcaseProps> = ({
  lang,
  onNavigate,
  onSelectBrandCatalog,
}) => {
  const isAr = lang === 'ar';
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasCardRef = useRef<HTMLDivElement | null>(null);

  // Track page scroll progress across this section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 80%', 'end 20%'],
  });

  // Manual/wheel scrub progress overrides or blends with page scroll
  const [scrubProgress, setScrubProgress] = useState<number>(0.12);
  const [isManualWheelMode, setIsManualWheelMode] = useState<boolean>(false);
  const [selectedHotspot, setSelectedHotspot] =
    useState<EngineeringScrollHotspot | null>(null);

  // 3D Mouse Tilt & Spotlight state
  const [tilt, setTilt] = useState({
    rotateX: 0,
    rotateY: 0,
    spotlightX: 50,
    spotlightY: 50,
  });

  // Sync with page scroll when user scrolls the window naturally
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (!isManualWheelMode) {
      setScrubProgress(Math.max(0, Math.min(1, latest)));
    }
  });

  const telemetry = computeScrollStageFromProgress(scrubProgress);
  const {
    activeStage,
    activeStageIndex,
    interpolatedRpm,
    interpolatedTorqueNm,
    interpolatedEfficiency,
    interpolatedTempC,
    interpolatedSpreadPx,
    interpolatedRotationDeg,
  } = telemetry;

  // Keep selected hotspot synced with active stage
  useEffect(() => {
    if (activeStage.hotspots.length > 0) {
      setSelectedHotspot(activeStage.hotspots[0]);
    }
  }, [activeStageIndex]);

  // Direct mouse-wheel scrubbing inside the interactive blueprint canvas
  const handleCanvasWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!isManualWheelMode) return;
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.08 : -0.08;
    setScrubProgress((prev) => Math.max(0, Math.min(1, Number((prev + delta).toFixed(3)))));
  };

  // 3D mouse move tilt handler
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = canvasCardRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;
    setTilt(computeMouseTiltTransform(normX, normY, 7));
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, spotlightX: 50, spotlightY: 50 });
  };

  const selectStageByIndex = (idx: number) => {
    setIsManualWheelMode(true);
    const targetProgress =
      idx === 0 ? 0.05 : idx === 1 ? 0.36 : idx === 2 ? 0.68 : 0.96;
    setScrubProgress(targetProgress);
  };

  return (
    <section
      ref={sectionRef}
      id="interactive-scroll-anatomy"
      data-testid="interactive-scroll-showcase"
      aria-label={
        isAr
          ? 'واجهة التشريح الهندسي التفاعلي مع سكرول الماوس'
          : 'Interactive Mouse-Scroll Engineering Anatomy Showcase'
      }
      className="py-20 sm:py-28 border-b border-[#E6E1D6] bg-gradient-to-b from-[#FAF9F5] via-[#FFFFFF] to-[#FAF9F5] relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 space-y-12">
        {/* Top Section Header & Interactive Scroll Control Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-widest text-[#00838B] font-semibold mb-2">
              <Mouse className="w-4 h-4 text-[#00838B] animate-bounce" />
              <span>
                {isAr
                  ? 'واجهة تفاعلية مع سكرول الماوس · INTERACTIVE SCROLL ENGINEERING'
                  : 'MOUSE-SCROLL INTERACTIVE ENGINEERING ANATOMY'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#18181B] leading-tight">
              {isAr
                ? 'تشريح هندسي حي يتفاعل مع تمرير عجلة الماوس وحركة المؤشر'
                : 'Live Exploded Engineering Anatomy Driven by Mouse Scroll & Cursor'}
            </h2>
            <p className="text-sm text-[#57534E] mt-2.5 leading-relaxed">
              {isAr
                ? 'مرّر للأسفل بعجلة الماوس أو حرك مؤشر الفأرة فوق المخطط الثلاثي الأبعاد لتفكيك طبقات محركات Falcons و OKHR واستعراض العزم والتردد الحراري لحظياً.'
                : 'Scroll with your mouse wheel or move your cursor across the 3D blueprint to explode the Falcons & OKHR motor stages and inspect live torque telemetry.'}
            </p>
          </div>

          {/* Interactive Mouse-Wheel Mode & Scrubbing Controls */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              data-testid="toggle-wheel-scrub-btn"
              onClick={() => setIsManualWheelMode((prev) => !prev)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all border ${
                isManualWheelMode
                  ? 'bg-[#00838B] text-white border-[#00838B] shadow-sm'
                  : 'bg-white text-[#18181B] border-[#D6CEBF] hover:border-[#00838B]'
              }`}
            >
              <Mouse className="w-4 h-4" />
              <span>
                {isManualWheelMode
                  ? isAr
                    ? 'قفل السكرول التفاعلي نشط'
                    : 'Direct Wheel Lock: ON'
                  : isAr
                    ? 'تفعيل التحكم المباشر بعجلة الماوس'
                    : 'Enable Direct Mouse-Wheel Scrub'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsManualWheelMode(false);
                setScrubProgress(0.12);
              }}
              aria-label={isAr ? 'إعادة ضبط مراحل السكرول' : 'Reset scroll stage'}
              className="px-3.5 py-2.5 rounded-xl bg-white border border-[#D6CEBF] hover:border-[#18181B] text-xs font-semibold text-[#18181B] flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#00838B]" />
              <span>{isAr ? 'مزامنة تلقائية' : 'Auto Sync'}</span>
            </button>
          </div>
        </motion.div>

        {/* Interactive Scroll Progress Scrubber & 4 Stage Tabs */}
        <div className="bg-white border border-[#E6E1D6] rounded-3xl p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-lg bg-[#18181B] text-[#00838B] text-xs font-mono-tabular font-bold">
                SCROLL: {Math.round(scrubProgress * 100)}%
              </span>
              <span className="text-xs font-semibold text-[#57534E]">
                {isAr
                  ? 'اسحب المؤشر أو استخدم سكرول الماوس للتنقل بين المراحل الهندسية الأربع:'
                  : 'Drag the scrubber or use your mouse scroll wheel across the 4 stages:'}
              </span>
            </div>

            <div className="w-full sm:w-72 flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(scrubProgress * 100)}
                aria-label={
                  isAr
                    ? 'شريط التحكم بمراحل التشريح الهندسي'
                    : 'Engineering anatomy scroll progress slider'
                }
                data-testid="scroll-anatomy-slider"
                onChange={(e) => {
                  setIsManualWheelMode(true);
                  setScrubProgress(Number(e.target.value) / 100);
                }}
                className="w-full accent-[#00838B] cursor-pointer h-2 bg-[#EFECE4] rounded-lg"
              />
            </div>
          </div>

          {/* 4 Interactive Stage Selector Buttons */}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            role="tablist"
            aria-label={
              isAr ? 'مراحل التشريح الهندسي' : 'Engineering Anatomy Stages'
            }
          >
            {ENGINEERING_SCROLL_STAGES.map((stage, idx) => {
              const isCurrent = activeStageIndex === idx;
              return (
                <button
                  key={stage.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  data-testid={`scroll-stage-tab-${idx + 1}`}
                  onClick={() => selectStageByIndex(idx)}
                  className={`p-4 rounded-2xl border text-start transition-all flex flex-col justify-between gap-2 ${
                    isCurrent
                      ? 'bg-[#18181B] text-[#FAF9F5] border-[#00838B] shadow-md -translate-y-0.5'
                      : 'bg-[#FAF9F5] text-[#18181B] border-[#E6E1D6] hover:border-[#00838B]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span
                      className={`text-[11px] font-mono-tabular font-bold ${
                        isCurrent ? 'text-[#00838B]' : 'text-[#00838B]'
                      }`}
                    >
                      {stage.code}
                    </span>
                    <span
                      className={`text-[10px] font-mono-tabular px-2 py-0.5 rounded ${
                        isCurrent
                          ? 'bg-[#00838B] text-white font-bold'
                          : 'bg-white text-[#57534E] border border-[#E6E1D6]'
                      }`}
                    >
                      {stage.targetRpm} RPM
                    </span>
                  </div>
                  <span className="text-xs font-bold line-clamp-1">
                    {isAr
                      ? stage.badgeAr.split('·')[1]?.trim() || stage.badgeAr
                      : stage.badgeEn.split('·')[1]?.trim() || stage.badgeEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Split Interactive Workspace: Left 3D Mouse-Tilt Exploded Canvas / Right Live Telemetry & Hotspots */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* 3D Mouse-Tilt & Scroll-Exploded Engineering Blueprint Canvas (7 cols) */}
          <div className="lg:col-span-7 flex flex-col">
            <motion.div
              ref={canvasCardRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              onWheel={handleCanvasWheel}
              animate={{
                rotateX: tilt.rotateX,
                rotateY: tilt.rotateY,
              }}
              transition={{ type: 'spring', stiffness: 180, damping: 22 }}
              style={{ transformPerspective: 1100 }}
              data-testid="interactive-3d-blueprint-canvas"
              className="relative flex-1 min-h-[460px] rounded-3xl bg-[#111114] border border-[#00838B]/45 text-[#FAF9F5] p-6 sm:p-8 flex flex-col justify-between overflow-hidden shadow-2xl select-none"
            >
              {/* Dynamic Mouse-Following Matte Gold Spotlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  backgroundImage: `radial-gradient(460px circle at ${tilt.spotlightX}% ${tilt.spotlightY}%, rgba(0,131,139, 0.22), transparent 65%), linear-gradient(to right, rgba(0,131,139, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,131,139, 0.06) 1px, transparent 1px)`,
                  backgroundSize: '100% 100%, 26px 26px, 26px 26px',
                }}
              />

              {/* Top Canvas HUD Bar */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#00838B]/25">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00838B] animate-ping" />
                  <span className="text-xs font-mono-tabular font-bold text-[#00838B]">
                    {isAr ? activeStage.badgeAr : activeStage.badgeEn}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-[#D6CEBF]">
                  <span className="px-2.5 py-1 rounded-md bg-white/5 border border-[#00838B]/30">
                    TILT: {tilt.rotateX}° / {tilt.rotateY}°
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-[#00838B]/15 text-[#00838B] border border-[#00838B]/40 font-bold">
                    SPREAD: +{interpolatedSpreadPx}px
                  </span>
                </div>
              </div>

              {/* Center Exploded SVG Architectural Schematic Driven by Scroll Progress */}
              <div className="relative z-10 my-auto py-6 flex items-center justify-center">
                <svg
                  viewBox="0 0 640 310"
                  className="w-full h-64 sm:h-72 overflow-visible"
                  aria-label={
                    isAr
                      ? 'مخطط تفكيك المحرك الهندسي التفاعلي'
                      : 'Interactive Exploded Engineering Motor Schematic'
                  }
                >
                  <defs>
                    <linearGradient
                      id="scrollGoldGrad"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#F0D799" />
                      <stop offset="50%" stopColor="#00838B" />
                      <stop offset="100%" stopColor="#00575D" />
                    </linearGradient>
                    <radialGradient id="statorCopperGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#00838B" stopOpacity="0.38" />
                      <stop offset="100%" stopColor="#111114" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Central Axis Reference Line */}
                  <line
                    x1="45"
                    y1="155"
                    x2="595"
                    y2="155"
                    stroke="#00838B"
                    strokeWidth="1.2"
                    strokeDasharray="6 6"
                    opacity="0.55"
                  />

                  {/* Ambient Core Glow */}
                  <circle
                    cx="320"
                    cy="155"
                    r={95 + interpolatedSpreadPx * 0.6}
                    fill="url(#statorCopperGlow)"
                  />

                  {/* LAYER 1 (Left Exploded): Armored Gearbox & Chuck Assembly */}
                  <motion.g
                    animate={{
                      x: -interpolatedSpreadPx * 1.45,
                    }}
                    transition={{ type: 'spring', stiffness: 140, damping: 20 }}
                  >
                    <rect
                      x="110"
                      y="95"
                      width="96"
                      height="120"
                      rx="16"
                      fill="#18181C"
                      stroke="url(#scrollGoldGrad)"
                      strokeWidth={activeStageIndex === 0 ? 2.6 : 1.5}
                    />
                    {/* Planetary Gear Ring */}
                    <motion.g
                      animate={{ rotate: interpolatedRotationDeg }}
                      style={{ transformOrigin: '158px 155px' }}
                    >
                      <circle
                        cx="158"
                        cy="155"
                        r="34"
                        fill="none"
                        stroke="#00838B"
                        strokeWidth="2"
                        strokeDasharray="8 5"
                      />
                      <circle
                        cx="158"
                        cy="155"
                        r="14"
                        fill="#00838B"
                        fillOpacity="0.25"
                        stroke="#22B2BC"
                        strokeWidth="1.5"
                      />
                    </motion.g>
                    <text
                      x="158"
                      y="82"
                      textAnchor="middle"
                      fill="#22B2BC"
                      fontSize="10"
                      fontWeight="700"
                      className="font-mono-tabular"
                    >
                      {isAr ? '01 · التروس المصفحة' : '01 · CR-V GEARBOX'}
                    </text>
                  </motion.g>

                  {/* LAYER 2 (Center): 99.9% Pure Copper Brushless Stator & Neodymium Rotor */}
                  <motion.g
                    animate={{
                      scale: activeStageIndex === 1 ? 1.07 : 1,
                    }}
                    transition={{ type: 'spring', stiffness: 150, damping: 18 }}
                  >
                    <circle
                      cx="320"
                      cy="155"
                      r="74"
                      fill="#18181C"
                      stroke="url(#scrollGoldGrad)"
                      strokeWidth={activeStageIndex === 1 ? 3 : 1.8}
                    />
                    {/* Rotating Copper Stator Coils */}
                    <motion.g
                      animate={{ rotate: -interpolatedRotationDeg * 1.5 }}
                      style={{ transformOrigin: '320px 155px' }}
                    >
                      <circle
                        cx="320"
                        cy="155"
                        r="56"
                        fill="none"
                        stroke="#00838B"
                        strokeWidth="4"
                        strokeDasharray="14 8"
                      />
                      <polygon
                        points="320,108 360,132 360,178 320,202 280,178 280,132"
                        fill="none"
                        stroke="#F0D799"
                        strokeWidth="1.5"
                        opacity="0.75"
                      />
                    </motion.g>
                    <circle
                      cx="320"
                      cy="155"
                      r="24"
                      fill="#00838B"
                      fillOpacity="0.2"
                      stroke="#F0D799"
                      strokeWidth="2"
                    />
                    <text
                      x="320"
                      y="159"
                      textAnchor="middle"
                      fill="#FAF9F5"
                      fontSize="10.5"
                      fontWeight="800"
                      className="font-mono-tabular"
                    >
                      99.9% Cu
                    </text>
                    <text
                      x="320"
                      y="66"
                      textAnchor="middle"
                      fill="#00838B"
                      fontSize="10.5"
                      fontWeight="700"
                      className="font-mono-tabular"
                    >
                      {isAr
                        ? '02 · قلب برشلس نحاسي نقي'
                        : '02 · BRUSHLESS STATOR'}
                    </text>
                  </motion.g>

                  {/* LAYER 3 (Right Exploded): 40kHz IGBT Inverter & 21V BMS Matrix */}
                  <motion.g
                    animate={{
                      x: interpolatedSpreadPx * 1.45,
                    }}
                    transition={{ type: 'spring', stiffness: 140, damping: 20 }}
                  >
                    <rect
                      x="434"
                      y="95"
                      width="102"
                      height="120"
                      rx="16"
                      fill="#18181C"
                      stroke="url(#scrollGoldGrad)"
                      strokeWidth={activeStageIndex >= 2 ? 2.6 : 1.5}
                    />
                    {/* Circuit Waveforms inside IGBT Module */}
                    <path
                      d="M 450 140 L 468 140 L 476 122 L 488 168 L 498 135 L 520 135"
                      fill="none"
                      stroke="#22B2BC"
                      strokeWidth="2"
                    />
                    <rect
                      x="452"
                      y="174"
                      width="66"
                      height="22"
                      rx="5"
                      fill="#00838B"
                      fillOpacity="0.2"
                      stroke="#00838B"
                      strokeWidth="1.2"
                    />
                    <text
                      x="485"
                      y="189"
                      textAnchor="middle"
                      fill="#FAF9F5"
                      fontSize="9.5"
                      fontWeight="700"
                      className="font-mono-tabular"
                    >
                      IGBT · 21V
                    </text>
                    <text
                      x="485"
                      y="82"
                      textAnchor="middle"
                      fill="#22B2BC"
                      fontSize="10"
                      fontWeight="700"
                      className="font-mono-tabular"
                    >
                      {isAr ? '03 · وحدة IGBT الذكية' : '03 · IGBT & BMS MATRIX'}
                    </text>
                  </motion.g>
                </svg>
              </div>

              {/* Clean Non-Overlapping Interactive Hotspot Bar Below SVG */}
              <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5 pb-4">
                {activeStage.hotspots.map((hs) => {
                  const isSelected = selectedHotspot?.id === hs.id;
                  return (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => setSelectedHotspot(hs)}
                      className={`px-3.5 py-1.5 rounded-full text-[11px] font-mono-tabular font-bold flex items-center gap-1.5 transition-all shadow-md ${
                        isSelected
                          ? 'bg-[#00838B] text-white ring-2 ring-[#00838B]/40'
                          : 'bg-[#18181B]/95 text-[#FAF9F5] border border-[#00838B]/50 hover:border-[#00838B]'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
                      <span>{isAr ? hs.titleAr : hs.titleEn}</span>
                      <span className="opacity-75">({hs.specValue})</span>
                    </button>
                  );
                })}
              </div>

              {/* Bottom Live Interpolated Telemetry Strip Inside 3D Card */}
              <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#00838B]/25">
                <div className="bg-white/[0.04] border border-white/10 rounded-xl p-3">
                  <div className="flex items-center justify-between text-[11px] text-[#D6CEBF] mb-1">
                    <span>{isAr ? 'السرعة الدورانية' : 'Motor Speed'}</span>
                    <Gauge className="w-3.5 h-3.5 text-[#00838B]" />
                  </div>
                  <span
                    data-testid="telemetry-rpm"
                    className="text-lg font-bold font-mono-tabular text-[#FAF9F5]"
                  >
                    {interpolatedRpm.toLocaleString()} <small className="text-[10px] text-[#00838B]">RPM</small>
                  </span>
                </div>

                <div className="bg-white/[0.04] border border-white/10 rounded-xl p-3">
                  <div className="flex items-center justify-between text-[11px] text-[#D6CEBF] mb-1">
                    <span>{isAr ? 'عزم الدوران الأقصى' : 'Peak Torque'}</span>
                    <Disc className="w-3.5 h-3.5 text-[#00838B]" />
                  </div>
                  <span
                    data-testid="telemetry-torque"
                    className="text-lg font-bold font-mono-tabular text-[#FAF9F5]"
                  >
                    {interpolatedTorqueNm} <small className="text-[10px] text-[#00838B]">N·m</small>
                  </span>
                </div>

                <div className="bg-white/[0.04] border border-white/10 rounded-xl p-3">
                  <div className="flex items-center justify-between text-[11px] text-[#D6CEBF] mb-1">
                    <span>{isAr ? 'كفاءة نقل الطاقة' : 'Transfer Efficiency'}</span>
                    <Zap className="w-3.5 h-3.5 text-[#00838B]" />
                  </div>
                  <span className="text-lg font-bold font-mono-tabular text-[#00838B]">
                    {interpolatedEfficiency}%
                  </span>
                </div>

                <div className="bg-white/[0.04] border border-white/10 rounded-xl p-3">
                  <div className="flex items-center justify-between text-[11px] text-[#D6CEBF] mb-1">
                    <span>{isAr ? 'الحرارة التشغيلية' : 'Thermal Load'}</span>
                    <Flame className="w-3.5 h-3.5 text-[#00838B]" />
                  </div>
                  <span className="text-lg font-bold font-mono-tabular text-[#FAF9F5]">
                    {interpolatedTempC}°C <small className="text-[10px] text-[#00838B]">COOL</small>
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Panel: Active Scroll Stage Details, Hotspot Inspector & Brand Actions (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-white border border-[#E6E1D6] rounded-3xl p-7 sm:p-8 shadow-xs space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStage.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="space-y-5"
              >
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#EFECE6]">
                  <span className="text-xs font-mono-tabular font-bold text-[#00838B]">
                    {isAr ? activeStage.badgeAr : activeStage.badgeEn}
                  </span>
                  <span className="text-xs font-mono-tabular font-bold text-[#18181B]">
                    {activeStage.code} / 04
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-[#18181B] leading-snug">
                  {isAr ? activeStage.titleAr : activeStage.titleEn}
                </h3>

                <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                  {isAr ? activeStage.subtitleAr : activeStage.subtitleEn}
                </p>

                {/* Active Hotspot Technical Inspector Card */}
                {selectedHotspot && (
                  <div className="bg-[#FAF9F5] border border-[#00838B]/60 rounded-2xl p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-4 h-4 text-[#00838B]" />
                        <span className="text-xs font-bold text-[#18181B]">
                          {isAr
                            ? selectedHotspot.titleAr
                            : selectedHotspot.titleEn}
                        </span>
                      </div>
                      <span className="text-xs font-mono-tabular font-bold text-[#00838B]">
                        {selectedHotspot.specValue}
                      </span>
                    </div>
                    <p className="text-xs text-[#57534E] leading-relaxed">
                      {isAr
                        ? selectedHotspot.detailAr
                        : selectedHotspot.detailEn}
                    </p>
                  </div>
                )}

                {/* Quick Hotspot Switcher */}
                <div className="space-y-2">
                  <span className="text-[11px] font-mono-tabular uppercase text-[#78716C] block">
                    {isAr
                      ? 'النقاط الهندسية التفاعلية في هذه المرحلة:'
                      : 'Interactive Inspection Points in This Stage:'}
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    {activeStage.hotspots.map((hs) => {
                      const active = selectedHotspot?.id === hs.id;
                      return (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => setSelectedHotspot(hs)}
                          className={`p-3 rounded-xl border text-start transition-all ${
                            active
                              ? 'bg-[#18181B] text-[#FAF9F5] border-[#18181B]'
                              : 'bg-[#FAF9F5] text-[#18181B] border-[#E6E1D6] hover:border-[#00838B]'
                          }`}
                        >
                          <span
                            className={`text-[10px] font-mono-tabular block font-bold ${
                              active ? 'text-[#00838B]' : 'text-[#00838B]'
                            }`}
                          >
                            {hs.specValue}
                          </span>
                          <span className="text-xs font-semibold block truncate">
                            {isAr ? hs.titleAr : hs.titleEn}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Bottom Action Buttons */}
            <div className="pt-5 border-t border-[#EFECE6] space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onSelectBrandCatalog('FALCONS')}
                  className="py-3 px-4 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>{isAr ? 'معدات FALCONS' : 'FALCONS Catalog'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#00838B]" />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectBrandCatalog('OKHR')}
                  className="py-3 px-4 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>{isAr ? 'معدات OKHR' : 'OKHR Catalog'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('offers')}
                className="w-full py-2.5 px-4 rounded-xl bg-[#FAF9F5] border border-[#D6CEBF] hover:border-[#00838B] text-xs font-semibold text-[#18181B] flex items-center justify-center gap-2 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#00838B]" />
                <span>
                  {isAr
                    ? 'استعرض حزم المقاولين والعروض الخاصة'
                    : 'View Contractor Bundles & Special Offers'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
