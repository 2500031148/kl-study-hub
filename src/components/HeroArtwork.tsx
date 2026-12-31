export type HeroStyle = 'night' | 'editorial' | 'playful';

/**
 * Original vector illustrations depicting books, code, and student campus life.
 * Zero external requests, zero copyrighted or university-owned imagery.
 */
export function HeroArtwork({ style }: { style: HeroStyle }) {
  if (style === 'editorial') {
    return (
      <svg
        viewBox="0 0 380 280"
        className="h-auto w-full max-w-[380px] select-none"
        role="img"
        aria-label="Editorial illustration of an open textbook, code card, and campus arches"
      >
        <defs>
          <pattern id="edDots" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.4" fill="currentColor" opacity="0.16" />
          </pattern>
        </defs>
        <rect x="8" y="8" width="364" height="264" rx="18" fill="url(#edDots)" className="editorial-dots" />

        {/* Campus arch silhouette */}
        <g transform="translate(26, 46)">
          <rect x="0" y="72" width="180" height="84" rx="6" fill="#0f172a" />
          <path d="M22 156v-44a22 22 0 0 1 44 0v44Z" fill="#fffaf5" />
          <path d="M92 156v-52a26 26 0 0 1 52 0v52Z" fill="#be123c" />
          <rect x="18" y="54" width="144" height="18" rx="4" fill="#be123c" />
          <circle cx="90" cy="30" r="16" fill="#fbbf24" stroke="#0f172a" strokeWidth="3" />
        </g>

        {/* Offset hard-shadow code card */}
        <g transform="translate(154, 24)" className="art-float-slow">
          <rect x="8" y="8" width="194" height="114" rx="12" fill="#0f172a" />
          <rect x="0" y="0" width="194" height="114" rx="12" fill="#fffaf5" stroke="#0f172a" strokeWidth="3" />
          <rect x="0" y="0" width="194" height="26" rx="10" fill="#be123c" stroke="#0f172a" strokeWidth="3" />
          <circle cx="18" cy="13" r="4" fill="#fde68a" />
          <circle cx="32" cy="13" r="4" fill="#fffaf5" />
          <circle cx="46" cy="13" r="4" fill="#6ee7b7" />
          <text x="18" y="56" fill="#0f172a" fontFamily="ui-monospace, monospace" fontSize="15" fontWeight="700">{'<StudyHub />'}</text>
          <rect x="18" y="68" width="126" height="8" rx="4" fill="#fda4af" />
          <rect x="18" y="84" width="96" height="8" rx="4" fill="#0f172a" opacity="0.2" />
          <rect x="132" y="82" width="44" height="14" rx="7" fill="#047857" />
        </g>

        {/* Open textbook stack */}
        <g transform="translate(116, 174)">
          <rect x="8" y="8" width="218" height="68" rx="10" fill="#0f172a" />
          <rect x="0" y="0" width="218" height="68" rx="10" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
          <line x1="109" y1="0" x2="109" y2="68" stroke="#0f172a" strokeWidth="3" />
          <rect x="18" y="16" width="70" height="7" rx="3.5" fill="#be123c" />
          <rect x="18" y="30" width="60" height="6" rx="3" fill="#0f172a" opacity="0.2" />
          <rect x="18" y="42" width="74" height="6" rx="3" fill="#0f172a" opacity="0.2" />
          <rect x="128" y="16" width="72" height="7" rx="3.5" fill="#047857" />
          <rect x="128" y="30" width="54" height="6" rx="3" fill="#0f172a" opacity="0.2" />
          <rect x="128" y="42" width="68" height="6" rx="3" fill="#0f172a" opacity="0.2" />
        </g>

        {/* Rotated editorial issue stamp */}
        <g transform="translate(64, 212) rotate(-11)">
          <rect x="-46" y="-20" width="92" height="40" rx="20" fill="#fbbf24" stroke="#0f172a" strokeWidth="3" />
          <text x="0" y="5" textAnchor="middle" fill="#0f172a" fontFamily="ui-sans-serif, system-ui, sans-serif" fontSize="12" fontWeight="800">VOL. 2027</text>
        </g>
      </svg>
    );
  }

  if (style === 'playful') {
    return (
      <svg
        viewBox="0 0 380 280"
        className="h-auto w-full max-w-[380px] select-none"
        role="img"
        aria-label="Playful illustration of a spiral notebook, coffee cup, laptop, and campus trees"
      >
        {/* Soft background blobs */}
        <circle cx="90" cy="90" r="68" fill="#fecdd3" opacity="0.7" />
        <circle cx="282" cy="186" r="72" fill="#a7f3d0" opacity="0.6" />
        <circle cx="272" cy="70" r="40" fill="#fde68a" opacity="0.7" />

        {/* Campus trees & tiny pavilion */}
        <g transform="translate(36, 152)">
          <rect x="28" y="58" width="12" height="40" rx="6" fill="#78350f" />
          <circle cx="34" cy="40" r="32" fill="#10b981" />
          <circle cx="52" cy="52" r="18" fill="#34d399" />
          <rect x="278" y="42" width="10" height="52" rx="5" fill="#78350f" />
          <circle cx="283" cy="28" r="26" fill="#059669" />
        </g>

        {/* Spiral notebook */}
        <g transform="translate(86, 48) rotate(-4)" className="art-float-slow">
          <rect x="0" y="0" width="146" height="178" rx="18" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
          <rect x="0" y="0" width="146" height="36" rx="16" fill="#e11d48" />
          {/* Spiral rings */}
          <rect x="22" y="-10" width="10" height="22" rx="5" fill="#0f172a" />
          <rect x="52" y="-10" width="10" height="22" rx="5" fill="#0f172a" />
          <rect x="82" y="-10" width="10" height="22" rx="5" fill="#0f172a" />
          <rect x="112" y="-10" width="10" height="22" rx="5" fill="#0f172a" />
          <text x="18" y="24" fill="#ffffff" fontSize="13" fontWeight="800" fontFamily="ui-sans-serif, system-ui, sans-serif">NOTES 101</text>
          {/* Ruled lines + highlighter */}
          <rect x="18" y="54" width="96" height="10" rx="5" fill="#fde68a" />
          <line x1="18" y1="80" x2="126" y2="80" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="18" y1="100" x2="112" y2="100" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="18" y1="120" x2="122" y2="120" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="18" y="138" width="54" height="22" rx="11" fill="#d1fae5" />
          <text x="45" y="153" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif">PYQs ✓</text>
        </g>

        {/* Sticker: Code pill */}
        <g transform="translate(216, 62) rotate(7)" className="art-float-alt">
          <rect x="0" y="0" width="104" height="44" rx="14" fill="#0f172a" />
          <text x="52" y="27" textAnchor="middle" fill="#fda4af" fontFamily="ui-monospace, monospace" fontSize="15" fontWeight="700">{'{ code }'}</text>
        </g>

        {/* Stacked books */}
        <g transform="translate(174, 178)">
          <rect x="0" y="34" width="144" height="30" rx="10" fill="#be123c" stroke="#0f172a" strokeWidth="2.5" />
          <rect x="14" y="42" width="60" height="6" rx="3" fill="#ffe4e6" />
          <rect x="12" y="4" width="124" height="30" rx="10" fill="#047857" stroke="#0f172a" strokeWidth="2.5" />
          <rect x="26" y="12" width="50" height="6" rx="3" fill="#d1fae5" />
        </g>

        {/* Friendly coffee cup */}
        <g transform="translate(256, 120)">
          <path d="M12 -14c0-6 5-6 5-12M24 -14c0-6 5-6 5-12" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M0 0h38v28a14 14 0 0 1-14 14H14A14 14 0 0 1 0 28Z" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
          <path d="M38 8h8a8 8 0 0 1 0 16h-8" fill="none" stroke="#0f172a" strokeWidth="2.5" />
          <circle cx="13" cy="18" r="2.2" fill="#0f172a" />
          <circle cx="25" cy="18" r="2.2" fill="#0f172a" />
          <path d="M14 25c3 3 7 3 10 0" stroke="#e11d48" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
      </svg>
    );
  }

  // Default Direction A: Night Study (soft rose/amber glow)
  return (
    <svg
      viewBox="0 0 380 280"
      className="h-auto w-full max-w-[380px] select-none"
      role="img"
      aria-label="Night study illustration showing a glowing laptop, textbooks, lamp, coffee mug, and campus skyline"
    >
      <defs>
        <radialGradient id="lampGlow" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#fb7185" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#0f0a1a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="screenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#4c0519" />
        </linearGradient>
      </defs>

      {/* Soft ambient glow */}
      <ellipse cx="195" cy="135" rx="165" ry="120" fill="url(#lampGlow)" />

      {/* Subtle blueprint grid */}
      <g opacity="0.12" stroke="#fda4af" strokeWidth="1">
        <line x1="20" y1="70" x2="360" y2="70" />
        <line x1="20" y1="130" x2="360" y2="130" />
        <line x1="20" y1="190" x2="360" y2="190" />
        <line x1="100" y1="20" x2="100" y2="250" />
        <line x1="190" y1="20" x2="190" y2="250" />
        <line x1="280" y1="20" x2="280" y2="250" />
      </g>

      {/* Crescent moon & stars */}
      <path d="M312 34a20 20 0 1 0 22 28 16 16 0 1 1-22-28Z" fill="#fde68a" />
      <circle cx="76" cy="54" r="2.2" fill="#fda4af" />
      <circle cx="132" cy="36" r="1.8" fill="#fef08a" />
      <circle cx="258" cy="48" r="2" fill="#ffffff" opacity="0.8" />
      <circle cx="342" cy="108" r="1.8" fill="#fda4af" opacity="0.8" />

      {/* Distant campus silhouette */}
      <g fill="#ffffff" opacity="0.09">
        <rect x="28" y="168" width="52" height="58" rx="4" />
        <rect x="44" y="152" width="20" height="16" rx="2" />
        <rect x="296" y="160" width="58" height="66" rx="4" />
        <path d="M312 160l13-18 13 18Z" />
      </g>

      {/* Desk surface */}
      <rect x="34" y="220" width="312" height="10" rx="5" fill="#ffffff" opacity="0.16" />

      {/* Glowing laptop with code */}
      <g transform="translate(106, 98)" className="art-float-slow">
        <rect x="0" y="0" width="174" height="114" rx="12" fill="url(#screenGrad)" stroke="#fda4af" strokeWidth="2.5" />
        <rect x="14" y="16" width="146" height="82" rx="6" fill="#090613" opacity="0.72" />
        <text x="26" y="42" fill="#fda4af" fontFamily="ui-monospace, monospace" fontSize="13" fontWeight="700">{'const hub = () =>'}</text>
        <text x="36" y="62" fill="#6ee7b7" fontFamily="ui-monospace, monospace" fontSize="12">{'notes + pyqs;'}</text>
        <text x="26" y="82" fill="#fde68a" fontFamily="ui-monospace, monospace" fontSize="12">{'// 2AM exam prep'}</text>
        <rect x="146" y="72" width="6" height="12" rx="2" fill="#fb7185" />
        <path d="M-18 114h210l-12 10H-6Z" fill="#cbd5e1" opacity="0.88" />
      </g>

      {/* Stacked textbooks on left */}
      <g transform="translate(46, 174)">
        <rect x="0" y="26" width="66" height="20" rx="5" fill="#be123c" />
        <rect x="6" y="32" width="38" height="4" rx="2" fill="#ffe4e6" opacity="0.7" />
        <rect x="4" y="8" width="58" height="18" rx="5" fill="#f59e0b" />
        <rect x="10" y="14" width="32" height="3.5" rx="1.7" fill="#fef3c7" opacity="0.85" />
      </g>

      {/* Steaming chai/coffee mug on right */}
      <g transform="translate(288, 180)">
        <path d="M10 -10c0-5 4-5 4-10M20 -10c0-5 4-5 4-10" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.85" />
        <rect x="0" y="0" width="32" height="38" rx="8" fill="#1e1b4b" stroke="#fda4af" strokeWidth="2" />
        <path d="M32 10h6a6 6 0 0 1 0 12h-6" fill="none" stroke="#fda4af" strokeWidth="2" />
      </g>

      {/* Floating note badge */}
      <g transform="translate(26, 82)" className="art-float-alt">
        <rect x="0" y="0" width="70" height="30" rx="15" fill="#fb7185" fillOpacity="0.22" stroke="#fda4af" strokeWidth="1.5" />
        <text x="35" y="19" textAnchor="middle" fill="#ffe4e6" fontSize="11" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif">Sem OK ✓</text>
      </g>
    </svg>
  );
}
