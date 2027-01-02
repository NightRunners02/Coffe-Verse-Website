import React, { useId } from "react";

export type BrandLogoVariant = "horizontal" | "primary" | "symbol";
export type BrandLogoTone = "auto" | "light" | "dark" | "monochrome";
export type BrandLogoSize = "xs" | "sm" | "md" | "lg";

export interface BrandLogoProps {
  variant?: BrandLogoVariant;
  tone?: BrandLogoTone;
  size?: BrandLogoSize;
  subtitle?: string;
  showBadgeFrame?: boolean;
  className?: string;
}

const SYMBOL_SIZES: Record<BrandLogoSize, string> = {
  xs: "w-6 h-6",
  sm: "w-8 h-8",
  md: "w-10 h-10",
  lg: "w-14 h-14",
};

const WORDMARK_SIZES: Record<BrandLogoSize, string> = {
  xs: "text-sm",
  sm: "text-lg sm:text-xl",
  md: "text-xl sm:text-2xl",
  lg: "text-2xl sm:text-3xl",
};

const SUBTITLE_SIZES: Record<BrandLogoSize, string> = {
  xs: "text-[9px]",
  sm: "text-[10px]",
  md: "text-[11px]",
  lg: "text-xs",
};

/**
 * Original SVG emblem & wordmark for CoffeeVerse Elite.
 * Palette:
 * - Espresso Dark: #21140F
 * - Coffee Brown:  #6F452C
 * - Caramel Gold:  #C89B5C
 * - Cream:         #F5EBDD
 * - Champagne:     #E5C99B
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = "horizontal",
  tone = "auto",
  size = "md",
  subtitle,
  showBadgeFrame = false,
  className = "",
}) => {
  const uid = useId().replace(/:/g, "");
  const goldGradId = `cv-gold-${uid}`;
  const cupGradId = `cv-cup-${uid}`;

  const isMono = tone === "monochrome";
  const isLight = tone === "light";

  // Wordmark color classes
  const primaryTextClass = isMono
    ? "text-[#21140F] dark:text-[#F5EBDD]"
    : isLight
      ? "text-[#F5EBDD]"
      : tone === "dark"
        ? "text-[#21140F]"
        : "text-[#21140F] dark:text-[#F5EBDD]";

  const verseAccentClass = isMono
    ? "text-[#21140F] dark:text-[#F5EBDD]"
    : isLight
      ? "text-[#E5C99B]"
      : tone === "dark"
        ? "text-[#6F452C]"
        : "text-[#6F452C] dark:text-[#E5C99B]";

  const eliteAccentClass = isMono
    ? "text-[#21140F]/80 dark:text-[#F5EBDD]/80"
    : "text-[#C89B5C]";

  const subtitleClass = isMono
    ? "text-[#21140F]/70 dark:text-[#F5EBDD]/70"
    : isLight
      ? "text-[#E5C99B]/80"
      : tone === "dark"
        ? "text-[#6F452C]"
        : "text-[#6F452C] dark:text-[#E5C99B]/80";

  const symbolMark = (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={`${SYMBOL_SIZES[size]} shrink-0`}
    >
      <defs>
        <linearGradient id={goldGradId} x1="16" y1="96" x2="104" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isMono ? "currentColor" : "#C89B5C"} />
          <stop offset="55%" stopColor={isMono ? "currentColor" : "#E5C99B"} />
          <stop offset="100%" stopColor={isMono ? "currentColor" : "#C89B5C"} />
        </linearGradient>
        <linearGradient id={cupGradId} x1="60" y1="44" x2="60" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isMono ? "currentColor" : isLight ? "#F5EBDD" : "#6F452C"} />
          <stop offset="100%" stopColor={isMono ? "currentColor" : isLight ? "#E5C99B" : "#21140F"} />
        </linearGradient>
      </defs>

      {showBadgeFrame && (
        <>
          <rect x="4" y="4" width="112" height="112" rx="28" fill="#21140F" />
          <rect
            x="7"
            y="7"
            width="106"
            height="106"
            rx="25"
            stroke="#C89B5C"
            strokeOpacity="0.38"
            strokeWidth="2"
          />
        </>
      )}

      {/* Cosmic orbital ring behind cup */}
      <path
        d="M18 76 C12 56, 36 32, 72 30 C94 29, 108 38, 104 54"
        stroke={`url(#${goldGradId})`}
        strokeWidth="3.8"
        strokeLinecap="round"
        opacity="0.45"
      />

      {/* Architectural Espresso Cup Silhouette */}
      <path
        d="M32 50 H80 V66 C80 80.5 69.5 91 56 91 C42.5 91 32 80.5 32 66 V50 Z"
        fill={`url(#${cupGradId})`}
        stroke={isMono ? "currentColor" : "#C89B5C"}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      {/* Cup Rim Highlight */}
      <ellipse
        cx="56"
        cy="50"
        rx="24"
        ry="4.5"
        fill={isMono ? "none" : showBadgeFrame || isLight ? "#21140F" : "#21140F"}
        stroke={isMono ? "currentColor" : "#E5C99B"}
        strokeWidth="2"
      />

      {/* Cup Handle */}
      <path
        d="M80 55 H86.5 C91.8 55 95.5 58.8 95.5 64 C95.5 69.2 91.8 73 86.5 73 H79"
        stroke={isMono ? "currentColor" : isLight || showBadgeFrame ? "#F5EBDD" : "#C89B5C"}
        strokeWidth="3.6"
        strokeLinecap="round"
      />

      {/* Saucer Horizon Arc */}
      <path
        d="M26 97 C38 103 74 103 86 97"
        stroke={isMono ? "currentColor" : "#C89B5C"}
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Foreground Cosmic Orbital Sweep */}
      <path
        d="M104 54 C99 72, 68 89, 34 86 C23 85, 19 81, 18 76"
        stroke={`url(#${goldGradId})`}
        strokeWidth="3.8"
        strokeLinecap="round"
      />

      {/* Orbital Planet Nodes */}
      <circle cx="96" cy="41" r="4" fill={isMono ? "currentColor" : "#E5C99B"} />
      <circle cx="24" cy="79" r="2.6" fill={isMono ? "currentColor" : "#C89B5C"} />

      {/* Aromatic Steam Plume */}
      <path
        d="M56 44 C56 36, 48 33, 50 25 C51.5 19, 57 17, 57 12"
        stroke={isMono ? "currentColor" : "#C89B5C"}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M64 43 C65 37, 70 34, 68 27"
        stroke={isMono ? "currentColor" : "#E5C99B"}
        strokeWidth="2.3"
        strokeLinecap="round"
        opacity="0.88"
      />

      {/* Polar Star Crest */}
      <path
        d="M57 5 L59.2 10.8 L65 13 L59.2 15.2 L57 21 L54.8 15.2 L49 13 L54.8 10.8 Z"
        fill={isMono ? "currentColor" : "#E5C99B"}
      />
    </svg>
  );

  if (variant === "symbol") {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 ${primaryTextClass} ${className}`}
        aria-label="CoffeeVerse Elite"
      >
        {symbolMark}
      </span>
    );
  }

  if (variant === "primary") {
    return (
      <span className={`inline-flex flex-col items-center text-center gap-2 ${className}`}>
        {symbolMark}
        <span className="flex flex-col items-center leading-none">
          <span
            className={`font-display font-semibold tracking-tight whitespace-nowrap ${WORDMARK_SIZES[size]} ${primaryTextClass}`}
          >
            Coffee<span className={verseAccentClass}>Verse</span>{" "}
            <span className={`italic font-medium ${eliteAccentClass}`}>Elite</span>
          </span>
          {subtitle && (
            <span
              className={`mt-1.5 font-mono uppercase tracking-[0.2em] ${SUBTITLE_SIZES[size]} ${subtitleClass}`}
            >
              {subtitle}
            </span>
          )}
        </span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      {symbolMark}
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-semibold tracking-tight whitespace-nowrap ${WORDMARK_SIZES[size]} ${primaryTextClass}`}
        >
          Coffee<span className={verseAccentClass}>Verse</span>{" "}
          <span className={`italic font-medium ${eliteAccentClass}`}>Elite</span>
        </span>
        {subtitle && (
          <span
            className={`mt-1 font-mono uppercase tracking-[0.16em] whitespace-nowrap ${SUBTITLE_SIZES[size]} ${subtitleClass}`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
};
