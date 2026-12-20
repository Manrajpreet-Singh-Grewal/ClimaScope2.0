import { motion, useReducedMotion } from 'framer-motion';

interface LogoProps {
  size?: number;
}

export function Logo({ size = 28 }: LogoProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Inner meridian globe ring */}
      <circle
        cx="18"
        cy="18"
        r="10.5"
        stroke="rgba(34,211,238,0.45)"
        strokeWidth="1.4"
      />
      <ellipse
        cx="18"
        cy="18"
        rx="4.6"
        ry="10.5"
        stroke="rgba(148,163,184,0.28)"
        strokeWidth="1.1"
      />
      {/* Climate sine-wave curve */}
      <path
        d="M8.5 18.5C11 14 13.5 22.5 16 17.5C18.5 12.5 21 21 23.5 15.5C25 12.5 26.5 16.5 27.5 15"
        stroke="#22D3EE"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tilted solar orbit ring */}
      <motion.g
        style={{ originX: '18px', originY: '18px' }}
        animate={shouldReduceMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
      >
        <ellipse
          cx="18"
          cy="18"
          rx="15.5"
          ry="6.8"
          transform="rotate(-24 18 18)"
          stroke="rgba(245,158,11,0.55)"
          strokeWidth="1.2"
        />
        <circle cx="32.2" cy="11.7" r="2.1" fill="#F59E0B" />
      </motion.g>
    </svg>
  );
}
