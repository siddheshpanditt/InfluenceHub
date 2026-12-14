import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

const AuthHeader = ({ rightLinkTo = '/register', rightLinkLabel = 'Create Account' }) => {
  return (
    <header className="w-full border-b border-zinc-200/80 bg-white/85 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-zinc-950 text-white flex items-center justify-center font-bold text-xs">
              IH
            </div>
            <span className="font-semibold text-base tracking-tight text-zinc-950">
              InfluenceHub
            </span>
          </Link>
          <span className="hidden sm:inline text-zinc-300">|</span>
          <Link
            to="/"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 px-2.5 py-1.5 rounded-lg hover:bg-zinc-100 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/"
            className="sm:hidden inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-950 px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <Link
            to={rightLinkTo}
            className="text-xs sm:text-sm font-medium text-zinc-900 bg-zinc-100 hover:bg-zinc-200 px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap"
          >
            {rightLinkLabel}
          </Link>
        </div>
      </div>
    </header>
  )
}

export default AuthHeader
