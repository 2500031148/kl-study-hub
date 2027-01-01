/**
 * Original Bold Editorial vector illustration depicting study essentials:
 * code card, open exam notebook, stacked textbooks, pencil & highlighter.
 * Generous viewBox padding prevents clipping at all screen sizes and float offsets.
 */
export function HeroArtwork() {
  return (
    <svg
      viewBox="0 0 420 316"
      className="mx-auto block h-auto w-[52%] max-w-[176px] select-none sm:w-[70%] sm:max-w-[300px] lg:w-full lg:max-w-[400px]"
      role="img"
      aria-label="Bold editorial illustration of a code card, open textbook, stacked B.Tech books, pencil, and exam checkmark"
    >
      <defs>
        <pattern id="edDots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="1.4" fill="currentColor" opacity="0.18" />
        </pattern>
      </defs>

      {/* Halftone backdrop well inside safe margin */}
      <rect
        x="18"
        y="20"
        width="384"
        height="276"
        rx="20"
        fill="url(#edDots)"
        className="editorial-dots"
      />

      {/* Stacked B.Tech textbooks (bottom-left) */}
      <g transform="translate(26, 134)">
        {/* Shadow */}
        <rect x="6" y="76" width="136" height="28" rx="6" fill="#0f172a" />
        <rect x="0" y="70" width="136" height="28" rx="6" fill="#be123c" stroke="#0f172a" strokeWidth="3" />
        <rect x="14" y="81" width="56" height="6" rx="3" fill="#ffe4e6" />

        <rect x="10" y="42" width="118" height="28" rx="6" fill="#0f172a" />
        <rect x="4" y="36" width="118" height="28" rx="6" fill="#047857" stroke="#0f172a" strokeWidth="3" />
        <rect x="18" y="47" width="48" height="6" rx="3" fill="#d1fae5" />

        <rect x="16" y="8" width="104" height="28" rx="6" fill="#0f172a" />
        <rect x="10" y="2" width="104" height="28" rx="6" fill="#fde68a" stroke="#0f172a" strokeWidth="3" />
        <rect x="24" y="13" width="42" height="6" rx="3" fill="#0f172a" opacity="0.7" />
      </g>

      {/* Angled pencil (top-left editorial accent, clearly visible above books) */}
      <g transform="translate(24, 96) rotate(-22)" className="art-float-alt">
        <rect x="0" y="0" width="96" height="18" rx="4" fill="#fbbf24" stroke="#0f172a" strokeWidth="3" />
        <rect x="0" y="0" width="18" height="18" rx="3" fill="#fda4af" stroke="#0f172a" strokeWidth="3" />
        <path d="M96 0 L116 9 L96 18 Z" fill="#fef3c7" stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
        <path d="M109 6 L116 9 L109 12 Z" fill="#0f172a" />
      </g>

      {/* Offset hard-shadow code window (top-right) */}
      <g transform="translate(172, 34)" className="art-float-slow">
        <rect x="8" y="8" width="212" height="122" rx="14" fill="#0f172a" />
        <rect x="0" y="0" width="212" height="122" rx="14" fill="#fffaf5" stroke="#0f172a" strokeWidth="3" />
        <rect x="0" y="0" width="212" height="30" rx="12" fill="#be123c" stroke="#0f172a" strokeWidth="3" />
        <circle cx="18" cy="15" r="4.5" fill="#fde68a" />
        <circle cx="34" cy="15" r="4.5" fill="#fffaf5" />
        <circle cx="50" cy="15" r="4.5" fill="#6ee7b7" />
        <text
          x="18"
          y="60"
          fill="#0f172a"
          fontFamily="ui-monospace, SFMono-Regular, monospace"
          fontSize="16"
          fontWeight="700"
        >
          {'<StudyHub />'}
        </text>
        <rect x="18" y="74" width="132" height="8" rx="4" fill="#fda4af" />
        <rect x="18" y="90" width="94" height="8" rx="4" fill="#0f172a" opacity="0.2" />
        <rect x="142" y="88" width="52" height="16" rx="8" fill="#047857" />
        <text
          x="168"
          y="100"
          textAnchor="middle"
          fill="#ffffff"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          fontSize="10"
          fontWeight="700"
        >
          OPEN
        </text>
      </g>

      {/* Open exam notebook / formula sheet (bottom-right) */}
      <g transform="translate(132, 186)">
        <rect x="8" y="8" width="240" height="88" rx="12" fill="#0f172a" />
        <rect x="0" y="0" width="240" height="88" rx="12" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
        <line x1="120" y1="0" x2="120" y2="88" stroke="#0f172a" strokeWidth="3" />
        {/* Left page: notes lines */}
        <rect x="18" y="18" width="76" height="8" rx="4" fill="#be123c" />
        <rect x="18" y="36" width="84" height="6" rx="3" fill="#0f172a" opacity="0.22" />
        <rect x="18" y="50" width="70" height="6" rx="3" fill="#0f172a" opacity="0.22" />
        <rect x="18" y="64" width="80" height="6" rx="3" fill="#0f172a" opacity="0.22" />
        {/* Right page: formula + green check badge */}
        <text
          x="136"
          y="36"
          fill="#0f172a"
          fontFamily="ui-serif, Georgia, serif"
          fontSize="20"
          fontWeight="700"
        >
          {'Σ f(x)'}
        </text>
        <rect x="136" y="48" width="52" height="6" rx="3" fill="#0f172a" opacity="0.22" />
        <rect x="136" y="62" width="40" height="6" rx="3" fill="#0f172a" opacity="0.22" />
        <circle cx="206" cy="56" r="16" fill="#047857" stroke="#0f172a" strokeWidth="2.5" />
        <path
          d="M198 56l5.5 5.5 10.5-11"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Rotated issue stamp inside safe margin */}
      <g transform="translate(82, 260) rotate(-9)">
        <rect
          x="-50"
          y="-20"
          width="100"
          height="40"
          rx="20"
          fill="#fbbf24"
          stroke="#0f172a"
          strokeWidth="3"
        />
        <text
          x="0"
          y="5"
          textAnchor="middle"
          fill="#0f172a"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          fontSize="12"
          fontWeight="800"
          letterSpacing="0.04em"
        >
          VOL. 2027
        </text>
      </g>
    </svg>
  );
}
