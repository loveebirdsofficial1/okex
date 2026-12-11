import { useId } from 'react';

const FONT = 'Sora, Manrope, system-ui, -apple-system, sans-serif';

function useBrandIds() {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return {
    gold: `okx-gold-${raw}`,
    shine: `okx-shine-${raw}`,
    text: `okx-text-${raw}`,
  };
}

function MarkGlyph({ gold, shine }) {
  return (
    <g>
      <circle cx="24" cy="24" r="22" fill="#0B0C0F" />
      <circle cx="24" cy="24" r="22" fill={`url(#${shine})`} />
      <circle
        cx="24"
        cy="24"
        r="20.9"
        fill="none"
        stroke={`url(#${gold})`}
        strokeWidth="1.5"
      />
      <circle
        cx="24"
        cy="24"
        r="17.4"
        fill="none"
        stroke="#D4AF37"
        strokeOpacity="0.22"
        strokeWidth="0.9"
      />

      {/* O */}
      <circle
        cx="15.9"
        cy="24"
        r="6.5"
        fill="none"
        stroke={`url(#${gold})`}
        strokeWidth="3.4"
      />

      {/* K — the upper arm becomes a rising arrow */}
      <path
        d="M27.4 15.7V32.3"
        fill="none"
        stroke={`url(#${gold})`}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M27.4 24L36.3 14.8"
        fill="none"
        stroke={`url(#${gold})`}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M27.4 24L35.2 32.4"
        fill="none"
        stroke={`url(#${gold})`}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M32.2 14.8H36.3V18.9"
        fill="none"
        stroke={`url(#${gold})`}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

export function BrandMark({ className = 'h-10 w-10' }) {
  const { gold, shine } = useBrandIds();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label="Ok Exchange"
    >
      <defs>
        <linearGradient
          id={gold}
          x1="11"
          y1="3"
          x2="37"
          y2="45"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#F8EAB0" />
          <stop offset="0.4" stopColor="#E2C264" />
          <stop offset="0.72" stopColor="#C9A237" />
          <stop offset="1" stopColor="#8F6C1D" />
        </linearGradient>
        <linearGradient
          id={shine}
          x1="6"
          y1="4"
          x2="30"
          y2="42"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFFFFF" stopOpacity="0.16" />
          <stop offset="0.45" stopColor="#FFFFFF" stopOpacity="0.03" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <MarkGlyph gold={gold} shine={shine} />
    </svg>
  );
}

export default function BrandLogo({ className = 'h-12 w-auto' }) {
  const { gold, shine, text } = useBrandIds();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 146 56"
      className={className}
      role="img"
      aria-label="Ok Exchange"
    >
      <defs>
        <linearGradient
          id={gold}
          x1="11"
          y1="3"
          x2="37"
          y2="45"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#F8EAB0" />
          <stop offset="0.4" stopColor="#E2C264" />
          <stop offset="0.72" stopColor="#C9A237" />
          <stop offset="1" stopColor="#8F6C1D" />
        </linearGradient>
        <linearGradient
          id={shine}
          x1="6"
          y1="4"
          x2="30"
          y2="42"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFFFFF" stopOpacity="0.16" />
          <stop offset="0.45" stopColor="#FFFFFF" stopOpacity="0.03" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={text} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#F8EAB0" />
          <stop offset="0.45" stopColor="#E2C264" />
          <stop offset="0.75" stopColor="#C9A237" />
          <stop offset="1" stopColor="#9C7A24" />
        </linearGradient>
      </defs>

      <g transform="translate(2 4)">
        <MarkGlyph gold={gold} shine={shine} />
      </g>

      <text
        x="60"
        y="27.5"
        fontFamily={FONT}
        fontSize="22"
        fontWeight="800"
        letterSpacing="-0.6"
        fill={`url(#${text})`}
      >
        OK
      </text>
      <text
        x="60"
        y="45"
        fontFamily={FONT}
        fontSize="10.5"
        fontWeight="600"
        letterSpacing="2.35"
        fill="#EDE6D6"
      >
        EXCHANGE
      </text>
    </svg>
  );
}
