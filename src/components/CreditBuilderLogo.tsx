import React from 'react';

interface CreditBuilderLogoProps {
  size?: number | string;
  className?: string;
  idPrefix?: string;
}

export const CreditBuilderLogo: React.FC<CreditBuilderLogoProps> = ({
  size = 32,
  className = '',
  idPrefix = 'cb-logo',
}) => {
  const bgGradId = `${idPrefix}-bg`;
  const sparkGradId = `${idPrefix}-spark`;

  return (
    <svg
      viewBox="0 0 36 36"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      aria-label="CreditBuilder Logo"
    >
      <defs>
        <linearGradient id={bgGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id={sparkGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#A7F3D0" />
        </linearGradient>
      </defs>

      {/* Base Squircle Container */}
      <rect width="36" height="36" rx="8" fill={`url(#${bgGradId})`} />

      {/* Outer Modern 'C' Arc in Deep Obsidian */}
      <path
        d="M24.5 11 C22.2 9.5 19.5 8.5 16.5 8.5 C10.8 8.5 6.5 12.8 6.5 18 C6.5 23.2 10.8 27.5 16.5 27.5 C19.5 27.5 22.2 26.5 24.5 25"
        stroke="#050B18"
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Inner Cash-Flow Growth Pillars / Credit Velocity Steps */}
      <rect x="13.5" y="18.5" width="2.8" height="5.5" rx="1.4" fill="#050B18" />
      <rect x="17.8" y="15" width="2.8" height="9" rx="1.4" fill="#050B18" />
      <rect x="22.2" y="11.5" width="2.8" height="12.5" rx="1.4" fill="#050B18" />

      {/* Milestone Trust Spark on Apex */}
      <circle cx="23.6" cy="11.5" r="1.5" fill={`url(#${sparkGradId})`} />
    </svg>
  );
};
