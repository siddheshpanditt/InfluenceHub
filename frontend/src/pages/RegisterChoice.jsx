import React from 'react'
import { Link } from 'react-router-dom'
import { Building2, Camera, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react'

const RegisterChoice = () => {
  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-5xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-zinc-200 text-xs font-medium text-zinc-700 mb-4 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-zinc-900" />
            <span>InfluenceHub Workspace Onboarding</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900 mb-3">
            Choose your workspace role
          </h1>
          <p className="text-base text-zinc-600 max-w-2xl mx-auto">
            Select how you collaborate on InfluenceHub. You can configure team permissions, agency workspaces, and creator profiles after onboarding.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            to="/register?type=company"
            className="group bg-white border border-zinc-200 rounded-2xl p-7 hover:border-zinc-400 hover:shadow-sm transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-zinc-900 text-white flex items-center justify-center mb-5">
                <Building2 className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-semibold text-zinc-900 mb-2">Brands, D2C & Agencies</h2>
              <p className="text-sm text-zinc-600 mb-6">
                Discover creators with AI matching, inspect authenticity evidence, run 11-stage campaigns, and forecast budget ROI in INR.
              </p>

              <ul className="space-y-3 mb-6 text-sm text-zinc-700">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>AI Discovery & side-by-side creator comparison</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Evidence-based fraud & engagement auditing</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>11-stage Kanban Campaign Studio & Contracts</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>DB-connected AI Copilot & executive reporting</span>
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-zinc-100 flex items-center justify-between text-sm font-medium text-zinc-900">
              <span>Create Brand Workspace</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            to="/creator-register"
            className="group bg-white border border-zinc-200 rounded-2xl p-7 hover:border-zinc-400 hover:shadow-sm transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center mb-5">
                <Camera className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-semibold text-zinc-900 mb-2">Creators & Influencers</h2>
              <p className="text-sm text-zinc-600 mb-6">
                Showcase your media kit, apply to curated brand briefs, submit deliverables, e-sign agreements, and track milestone payouts.
              </p>

              <ul className="space-y-3 mb-6 text-sm text-zinc-700">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Creator profile & verified media kit showcase</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Direct marketplace applications & negotiations</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Deliverable submission & brand approval tracker</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Digital contracts & INR invoice history</span>
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-zinc-100 flex items-center justify-between text-sm font-medium text-indigo-600">
              <span>Create Creator Account</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

        <div className="text-center mt-8 text-sm text-zinc-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-zinc-900 hover:underline">
            Sign in to your workspace
          </Link>
        </div>
      </div>
    </div>
  )
}

export default RegisterChoice
