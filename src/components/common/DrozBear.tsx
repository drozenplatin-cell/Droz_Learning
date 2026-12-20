import React, { useId } from 'react';

interface DrozBearProps {
  className?: string;
  size?: number;
  withShirt?: boolean;
  withGradCap?: boolean;
  expression?: 'happy' | 'encouraging' | 'waving';
}

export const DrozBear: React.FC<DrozBearProps> = ({
  className = '',
  size = 64,
  withShirt = true,
  withGradCap = false
}) => {
  const uid = useId().replace(/:/g, '');
  const bearFurId = `bearFur-${uid}`;
  const innerEarId = `innerEar-${uid}`;
  const shirtBlueId = `shirtBlue-${uid}`;
  const capGradId = `capGrad-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-md select-none ${className}`}
    >
      <defs>
        {/* Fur gradients */}
        <linearGradient id={bearFurId} x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f59e0b" />
          <stop offset="0.6" stopColor="#d97706" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id={innerEarId} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fef3c7" />
          <stop offset="1" stopColor="#fed7aa" />
        </linearGradient>
        <linearGradient id={shirtBlueId} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#1e40af" />
          <stop offset="1" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id={capGradId} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#0f172a" />
          <stop offset="1" stopColor="#1e293b" />
        </linearGradient>
      </defs>

      {/* Left Ear */}
      <circle cx="34" cy="30" r="16" fill={`url(#${bearFurId})`} />
      <circle cx="34" cy="30" r="9" fill={`url(#${innerEarId})`} />

      {/* Right Ear */}
      <circle cx="86" cy="30" r="16" fill={`url(#${bearFurId})`} />
      <circle cx="86" cy="30" r="9" fill={`url(#${innerEarId})`} />

      {/* Head */}
      <ellipse cx="60" cy="56" rx="36" ry="34" fill={`url(#${bearFurId})`} />

      {/* Cheeks blush */}
      <ellipse cx="36" cy="65" rx="6" ry="4" fill="#fb7185" opacity="0.4" />
      <ellipse cx="84" cy="65" rx="6" ry="4" fill="#fb7185" opacity="0.4" />

      {/* Eyes */}
      <ellipse cx="46" cy="50" rx="5" ry="6.5" fill="#0f172a" />
      <circle cx="44.5" cy="48" r="2" fill="#ffffff" />
      <circle cx="48" cy="52" r="1" fill="#ffffff" />

      <ellipse cx="74" cy="50" rx="5" ry="6.5" fill="#0f172a" />
      <circle cx="72.5" cy="48" r="2" fill="#ffffff" />
      <circle cx="76" cy="52" r="1" fill="#ffffff" />

      {/* Snout */}
      <ellipse cx="60" cy="64" rx="15" ry="11" fill={`url(#${innerEarId})`} />

      {/* Nose */}
      <path
        d="M54 59 C54 56, 66 56, 66 59 C66 63, 62 65, 60 65 C58 65, 54 63, 54 59 Z"
        fill="#0f172a"
      />
      <circle cx="58" cy="58.5" r="1" fill="#ffffff" opacity="0.7" />

      {/* Smile */}
      <path
        d="M54 68 Q60 74 66 68"
        stroke="#0f172a"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* Eyebrows */}
      <path d="M42 42 Q47 39 52 42" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M68 42 Q73 39 78 42" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" fill="none" />

      {/* Optional Graduation Cap */}
      {withGradCap && (
        <g transform="translate(60, 22) scale(0.85) translate(-60, -22)">
          <polygon points="60,6 92,20 60,32 28,20" fill={`url(#${capGradId})`} />
          <polygon points="60,6 92,20 60,32 28,20" stroke="#facc15" strokeWidth="1.5" />
          <rect x="42" y="24" width="36" height="12" rx="4" fill="#0f172a" />
          <path d="M60 20 L84 28 L84 40" stroke="#facc15" strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="84" cy="42" r="3" fill="#facc15" />
        </g>
      )}

      {/* Shirt & Droz Letter "D" */}
      {withShirt && (
        <g>
          {/* Shoulders / Shirt Body */}
          <path
            d="M28 85 Q60 76 92 85 C96 98 100 114 100 120 L20 120 C20 114 24 98 28 85 Z"
            fill={`url(#${shirtBlueId})`}
          />
          {/* Collar */}
          <path d="M48 82 L60 94 L72 82" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.9" />
          {/* The Droz 'D' letter on the shirt */}
          <text
            x="60"
            y="112"
            fill="#ffffff"
            fontSize="18"
            fontWeight="900"
            fontFamily="var(--font-display), sans-serif"
            textAnchor="middle"
          >
            D
          </text>
        </g>
      )}
    </svg>
  );
};
