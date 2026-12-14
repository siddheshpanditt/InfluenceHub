import React, { useState, useEffect } from 'react'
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
  Globe,
  ExternalLink,
  Youtube,
  IndianRupee,
  Video,
  FileText,
  RefreshCw,
  Users
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { apiCall, formatNumber } from '../utils/api'
import Footer from '../components/Layout/Footer'

const QUICK_CHIPS = [
  'Tech Burner',
  'Dhruv Rathee',
  'Sandeep Maheshwari',
  'MostlySane',
  'Raj Shamani',
  'CarryMinati',
  'Ankur Warikoo',
  'Physics Wallah'
]

const SHOWCASE_FEATURES = [
  {
    id: 'search',
    icon: Search,
    title: 'Universal Real-Time Search',
    desc: 'Search any creator by name, niche, or @handle across live YouTube public feeds and MongoDB.',
    badge: 'Live YouTube Feeds',
    metricA: { label: 'Data Freshness', value: 'Real-Time Sync' },
    metricB: { label: 'Currency Standard', value: 'INR (₹) Native' },
    bullets: [
      'Resolves unindexed creators live from YouTube channel search',
      'Displays verified Channel IDs (UC...) & clickable official links',
      'Caches profiles & 5 latest video analytics into MongoDB Atlas'
    ],
    ctaTo: '/search'
  },
  {
    id: 'fraud',
    icon: ShieldCheck,
    title: 'Authenticity & Fraud AI',
    desc: 'Inspect engagement-to-scale consistency and recent upload variance before committing retainers.',
    badge: 'Evidence-Backed',
    metricA: { label: 'Confidence Rating', value: 'Up to 91%' },
    metricB: { label: 'False Accusations', value: 'Safeguarded' },
    bullets: [
      'Audits MongoDB + live YouTube RSS upload consistency',
      'Explicitly separates observed signals from estimates',
      'Outputs Clear Risk Classification (Low / Moderate / Elevated)'
    ],
    ctaTo: '/ai-tools'
  },
  {
    id: 'rate-card',
    icon: IndianRupee,
    title: 'Creator Rate Card (₹ INR)',
    desc: 'Instant sponsorship pricing benchmarks for Shorts, Reels, 60s Integrations, Dedicated Videos & 18% GST.',
    badge: 'Creator Monetization',
    metricA: { label: 'Deliverable Formats', value: '4 Tiers' },
    metricB: { label: 'Tax Ready', value: '18% GST Built-In' },
    bullets: [
      'India-calibrated CPM & category demand multipliers',
      'Instant quote builder for 30-day paid usage rights',
      'Helps creators negotiate fair brand deals cleanly'
    ],
    ctaTo: '/ai-tools'
  },
  {
    id: 'script',
    icon: Video,
    title: 'Hinglish / English Script Studio',
    desc: 'Generate scroll-stopping 3-second hooks, structured demo beats, and CTAs tailored for Indian audiences.',
    badge: 'Creator Studio',
    metricA: { label: 'Languages', value: 'Hinglish / EN / HI' },
    metricB: { label: 'Structure', value: 'Hook → Value → CTA' },
    bullets: [
      'Ready-to-shoot 0–3s, 3–20s, and 20–30s script timelines',
      'Platform-tuned for YouTube Shorts & Instagram Reels',
      'One-click copy with curated regional hashtags'
    ],
    ctaTo: '/ai-tools'
  },
  {
    id: 'campaigns',
    icon: Megaphone,
    title: '11-Stage Campaign Studio',
    desc: 'Manage every campaign from Draft through Shortlisting, Contract e-Sign, Approvals, and Completed ROI.',
    badge: 'Kanban + List',
    metricA: { label: 'Workflow Stages', value: '11 Stages' },
    metricB: { label: 'Approvals', value: 'Asset Links + Notes' },
    bullets: [
      'Drag-free single-click stage transitions synced to MongoDB',
      'Creator deliverable link review & revision feedback loop',
      'Real-time WebSocket notifications on every milestone'
    ],
    ctaTo: '/setup'
  },
  {
    id: 'copilot',
    icon: Sparkles,
    title: 'DB-Connected AI Copilot',
    desc: 'Query live MongoDB creators, compare budgets in INR, and draft campaigns with confirmation prompts.',
    badge: 'Live DB Tooling',
    metricA: { label: 'Tool Calls', value: 'Transparent' },
    metricB: { label: 'Safety Gate', value: 'Ask Before Write' },
    bullets: [
      'Runs real database queries for creator matches & top ROI',
      'Returns structured creator comparison & budget cards',
      'Requires explicit user confirmation before writing records'
    ],
    ctaTo: '/copilot'
  },
  {
    id: 'billing',
    icon: CreditCard,
    title: 'Contracts & Sandbox Billing',
    desc: 'AI-drafted deliverables agreements, dual-party digital signatures, GST invoices & Sandbox Razorpay/Stripe.',
    badge: 'ASCI/FTC Clauses',
    metricA: { label: 'GST Calculation', value: 'Automated 18%' },
    metricB: { label: 'Payment Mode', value: 'Sandbox Safe' },
    bullets: [
      'Dual signature tracking across Brand & Creator accounts',
      'Milestone-based INR invoice breakdown',
      'Explicit Sandbox checkouts with zero fake live charges'
    ],
    ctaTo: '/billing'
  },
  {
    id: 'reports',
    icon: FileText,
    title: 'Executive Analytics & Exports',
    desc: 'Track INR spend, reach, engagement trends, and download stakeholder-ready CSV & PDF reports.',
    badge: 'CSV & PDF Ready',
    metricA: { label: 'Charts', value: 'Live Recharts' },
    metricB: { label: 'Agency Portal', value: 'Multi-Client' },
    bullets: [
      'Cross-campaign performance comparison & ROI attribution',
      'Dedicated multi-client retainer center for agencies',
      'One-click CSV export and formatted PDF generation'
    ],
    ctaTo: '/reports'
  }
]

const FAQS = [
  {
    q: 'Can I search ANY real creator on InfluenceHub, even outside pre-loaded creators?',
    a: 'Yes. Searching any creator name, topic, or @handle checks MongoDB first and automatically queries live YouTube channel results if needed—fetching their real Channel ID, avatar, subscriber count, recent video metrics, and clickable official URL cleanly without paid API keys.'
  },
  {
    q: 'Are budgets, creator payouts, and rate cards priced in Indian Rupees (₹ INR)?',
    a: 'Yes. InfluenceHub defaults across dashboards, creator rate card calculators, ROI forecasters, campaign budgets, contracts, and 18% GST invoices to INR (₹) using Indian number formatting.'
  },
  {
    q: 'How do Brand, Creator, Agency, and Admin experiences differ?',
    a: 'Each profile gets its own tailored workspace navigation and AI tools: Brands get Creator Discovery, Campaign Studio, Copilot & ROI Forecasters; Creators get INR Rate Card Estimator, Hinglish/English Script AI, Deliverable Studio & Brief Marketplace; Agencies get multi-client retainer management.'
  },
  {
    q: 'Are Razorpay and Stripe payments live or sandboxed?',
    a: 'Checkout flows operate strictly in Sandbox Mode until you configure valid live merchant credentials in backend environment variables. No real financial charges are ever simulated.'
  }
]

const getRoleHome = (userType) => {
  if (userType === 'influencer') return '/influencer-dashboard'
  if (userType === 'agency') return '/agency-dashboard'
  if (userType === 'admin') return '/admin-dashboard'
  return '/company-dashboard'
}

const Home = () => {
  const { isAuthenticated, user } = useAuth()
  const roleHome = getRoleHome(user?.userType)

  const [query, setQuery] = useState('')
  const [platformFilter, setPlatformFilter] = useState('youtube')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [activeFeatureIdx, setActiveFeatureIdx] = useState(0)
  const [openFaq, setOpenFaq] = useState(0)

  // Load initial verified live creators on mount
  useEffect(() => {
    apiCall('/influencers?limit=6')
      .then((res) => {
        if (res?.success && Array.isArray(res.data)) {
          setSearchResults(res.data.slice(0, 6))
        }
      })
      .catch(() => {})
  }, [])

  const runLiveHeroSearch = async (searchText) => {
    const clean = (searchText ?? query).trim()
    if (!clean) return
    setQuery(clean)
    setSearching(true)
    setHasSearched(true)
    try {
      const res = await apiCall(
        `/influencers?q=${encodeURIComponent(clean)}&platform=${encodeURIComponent(platformFilter)}&live_search=true&limit=6`
      )
      if (res?.success) {
        setSearchResults(res.data || [])
      }
    } catch {
      // keep existing items cleanly if transient network hiccup
    } finally {
      setSearching(false)
    }
  }

  const activeFeature = SHOWCASE_FEATURES[activeFeatureIdx] || SHOWCASE_FEATURES[0]

  return (
    <div className="min-h-screen bg-white text-zinc-950 overflow-x-hidden">
      {/* Sticky Minimal SaaS Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center space-x-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              IH
            </div>
            <span className="font-bold text-base sm:text-lg tracking-tight text-zinc-950">
              InfluenceHub
            </span>
          </Link>

          <nav className="hidden lg:flex items-center space-x-6 text-sm font-medium text-zinc-600">
            <a href="#live-discovery" className="hover:text-zinc-950 transition-colors">Live Search</a>
            <a href="#platform-features" className="hover:text-zinc-950 transition-colors">Features</a>
            <a href="#ai-spotlight" className="hover:text-zinc-950 transition-colors">AI Engine</a>
            <a href="#pricing" className="hover:text-zinc-950 transition-colors">Pricing</a>
            <Link to="/creator-register" className="text-blue-600 hover:text-blue-700 font-semibold transition-colors">
              For Creators
            </Link>
          </nav>

          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            {isAuthenticated ? (
              <Link
                to={roleHome}
                className="bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-full shadow-sm transition-colors whitespace-nowrap inline-flex items-center gap-1.5"
              >
                <span>Open Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-blue-600 hover:text-blue-700 text-xs sm:text-sm font-semibold px-3 py-2 rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-full shadow-sm transition-colors whitespace-nowrap inline-flex items-center gap-1"
                >
                  <span>Start Free</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 1. Hero Section with Live AI Creator Search */}
      <section id="live-discovery" className="saas-grid-bg border-b border-zinc-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 sm:pt-16 sm:pb-20">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-white border border-indigo-200/90 text-xs font-medium text-zinc-700 shadow-xs mb-5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>AI-First Creator Search &amp; Intelligence • India INR Native</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-zinc-950 leading-[1.08] mb-5">
              Creator Marketing, Powered by{' '}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">
                Intelligence.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 leading-relaxed mb-8 max-w-2xl mx-auto">
              Search any real Indian or global creator live, inspect engagement authenticity, estimate INR budgets, and run full-cycle campaigns in one workspace.
            </p>

            {/* Prompt-Style Live Search Box */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                runLiveHeroSearch(query)
              }}
              className="max-w-2xl mx-auto p-[1.5px] rounded-2xl bg-gradient-to-r from-blue-500 via-indigo-500 to-pink-500 shadow-lg mb-5"
            >
              <div className="bg-white rounded-[14px] p-3 sm:p-4 text-left">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search any real creator, topic, or @handle (e.g., Dhruv Rathee, Tech Burner, Comedy India)..."
                  className="w-full text-sm sm:text-base text-zinc-900 placeholder:text-zinc-400 focus:outline-none bg-transparent pb-3"
                />
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-100">
                  <div className="inline-flex items-center bg-zinc-100 p-0.5 rounded-full text-xs">
                    {[
                      { id: 'youtube', label: 'YouTube Live' },
                      { id: 'all', label: 'All Platforms' }
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPlatformFilter(p.id)}
                        className={`px-3 py-1 rounded-full font-medium transition-colors ${
                          platformFilter === p.id ? 'bg-white text-blue-600 shadow-xs' : 'text-zinc-600'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={searching}
                    aria-label="Search real creators live"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-60"
                  >
                    {searching ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Searching Live...</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-3.5 h-3.5" />
                        <span>Search Real Creators</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>

            {/* Quick Discovery Chips */}
            <div className="flex flex-wrap justify-center gap-2 max-w-2xl mx-auto mb-10">
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => runLiveHeroSearch(chip)}
                  className="px-3 py-1.5 rounded-full border border-blue-200 bg-blue-50/60 hover:bg-blue-100/80 text-blue-700 text-xs font-medium transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Real Live Creator Results Grid */}
          <div className="max-w-5xl mx-auto bg-white rounded-2xl border border-zinc-200 shadow-xl overflow-hidden">
            <div className="px-4 sm:px-6 py-3.5 bg-zinc-50 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-700">
                <Youtube className="w-4 h-4 text-red-600 shrink-0" />
                <span>
                  {hasSearched
                    ? `Live Results for "${query}" (${searchResults.length} verified channels)`
                    : `Live Verified Creator Feed (${searchResults.length} featured from MongoDB Atlas)`}
                </span>
              </div>
              <Link
                to={isAuthenticated ? '/search' : '/register'}
                className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
              >
                <span>{isAuthenticated ? 'Open Full Discovery Filters' : 'Create Free Account to Shortlist'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-4 sm:p-6">
              {searching ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-36 rounded-xl bg-zinc-100 animate-pulse border border-zinc-200" />
                  ))}
                </div>
              ) : searchResults.length === 0 ? (
                <div className="text-center py-8 text-sm text-zinc-500">
                  No channels matched that search. Try a creator name like &ldquo;Dhruv Rathee&rdquo; or &ldquo;Tech Burner&rdquo;.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {searchResults.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-xl border border-zinc-200 hover:border-blue-300 bg-white transition-all flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        {c.avatar ? (
                          <img
                            src={c.avatar}
                            alt={c.name}
                            className="w-11 h-11 rounded-full object-cover border border-zinc-200 shrink-0 bg-zinc-100"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-zinc-900 text-white font-bold flex items-center justify-center shrink-0">
                            {c.name?.charAt(0)}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <p className="font-semibold text-sm text-zinc-950 truncate">{c.name}</p>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-medium border border-emerald-200 shrink-0">
                              Live
                            </span>
                          </div>
                          <p className="text-xs text-zinc-500 truncate">@{c.handle?.replace(/^@/, '')}</p>
                          <p className="text-[10px] font-mono text-zinc-400 truncate">{c.channel_id}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-xs pt-2.5 border-t border-zinc-100 tabular-nums">
                        <div>
                          <span className="text-zinc-400 block text-[10px]">Subscribers</span>
                          <strong className="text-zinc-900">{formatNumber(c.followers)}</strong>
                        </div>
                        <div>
                          <span className="text-zinc-400 block text-[10px]">Est. Eng</span>
                          <strong className="text-emerald-700">{c.engagement_rate}%</strong>
                        </div>
                        <div>
                          <span className="text-zinc-400 block text-[10px]">Est. INR</span>
                          <strong className="text-zinc-900">₹{Math.round((c.estimated_cost_inr || 25000) / 1000)}K</strong>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <a
                          href={c.official_url || `https://www.youtube.com/@${c.handle?.replace(/^@/, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 text-center py-1.5 px-2.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center justify-center gap-1 transition-colors"
                        >
                          <span>Official Channel</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <Link
                          to={isAuthenticated ? `/portfolio/${c.id}` : '/register'}
                          className="py-1.5 px-2.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-xs font-medium text-zinc-700"
                        >
                          Media Kit
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive 8-Tab Feature Showcase (Periwinkle/Ice-Blue Band) */}
      <section id="platform-features" className="py-20 bg-indigo-50/45 border-b border-zinc-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-2">Platform Architecture</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 mb-3">
              One intelligent OS built for India&apos;s creator economy.
            </h2>
            <p className="text-zinc-600 text-base">
              Explore every module tailored for Brands, Agencies, and Creators with real INR workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Selector Column */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              {SHOWCASE_FEATURES.map((f, idx) => {
                const Icon = f.icon
                const active = activeFeatureIdx === idx
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActiveFeatureIdx(idx)}
                    className={`text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                      active
                        ? 'bg-white border-blue-500 shadow-sm ring-1 ring-blue-500/20'
                        : 'bg-white/60 border-zinc-200/80 hover:bg-white'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        active ? 'bg-blue-600 text-white' : 'bg-zinc-100 text-zinc-600'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-zinc-950">{f.title}</p>
                      <p className="text-xs text-zinc-500 line-clamp-1 mt-0.5">{f.desc}</p>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Right Interactive Preview Workbench */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-zinc-200 shadow-xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold">
                  {activeFeature.badge}
                </span>
                <Link
                  to={isAuthenticated ? activeFeature.ctaTo : '/register'}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                >
                  <span>{isAuthenticated ? 'Launch Feature' : 'Try Free'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <h3 className="text-2xl font-bold text-zinc-950 mb-2">{activeFeature.title}</h3>
              <p className="text-sm text-zinc-600 leading-relaxed mb-6">{activeFeature.desc}</p>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/80">
                  <p className="text-xs text-zinc-500">{activeFeature.metricA.label}</p>
                  <p className="text-lg font-bold text-zinc-950 mt-0.5">{activeFeature.metricA.value}</p>
                </div>
                <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/80">
                  <p className="text-xs text-zinc-500">{activeFeature.metricB.label}</p>
                  <p className="text-lg font-bold text-blue-600 mt-0.5">{activeFeature.metricB.value}</p>
                </div>
              </div>

              <div className="space-y-3 bg-indigo-50/40 border border-indigo-100 rounded-xl p-5">
                {activeFeature.bullets.map((b, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-sm text-zinc-700">
                    <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Dark-Mode AI Spotlight Section (Inspired by high-contrast enterprise preview) */}
      <section id="ai-spotlight" className="py-20 bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-2">Intelligence Spotlight</p>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950 mb-4">
              Ranked AI matches grounded in real channel data.
            </h2>
            <p className="text-sm text-zinc-600 mb-6 leading-relaxed">
              Every match score blends content relevance, engagement quality, INR budget fit, and regional compatibility—without black-box guesses.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                { title: 'Live Channel Lookup', desc: 'Type any YouTube handle or name to pull live stats.', icon: Search },
                { title: 'Fraud Evidence Audit', desc: 'Checks upload consistency & scale baselines.', icon: ShieldCheck },
                { title: 'INR ROI & Rate Cards', desc: 'Instant ₹ estimates with 18% GST billing.', icon: IndianRupee },
                { title: 'Campaign Copilot', desc: 'Chat directly with your MongoDB workspace.', icon: Sparkles }
              ].map((card, i) => (
                <div key={i} className="p-4 rounded-xl border border-zinc-200 bg-zinc-50/70">
                  <card.icon className="w-4 h-4 text-blue-600 mb-2" />
                  <p className="font-semibold text-xs text-zinc-950">{card.title}</p>
                  <p className="text-[11px] text-zinc-500 mt-1">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#0B0F19] rounded-2xl border border-zinc-800 shadow-2xl overflow-hidden text-white">
            <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <span className="text-[11px] font-mono text-zinc-400">InfluenceHub AI Ranker • INR</span>
            </div>
            <div className="p-5 sm:p-6 space-y-3">
              {[
                { name: 'CarryMinati (@CarryMinati)', subs: '45.8M subs', score: 96, auth: '96% authentic' },
                { name: 'Technical Guruji (@TechnicalGuruji)', subs: '23.7M subs', score: 94, auth: '94% authentic' },
                { name: 'Tech Burner (@TechBurner)', subs: '12.5M subs', score: 92, auth: '95% authentic' }
              ].map((row, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{row.name}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs">
                      <span className="text-zinc-400">{row.subs}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-medium">
                        {row.auth}
                      </span>
                    </div>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-fuchsia-600 flex items-center justify-center font-bold text-sm shrink-0">
                    {row.score}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Role Portals: Brand vs Creator vs Agency */}
      <section className="py-20 bg-zinc-50 border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-2">Role-Tailored Workspaces</p>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950 mb-3">
              Dedicated portals built around your exact role.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Building2,
                role: 'Brands & D2C Teams',
                desc: 'Discover real Indian creators, audit engagement quality, run 11-stage campaigns, and forecast INR ROI.',
                to: '/register?type=company',
                cta: 'Join as Brand'
              },
              {
                icon: Users,
                role: 'Creators & Influencers',
                desc: 'Calculate fair ₹ INR sponsorship quotes with GST, write Hinglish scripts, showcase your media kit & sign brand deals.',
                to: '/creator-register',
                cta: 'Join as Creator'
              },
              {
                icon: Layers,
                role: 'Marketing Agencies',
                desc: 'Manage multiple client retainers in INR, coordinate creator rosters, and export client-ready CSV/PDF reports.',
                to: '/register?type=agency',
                cta: 'Join as Agency'
              }
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-2xl border border-zinc-200 p-6 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-lg text-zinc-950 mb-2">{item.role}</h3>
                  <p className="text-sm text-zinc-600 mb-6 leading-relaxed">{item.desc}</p>
                </div>
                <Link
                  to={isAuthenticated ? roleHome : item.to}
                  className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                >
                  <span>{isAuthenticated ? 'Open Workspace' : item.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Pricing Section (INR) */}
      <section id="pricing" className="py-20 bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-2">Pricing (INR)</p>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950 mb-3">
              Transparent plans built for Indian creators &amp; brands.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                name: 'Starter & Creators',
                price: '₹0',
                period: '/month',
                desc: 'Explore live creator discovery, INR rate card calculator, and creator onboarding.',
                features: ['Unlimited Creator Portal & Media Kit', 'Live YouTube Channel Discovery', 'Hinglish Script & Rate Card AI', 'Up to 2 Active Campaigns'],
                featured: false
              },
              {
                name: 'Growth Brand',
                price: '₹4,999',
                period: '/month',
                desc: 'Full AI campaign suite for scaling D2C teams across India.',
                features: ['Unlimited AI Discovery & Matches', 'DB-Connected AI Copilot', '11-Stage Kanban & E-Contracts', 'CSV & PDF Executive Reports'],
                featured: true
              },
              {
                name: 'Agency Scale',
                price: '₹14,999',
                period: '/month',
                desc: 'Multi-client workspace governance and team collaboration.',
                features: ['Multi-Client Brand Switching', 'Automated 18% GST Invoicing', 'Priority Live Feed Sync', 'Dedicated RBAC Oversight'],
                featured: false
              }
            ].map((plan, idx) => (
              <div
                key={idx}
                className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-between border ${
                  plan.featured
                    ? 'border-blue-600 shadow-lg ring-1 ring-blue-600/20 bg-white relative'
                    : 'bg-zinc-50/70 border-zinc-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-semibold text-base text-zinc-950">{plan.name}</h3>
                    {plan.featured && (
                      <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500 mb-5">{plan.desc}</p>
                  <div className="mb-6 tabular-nums">
                    <span className="text-3xl font-bold text-zinc-950">{plan.price}</span>
                    <span className="text-xs ml-1 text-zinc-500">{plan.period}</span>
                  </div>
                  <ul className="space-y-2.5 text-xs mb-8 text-zinc-700">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to={isAuthenticated ? roleHome : '/register'}
                  className={`text-center py-2.5 rounded-xl font-semibold text-sm transition-colors ${
                    plan.featured
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-zinc-950 text-white hover:bg-zinc-800'
                  }`}
                >
                  {isAuthenticated ? 'Open Workspace' : 'Get Started Free'}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FAQ */}
      <section id="faq" className="py-20 max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <div key={idx} className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between font-semibold text-sm text-zinc-950"
              >
                <span>{item.q}</span>
                {openFaq === idx ? <ChevronUp className="w-4 h-4 text-zinc-400" /> : <ChevronDown className="w-4 h-4 text-zinc-400" />}
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-xs sm:text-sm text-zinc-600 leading-relaxed border-t border-zinc-100 pt-3">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 bg-zinc-950 text-white text-center px-4">
        <div className="max-w-2xl mx-auto">
          <Globe className="w-8 h-8 text-blue-400 mx-auto mb-4" />
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">
            Ready to launch with real creator data?
          </h2>
          <p className="text-sm text-zinc-400 mb-6">
            Start discovering live channels, auditing authenticity, and managing INR creator partnerships today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to={isAuthenticated ? roleHome : '/register'}
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors"
            >
              {isAuthenticated ? 'Go to Workspace' : 'Start Free Account'}
            </Link>
            <Link
              to={isAuthenticated ? '/search' : '/login'}
              className="w-full sm:w-auto px-6 py-3 rounded-full border border-zinc-700 hover:bg-zinc-800 text-white font-semibold text-sm transition-colors"
            >
              {isAuthenticated ? 'Open Live Search' : 'Sign In'}
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default Home
