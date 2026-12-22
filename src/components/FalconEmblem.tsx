import React from 'react';
import { motion } from 'motion/react';

interface FalconEmblemProps {
  size?: number;
  className?: string;
  /** Draw-in animation on mount + idle float. Disable for static uses (e.g. favicons). */
  animated?: boolean;
  /** Tone: 'light' for light backgrounds, 'dark' for obsidian surfaces. */
  tone?: 'light' | 'dark';
}

/**
 * Original Dussur x Falcons emblem: a falcon in flight drawn with a single
 * continuous outline. It is not a copy of any third-party logo.
 */
export const FalconEmblem: React.FC<FalconEmblemProps> = ({
  size = 44,
  className = '',
  animated = true,
  tone = 'light',
}) => {
  const ink = tone === 'dark' ? '#22B2BC' : '#00838B';
  const fill = tone === 'dark' ? 'rgba(34,178,188,0.12)' : 'rgba(0,131,139,0.08)';

  const draw = {
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { duration: 1.4, ease: [0.22, 1, 0.36, 1] as const },
  };

  const Svg = (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label="Dussur falcon emblem"
      className={className}
      fill="none"
      stroke={ink}
      strokeWidth={3.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Outer orbit ring */}
      <motion.circle
        cx="60"
        cy="60"
        r="54"
        strokeWidth={1.4}
        strokeDasharray="4 7"
        opacity={0.55}
        {...(animated ? draw : {})}
      />
      {/* Left wing */}
      <motion.path
        d="M58 84 C 40 80, 20 64, 12 36 C 32 46, 44 52, 58 56 Z"
        fill={fill}
        {...(animated ? draw : {})}
      />
      {/* Right wing */}
      <motion.path
        d="M62 84 C 80 80, 100 64, 108 36 C 88 46, 76 52, 62 56 Z"
        fill={fill}
        {...(animated ? draw : {})}
      />
      {/* Body & tail */}
      <motion.path
        d="M60 56 L 60 96 M 52 96 L 60 104 L 68 96"
        {...(animated ? draw : {})}
      />
      {/* Head + hooked beak */}
      <motion.path
        d="M60 42 C 55 42, 52 46, 53 50 C 54 54, 58 56, 62 55 C 66 54, 68 51, 68 48 L 74 47 L 68 44 C 67 42.5, 64 42, 60 42 Z"
        fill={tone === 'dark' ? '#22B2BC' : ink}
        stroke="none"
        {...(animated
          ? {
              initial: { opacity: 0, scale: 0.6 },
              animate: { opacity: 1, scale: 1 },
              transition: { delay: 0.9, duration: 0.5, ease: 'easeOut' as const },
            }
          : {})}
      />
    </svg>
  );

  if (!animated) return Svg;
  return <div className="falcon-float inline-block">{Svg}</div>;
};
