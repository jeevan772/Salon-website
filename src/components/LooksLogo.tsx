"use client";

import { useId } from "react";
import { motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";

interface LooksLogoProps {
  size?: number;
  scrollProgress?: MotionValue<number>;
  className?: string;
}

/**
 * Recreates SANDEEP KAMBOJ circular black/white/gold emblem.
 * Uses stacked HTML <motion.div> layers for outer/inner ring rotations
 * so transform-origin stays centered on iOS Safari, Android WebView & Capacitor.
 */
export function LooksLogo({
  size,
  scrollProgress,
  className = "",
}: LooksLogoProps) {
  const uid = useId().replace(/:/g, "");
  const fallback = useMotionValue(0);
  const progress = scrollProgress ?? fallback;

  const outerRotate = useTransform(progress, [0, 1], [0, 115]);
  const innerRotate = useTransform(progress, [0, 1], [0, -90]);

  const sizeStyle = size ? { width: size, height: size } : undefined;

  return (
    <div
      style={sizeStyle}
      className={`relative aspect-square shrink-0 select-none ${className}`}
      role="img"
      aria-label="SANDEEP KAMBOJ Unisex Salon"
    >
      {/* Layer 1: Solid Obsidian Disc + Typography + Gold Filigree */}
      <svg
        viewBox="0 0 360 360"
        className="h-full w-full"
        shapeRendering="geometricPrecision"
        aria-hidden="true"
      >
        <defs>
          <path
            id={`topArc-${uid}`}
            d="M 70,180 A 110,110 0 1,1 290,180"
            fill="none"
          />
          <path
            id={`botArc-${uid}`}
            d="M 60,180 A 120,120 0 0,0 300,180"
            fill="none"
          />
          <linearGradient id={`goldGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F3D59B" />
            <stop offset="50%" stopColor="#DFB775" />
            <stop offset="100%" stopColor="#B88F4F" />
          </linearGradient>
        </defs>

        <circle cx="180" cy="180" r="176" fill="#050506" />

        <text
          fill="#FFFFFF"
          fontSize="18.5"
          fontWeight="600"
          letterSpacing="11"
          className="font-ui"
        >
          <textPath href={`#topArc-${uid}`} startOffset="50%" textAnchor="middle">
            SANDEEP KAMBOJ
          </textPath>
        </text>

        <g
          transform="translate(180 120)"
          fill="none"
          stroke={`url(#goldGrad-${uid})`}
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <path d="M -82 4 C -56 4, -46 -13, -29 -7 C -15 -3, -12 9, 0 0 C 12 9, 15 -3, 29 -7 C 46 -13, 56 4, 82 4" />
          <path d="M -40 2 C -30 10, -18 11, -9 4 M 40 2 C 30 10, 18 11, 9 4" />
          <circle cx="0" cy="-12" r="3" fill="#DFB775" />
          <circle cx="-52" cy="-2" r="2" fill="#DFB775" />
          <circle cx="52" cy="-2" r="2" fill="#DFB775" />
        </g>

        <text
          x="180"
          y="196"
          textAnchor="middle"
          fill={`url(#goldGrad-${uid})`}
          fontSize="53"
          fontWeight="700"
          letterSpacing="8"
          className="font-display"
        >
          SANDEEP KAMBOJ
        </text>

        <g
          transform="translate(180 236) scale(1 -1)"
          fill="none"
          stroke={`url(#goldGrad-${uid})`}
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <path d="M -82 4 C -56 4, -46 -13, -29 -7 C -15 -3, -12 9, 0 0 C 12 9, 15 -3, 29 -7 C 46 -13, 56 4, 82 4" />
          <path d="M -40 2 C -30 10, -18 11, -9 4 M 40 2 C 30 10, 18 11, 9 4" />
          <circle cx="0" cy="-12" r="3" fill="#DFB775" />
          <circle cx="-52" cy="-2" r="2" fill="#DFB775" />
          <circle cx="52" cy="-2" r="2" fill="#DFB775" />
        </g>

        <text
          fill="#FFFFFF"
          fontSize="15.5"
          fontWeight="600"
          letterSpacing="8.5"
          className="font-ui"
        >
          <textPath href={`#botArc-${uid}`} startOffset="50%" textAnchor="middle">
            UNISEX SALON
          </textPath>
        </text>
      </svg>

      {/* Layer 2: Counter-Rotating Outer Double White Ring */}
      <motion.div
        style={{ rotate: outerRotate }}
        className="pointer-events-none absolute inset-0 origin-center will-change-transform"
        aria-hidden="true"
      >
        <svg viewBox="0 0 360 360" className="h-full w-full">
          <circle
            cx="180"
            cy="180"
            r="170"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeDasharray="1040 28"
          />
          <circle
            cx="180"
            cy="180"
            r="156"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
        </svg>
      </motion.div>

      {/* Layer 3: Opposite-Rotating Fine Gold Ring */}
      <motion.div
        style={{ rotate: innerRotate }}
        className="pointer-events-none absolute inset-0 origin-center will-change-transform"
        aria-hidden="true"
      >
        <svg viewBox="0 0 360 360" className="h-full w-full">
          <circle
            cx="180"
            cy="180"
            r="143"
            fill="none"
            stroke="#DFB775"
            strokeWidth="2"
            strokeDasharray="24 6 4 6"
          />
        </svg>
      </motion.div>
    </div>
  );
}
