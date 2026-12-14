import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Search,
  ShieldCheck,
  Sparkles,
  BarChart3,
  Building2,
  Megaphone,
  Check,
  ChevronDown,
  ChevronUp,
  Layers,
  CreditCard,
  Globe
} from 'lucide-react'
import { AreaChart, Area, ResponsiveContainer, XAxis, Tooltip } from 'recharts'
import { useAuth } from '../contexts/AuthContext'
import Footer from '../components/Layout/Footer'

const PREVIEW_SERIES = [
  { day: 'Mon', reach: 120, eng: 8.5 },
  { day: 'Tue', reach: 148, eng: 9.8 },
  { day: 'Wed', reach: 175, eng: 11.4 },
  { day: 'Thu', reach: 210, eng: 14.1 },
  { day: 'Fri', reach: 245, eng: 16.8 }
]

const FAQS = [
  {
    q: 'Where does InfluenceHub creator data come from?',
    a: 'InfluenceHub pulls real public creator channels, subscriber counts, latest video views, and official URLs directly via free public YouTube RSS and channel metadata feeds—and supports on-demand lookup of any live @handle with zero fabricated statistics.'
  },
  {
    q: 'How does the AI Campaign Copilot interact with my workspace?',
    a: 'The Copilot queries your live MongoDB Atlas collections (creators, campaigns, budgets) and displays the exact tool executed. Before creating or mutating records, it asks for explicit user confirmation.'
  },
  {
    q: 'Are Razorpay and Stripe payments live or sandboxed?',
    a: 'Billing and payout workflows run strictly in Sandbox Mode until you configure live Razorpay or Stripe API keys in your backend environment. No real transactions are simulated.'
  },
  {
    q: 'Can marketing agencies manage multiple client brands?',
    a: 'Yes. The Agency Workspace provides multi-client retainers, brand switching, role-based access control, creator rosters, and shared executive reporting.'
  }
]

const getRoleHome = (userType) => {
  if (userType === 'influencer') return '/influencer-dashboard'
  if (userType === 'agency') return '/agency-dashboard'
  if (userType === 'admin') return '/admin-dashboard'
  return '/company-dashboard'
}

const Home = () => {
  const [openFaq, setOpenFaq] = useState(0)
  const [previewTab, setPreviewTab] = useState('overview')
  const { isAuthenticated, user } = useAuth()
  const roleHome = getRoleHome(user?.userType)

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 overflow-x-hidden">
      {/* Sticky Minimal SaaS Header */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-zinc-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center space-x-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-zinc-950 text-white flex items-center justify-center font-bold text-xs">
              IH
            </div>
            <span className="font-semibold text-base sm:text-lg tracking-tight text-zinc-950">
              InfluenceHub
            </span>
          </Link>

          <nav className="hidden lg:flex items-center space-x-6 text-sm font-medium text-zinc-600">
            <a href="#platform-overview" className="hover:text-zinc-950 transition-colors">Platform</a>
            <a href="#discovery" className="hover:text-zinc-950 transition-colors">Discovery</a>
            <a href="#intelligence" className="hover:text-zinc-950 transition-colors">Intelligence</a>
            <a href="#agency" className="hover:text-zinc-950 transition-colors">Agencies</a>
            <a href="#pricing" className="hover:text-zinc-950 transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-zinc-950 transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            {isAuthenticated ? (
              <Link
                to={roleHome}
                className="bg-zinc-950 hover:bg-zinc-800 text-white text-xs sm:text-sm font-medium px-3.5 sm:px-4 py-2 rounded-xl shadow-sm transition-colors whitespace-nowrap inline-flex items-center gap-1.5"
              >
                <span>Open Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-zinc-700 hover:text-zinc-950 text-xs sm:text-sm font-medium px-3 py-2 rounded-lg hover:bg-zinc-100 transition-colors whitespace-nowrap"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="bg-zinc-950 hover:bg-zinc-800 text-white text-xs sm:text-sm font-medium px-3.5 sm:px-4 py-2 rounded-xl shadow-sm transition-colors whitespace-nowrap"
                >
                  Start Free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 1. Hero Section */}
      <section className="saas-grid-bg border-b border-zinc-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-24">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white border border-zinc-200 text-xs font-medium text-zinc-700 shadow-sm mb-6">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>AI-Powered Creator Intelligence &amp; Marketing Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-zinc-950 leading-[1.08] mb-6">
              Creator Marketing, Powered by Intelligence.
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-zinc-600 leading-relaxed mb-8 max-w-2xl mx-auto">
              Discover the right creators, build smarter campaigns and measure real business impact with AI.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-14">
              <Link
                to={isAuthenticated ? roleHome : '/register'}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-zinc-950 hover:bg-zinc-800 text-white font-medium px-6 py-3 rounded-xl shadow-sm transition-all text-sm"
              >
                <span>{isAuthenticated ? 'Open Workspace' : 'Start Free'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-white hover:bg-zinc-50 text-zinc-900 font-medium px-6 py-3 rounded-xl border border-zinc-200 shadow-sm transition-all text-sm"
                >
                  <span>Sign In</span>
                </Link>
              )}
              <a
                href="#platform-overview"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-white hover:bg-zinc-50 text-zinc-900 font-medium px-6 py-3 rounded-xl border border-zinc-200 shadow-sm transition-all text-sm"
              >
                <span>Explore Platform</span>
              </a>
            </div>
          </div>

          {/* Interactive SaaS Dashboard Preview */}
          <div className="max-w-5xl mx-auto bg-white rounded-2xl border border-zinc-200 shadow-xl overflow-hidden">
            <div className="px-4 py-3 bg-zinc-50 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center space-x-1.5 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 shrink-0" />
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 shrink-0" />
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 shrink-0" />
                <span className="ml-2 text-xs font-medium text-zinc-500 truncate">InfluenceHub Workspace Preview</span>
              </div>
              <div className="flex space-x-1 bg-zinc-200/60 p-0.5 rounded-lg text-xs self-start sm:self-auto shrink-0">
                {['overview', 'discovery', 'copilot'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setPreviewTab(tab)}
                    className={`px-2.5 py-1 rounded-md font-medium capitalize transition-colors whitespace-nowrap ${
                      previewTab === tab ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-600'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5 sm:p-7">
              {previewTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/80">
                      <p className="text-xs text-zinc-500">Sample Campaign Reach</p>
                      <p className="text-2xl font-bold text-zinc-950 tabular-nums mt-0.5">1.34M</p>
                      <span className="text-[11px] text-emerald-700 font-medium">Demo Dataset Benchmark</span>
                    </div>
                    <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/80">
                      <p className="text-xs text-zinc-500">Pipeline Stages</p>
                      <p className="text-sm font-semibold text-zinc-900 mt-1">
                        Draft → Shortlist → Contract → Approval → ROI
                      </p>
                    </div>
                  </div>
                  <div className="lg:col-span-2 h-52 bg-zinc-50/70 rounded-xl border border-zinc-200/80 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-zinc-700">Campaign Reach Velocity (Sample)</span>
                      <span className="text-[11px] text-indigo-600 font-medium">Live Recharts Visualization</span>
                    </div>
                    <ResponsiveContainer width="100%" height={150}>
                      <AreaChart data={PREVIEW_SERIES}>
                        <XAxis dataKey="day" stroke="#a1a1aa" fontSize={11} />
                        <Tooltip />
                        <Area type="monotone" dataKey="reach" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.12} strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {previewTab === 'discovery' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { name: 'Tech Burner', handle: '@TechBurner', loc: 'New Delhi, India', eng: '4.8%', subs: '12.5M' },
                    { name: 'Technical Guruji', handle: '@TechnicalGuruji', loc: 'India', eng: '3.4%', subs: '23.7M' },
                    { name: 'MostlySane', handle: '@MostlySane', loc: 'Mumbai, India', eng: '5.1%', subs: '7.2M' }
                  ].map((c, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-zinc-200 bg-zinc-50/60">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold text-sm text-zinc-950">{c.name}</p>
                          <p className="text-xs text-zinc-500">{c.handle} · {c.loc}</p>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium border border-emerald-200">
                          Public Feed
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-zinc-200/80">
                        <div><span className="text-zinc-500 block">Subscribers</span><strong>{c.subs}</strong></div>
                        <div><span className="text-zinc-500 block">Est. Eng</span><strong className="text-emerald-700">{c.eng}</strong></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {previewTab === 'copilot' && (
                <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3 text-sm">
                  <div className="bg-zinc-950 text-white px-4 py-2.5 rounded-xl inline-block text-xs">
                    “Find top Indian technology YouTube creators”
                  </div>
                  <div className="bg-white border border-zinc-200 p-4 rounded-xl text-xs text-zinc-700 space-y-1">
                    <p className="font-semibold text-zinc-950">Tool executed: <code>influencers.find</code> (MongoDB Atlas)</p>
                    <p>• Technical Guruji (@TechnicalGuruji) — 23.7M subscribers</p>
                    <p>• Trakin Tech (@TrakinTech) — 15.6M subscribers</p>
                    <p>• Tech Burner (@TechBurner) — 12.5M subscribers</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Built For / Ecosystem Stack */}
      <section className="py-10 bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-5">
            Built with Production Infrastructure &amp; Open Standards
          </p>
          <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-12 text-sm font-semibold text-zinc-500">
            <span>FastAPI</span>
            <span>MongoDB Atlas</span>
            <span>JWT RBAC</span>
            <span>WebSockets</span>
            <span>Razorpay / Stripe Sandbox</span>
            <span>React + Vite</span>
          </div>
        </div>
      </section>

      {/* 3. Platform Overview + 4-8 Core Modules */}
      <section id="platform-overview" className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-2">Platform Overview</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 mb-4">
            One operating system for the entire creator lifecycle.
          </h2>
          <p className="text-zinc-600 text-base">
            Replace disconnected spreadsheets, manual DMs, and opaque agency markups with an integrated workspace for Brands, Creators, and Agencies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              id: 'discovery',
              icon: Search,
              title: 'AI Influencer Discovery',
              desc: 'Filter creators by country, city, language, engagement rate, content type, and INR/USD budget with transparent AI match explanations.'
            },
            {
              id: 'intelligence',
              icon: ShieldCheck,
              title: 'Creator Intelligence & Fraud Defense',
              desc: 'Deterministic engagement-to-follower checks and evidence-backed risk scoring — never fabricating unverified fake-follower claims.'
            },
            {
              id: 'campaigns',
              icon: Megaphone,
              title: '11-Stage Campaign Studio',
              desc: 'Track campaigns from Draft and Shortlisting through Contracting, Content Submissions, Brand Approvals, and ROI Tracking.'
            },
            {
              id: 'analytics',
              icon: BarChart3,
              title: 'AI-Powered Analytics & Reports',
              desc: 'Monitor campaign spending, reach, engagement, estimated CPA/ROI, and export structured CSV/PDF stakeholder reports.'
            },
            {
              id: 'agency',
              icon: Building2,
              title: 'Multi-Client Agency Workspace',
              desc: 'Manage multiple brand retainers, client creator rosters, team permissions, and GST invoicing from one command center.'
            },
            {
              id: 'billing',
              icon: CreditCard,
              title: 'Contracts & Sandbox Billing',
              desc: 'AI-assisted agreement drafting, dual-party digital signatures, GST invoices, and Razorpay/Stripe sandbox checkout workflows.'
            }
          ].map((item) => {
            const Icon = item.icon
            return (
              <div key={item.id} id={item.id} className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-zinc-100 text-zinc-900 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-semibold text-zinc-950 mb-2">{item.title}</h3>
                <p className="text-sm text-zinc-600 leading-relaxed">{item.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* 9. Product Architecture & Role Experiences */}
      <section className="py-16 bg-white border-y border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950 mb-3">
              Four Role-Tailored Portals
            </h2>
            <p className="text-sm sm:text-base text-zinc-600">
              Every stakeholder logs into a dedicated workspace backed by JWT role-based permissions.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { role: 'Brand Portal', path: '/login', desc: 'Campaign Studio, AI Discovery, Content Approvals & ROI Analytics.' },
              { role: 'Creator Portal', path: '/creator-login', desc: 'Media Kits, Brand Briefs, Deliverables, Contracts & Earnings.' },
              { role: 'Agency Console', path: '/login', desc: 'Multi-brand Retainers, Shared Reports & Client Rosters.' },
              { role: 'Super Admin', path: '/login', desc: 'Account Moderation, System Health & Security Audit Trail.' }
            ].map((p, idx) => (
              <Link
                key={idx}
                to={p.path}
                className="p-5 rounded-2xl border border-zinc-200 bg-zinc-50 hover:bg-white hover:border-zinc-300 transition-all block"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-zinc-950 text-sm">{p.role}</span>
                  <ArrowRight className="w-4 h-4 text-zinc-400" />
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed">{p.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Pricing */}
      <section id="pricing" className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-2">Pricing</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 mb-3">
            Transparent plans for growing teams.
          </h2>
          <p className="text-sm sm:text-base text-zinc-600">
            No opaque annual lock-ins. Start free and upgrade when your creator volume scales.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[
            {
              tier: 'Starter',
              price: '₹0',
              period: '/month',
              desc: 'For founders & solo creators getting started.',
              features: ['Up to 3 active campaigns', 'AI Discovery & Fraud Checks', 'Creator Marketplace access', 'Sandbox Contracts & GST Invoices']
            },
            {
              tier: 'Growth',
              price: '₹4,999',
              period: '/month',
              featured: true,
              desc: 'For scaling D2C brands & marketing teams.',
              features: ['Unlimited 11-stage campaigns', 'DB-Connected AI Copilot', 'Content Submission & Approvals', 'CSV & PDF Executive Reports']
            },
            {
              tier: 'Agency Pro',
              price: '₹14,999',
              period: '/month',
              desc: 'For agencies managing multiple brand clients.',
              features: ['Multi-Client Agency Console', 'Role-Based Access & Audit Trail', 'Real-Time WebSocket Alerts', 'Dedicated Support & API Access']
            }
          ].map((plan, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-between border ${
                plan.featured
                  ? 'bg-zinc-950 text-white border-zinc-950 shadow-xl'
                  : 'bg-white text-zinc-950 border-zinc-200 shadow-sm'
              }`}
            >
              <div>
                <h3 className="text-lg font-semibold mb-1">{plan.tier}</h3>
                <p className={`text-xs mb-5 ${plan.featured ? 'text-zinc-400' : 'text-zinc-500'}`}>{plan.desc}</p>
                <div className="mb-6">
                  <span className="text-3xl sm:text-4xl font-bold tabular-nums">{plan.price}</span>
                  <span className={`text-xs ml-1 ${plan.featured ? 'text-zinc-400' : 'text-zinc-500'}`}>{plan.period}</span>
                </div>
                <ul className="space-y-2.5 text-sm mb-8">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <Check className={`w-4 h-4 mt-0.5 shrink-0 ${plan.featured ? 'text-indigo-400' : 'text-indigo-600'}`} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/register"
                className={`text-center py-2.5 rounded-xl font-medium text-sm transition-colors ${
                  plan.featured
                    ? 'bg-white text-zinc-950 hover:bg-zinc-100'
                    : 'bg-zinc-950 text-white hover:bg-zinc-800'
                }`}
              >
                Start Free
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 11. Honest Data & Transparency Pledge (No fake testimonials) */}
      <section className="py-12 bg-white border-y border-zinc-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center space-x-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">
            <Globe className="w-4 h-4 text-indigo-600" />
            <span>Built on Verifiable Integrity</span>
          </div>
          <p className="text-base sm:text-lg text-zinc-700 leading-relaxed">
            InfluenceHub never fabricates customer logos, testimonials, or unverified influencer statistics.
            Try all four role workspaces live using our MongoDB-backed demo accounts.
          </p>
        </div>
      </section>

      {/* 12. FAQ */}
      <section id="faq" className="py-20 max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-950">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-medium text-sm text-zinc-950"
              >
                <span>{item.q}</span>
                {openFaq === idx ? <ChevronUp className="w-4 h-4 text-zinc-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />}
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-sm text-zinc-600 leading-relaxed border-t border-zinc-100 pt-3">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 13. Final CTA */}
      <section className="pb-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto bg-zinc-950 rounded-3xl p-8 sm:p-14 text-center text-white">
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight mb-4">
            Ready to modernize your creator program?
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base max-w-xl mx-auto mb-8">
            Launch your Brand, Creator, or Agency workspace in seconds and test AI discovery, campaign workflows, and Copilot live.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Link to="/register" className="bg-white text-zinc-950 hover:bg-zinc-100 font-medium px-6 py-3 rounded-xl text-sm">
              Start Free
            </Link>
            <Link to="/login" className="bg-zinc-800 hover:bg-zinc-700 text-white font-medium px-6 py-3 rounded-xl text-sm border border-zinc-700">
              Try Live Demo
            </Link>
          </div>
        </div>
      </section>

      {/* 14. Footer */}
      <Footer />
    </div>
  )
}

export default Home
