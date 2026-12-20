import React from 'react';

interface DrozLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  theme?: 'dark' | 'light' | 'auto';
  showTagline?: boolean;
  animateText?: boolean;
  onClick?: () => void;
}

export const OFFICIAL_DROZ_LOGO_SRC =
  '/assets/aistudio/02_Droz_Learning_Official_Logo_fdaa2f4a.webp';

const BRAND_LETTERS = Array.from('Droz Learning');

export const DrozLogo: React.FC<DrozLogoProps> = ({
  className = '',
  size = 'md',
  theme = 'auto',
  showTagline = false,
  animateText = true,
  onClick,
}) => {
  const boxClass =
    size === 'sm'
      ? 'w-9 h-9 p-1 rounded-xl'
      : size === 'md'
      ? 'w-11 h-11 p-1.5 rounded-xl'
      : 'w-14 h-14 p-2 rounded-2xl';

  const titleColor =
    theme === 'light'
      ? 'text-[#0B1E47]'
      : theme === 'dark'
      ? 'text-white'
      : 'text-[#0B1E47] dark:text-white';

  const drozAccentColor =
    theme === 'dark'
      ? 'text-sky-300'
      : 'text-[#1D63ED] dark:text-sky-400';

  const taglineColor =
    theme === 'light'
      ? 'text-[#1D63ED]'
      : theme === 'dark'
      ? 'text-sky-200'
      : 'text-[#1D63ED] dark:text-sky-400';

  const content = (
    <>
      <div
        className={`${boxClass} bg-white shrink-0 flex items-center justify-center shadow-sm ring-1 ring-slate-200/90 dark:ring-white/15 transition-transform duration-200 group-hover:scale-105 overflow-hidden`}
      >
        <img
          src={OFFICIAL_DROZ_LOGO_SRC}
          alt="Droz Learning official geometric D symbol"
          className="w-full h-full object-contain"
        />
      </div>

      <div className="flex flex-col min-w-0">
        <span
          className={`font-extrabold tracking-tight leading-none whitespace-nowrap ${
            size === 'sm' ? 'text-base sm:text-lg' : size === 'md' ? 'text-lg sm:text-xl' : 'text-2xl'
          } ${titleColor}`}
          style={{ fontFamily: 'var(--font-display)' }}
          aria-label="Droz Learning"
        >
          {animateText ? (
            <span aria-hidden="true" className="inline-flex items-baseline">
              {BRAND_LETTERS.map((char, idx) =>
                char === ' ' ? (
                  <span key={idx} className="inline-block w-1.5" />
                ) : (
                  <span
                    key={idx}
                    className={`animate-droz-letter ${
                      idx < 4 ? drozAccentColor : ''
                    }`}
                    style={{ animationDelay: `${idx * 85}ms` }}
                  >
                    {char}
                  </span>
                ),
              )}
            </span>
          ) : (
            'Droz Learning'
          )}
        </span>
        {showTagline && (
          <span
            className={`font-semibold tracking-wide leading-tight whitespace-nowrap mt-0.5 ${
              size === 'sm' ? 'text-[10px]' : 'text-[11px]'
            } ${taglineColor}`}
          >
            Study Without Limits
          </span>
        )}
      </div>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`flex items-center gap-3 cursor-pointer group select-none text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63ED] rounded-xl whitespace-nowrap shrink-0 ${className}`}
        aria-label="Droz Learning Home"
      >
        {content}
      </button>
    );
  }

  return (
    <div className={`flex items-center gap-3 select-none whitespace-nowrap shrink-0 ${className}`}>
      {content}
    </div>
  );
};
