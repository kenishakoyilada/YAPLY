import React from 'react';

interface YaplyLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export const YaplyLogo: React.FC<YaplyLogoProps> = ({
  size = 34,
  showWordmark = true,
  className = '',
}) => {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="yaplyBubbleGrad" x1="10" y1="8" x2="54" y2="54" gradientUnits="userSpaceOnUse">
            <stop stopColor="#A855F7" />
            <stop offset="0.55" stopColor="#7C3AED" />
            <stop offset="1" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="18" fill="#12121D" />
        <rect
          x="1"
          y="1"
          width="62"
          height="62"
          rx="17"
          stroke="url(#yaplyBubbleGrad)"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        {/* Speech bubble outline */}
        <path
          d="M15 24C15 17.9249 19.9249 13 26 13H38C44.0751 13 49 17.9249 49 24V31C49 37.0751 44.0751 42 38 42H28.5L19.5 49.5V41.5C16.75 39.4 15 35.4 15 31V24Z"
          fill="#0B0B12"
          stroke="url(#yaplyBubbleGrad)"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Sound wave bars */}
        <path d="M23.5 29.5V25.5" stroke="#A855F7" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M29.2 33.5V21.5" stroke="#C084FC" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M34.9 31V24" stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M40.6 33.5V21.5" stroke="#22D3EE" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
      {showWordmark && (
        <span className="font-display text-lg font-extrabold tracking-tight text-white">
          YAP<span className="text-[#22D3EE]">LY</span>
        </span>
      )}
    </span>
  );
};
