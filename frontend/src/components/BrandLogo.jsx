import React from 'react'

/**
 * Custom architectural geometric mark for InfluenceHub.
 * Combines interlocking obsidian hub bars with terracotta signal pulse + emerald node.
 */
const BrandLogo = ({ size = 32, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    aria-label="InfluenceHub Logo"
  >
    <rect width="36" height="36" rx="10" fill="#111214" />
    <rect x="0.75" y="0.75" width="34.5" height="34.5" rx="9.25" stroke="#2A2A2E" strokeWidth="1.5" />
    {/* Left pillar ('I') + top signal node */}
    <rect x="9.5" y="14.5" width="3.75" height="12.5" rx="1.875" fill="#F7F6F2" />
    <circle cx="11.375" cy="10.25" r="2.25" fill="#EA580C" />
    {/* Connected Bridge + Right Creator Arc ('H' + Broadcast Signal) */}
    <path
      d="M17.5 10V26.5M26.5 13V26.5M17.5 18.25H26.5"
      stroke="#F7F6F2"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Emerald live intelligence dot */}
    <circle cx="26.5" cy="9.75" r="2" fill="#10B981" />
  </svg>
)

export default BrandLogo
