import React from 'react'

const BUTTON_VARIANTS = {
  primary: 'bg-zinc-950 hover:bg-zinc-800 text-white border border-transparent shadow-sm',
  accent: 'bg-indigo-600 hover:bg-indigo-700 text-white border border-transparent shadow-sm',
  secondary: 'bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-200 shadow-sm',
  ghost: 'bg-transparent hover:bg-zinc-100 text-zinc-700 border border-transparent',
  danger: 'bg-rose-600 hover:bg-rose-700 text-white border border-transparent shadow-sm'
}

const BUTTON_SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2 text-sm rounded-xl',
  lg: 'px-5 py-2.5 text-sm rounded-xl'
}

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}) => (
  <button
    className={`inline-flex items-center justify-center font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${
      BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary
    } ${BUTTON_SIZES[size] || BUTTON_SIZES.md} ${className}`}
    {...props}
  >
    {children}
  </button>
)

const BADGE_VARIANTS = {
  neutral: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  brand: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-rose-50 text-rose-700 border-rose-200'
}

export const Badge = ({ children, variant = 'neutral', className = '' }) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
      BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral
    } ${className}`}
  >
    {children}
  </span>
)

export const Card = ({ children, className = '', padding = 'p-5 sm:p-6', ...props }) => (
  <div
    className={`bg-white rounded-2xl border border-zinc-200/90 shadow-sm ${padding} ${className}`}
    {...props}
  >
    {children}
  </div>
)

export const PageHeader = ({ title, description, actions, badge }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">{title}</h1>
        {badge}
      </div>
      {description && <p className="text-sm text-zinc-500 mt-1">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
  </div>
)

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="bg-white rounded-2xl border border-dashed border-zinc-300 p-10 text-center">
    {Icon && (
      <div className="w-11 h-11 rounded-xl bg-zinc-100 text-zinc-500 flex items-center justify-center mx-auto mb-3">
        <Icon className="w-5 h-5" />
      </div>
    )}
    <h3 className="text-sm font-semibold text-zinc-900">{title}</h3>
    {description && <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
)

export const SkeletonCard = ({ className = 'h-32' }) => (
  <div className={`animate-pulse bg-zinc-200/70 rounded-2xl ${className}`} />
)
