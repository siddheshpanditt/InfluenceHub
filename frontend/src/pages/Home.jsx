import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Search,
  ShieldCheck,
  Sparkles,
  Building2,
  Megaphone,
  Check,
  ChevronDown,
  ChevronUp,
  Layers,
  CreditCard,
  ExternalLink,
  Youtube,
  Instagram,
  Mail,
  IndianRupee,
  Video,
  FileText,
  RefreshCw,
  Users
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { apiCall, formatNumber } from '../utils/api'
import AutoPitchModal from '../components/AutoPitchModal'
import Footer from '../components/Layout/Footer'

const QUICK_CHIPS = [
  'Dhruv Rathee',
  'MostlySane',
  'Kusha Kapila',
  'Tech Burner',
  'Sandeep Maheshwari',
  'CarryMinati',
  'Bhuvan Bam',
  'Physics Wallah'
]

const WORKBENCH_MODULES = [
  {
    id: 'dual-search',
    tag: '01 / DISCOVERY',
    title: 'YouTube + Instagram Dual Detection',
    desc: 'Every query resolves live public YouTube channels, checks linked Instagram handles from video descriptions & Wikidata, and filters Instagram profiles natively.',
    ctaTo: '/search'
  },
  {
    id: 'contact-extract',
    tag: '02 / CONTACT INTEL',
    title: 'Public Email & Gmail Extraction',
    desc: 'Automatically scans creator video descriptions and bios for genuine public business/Gmail addresses—with direct 1-click Gmail compose links.',
    ctaTo: '/search'
  },
  {
    id: 'auto-pitch',
    tag: '03 / AI OUTREACH',
    title: '1-Click Auto-Write Pitch Studio',
    desc: 'Generates tailored collaboration proposals in Friendly, Professional, or Casual tones pre-filled with the creator’s channel topic and contact email.',
    ctaTo: '/copilot'
  },
  {
    id: 'inr-studio',
    tag: '04 / INDIA ECONOMY',
    title: 'INR Rate Cards, GST Contracts & Billing',
    desc: 'Sponsorship rate estimator, Hinglish script generator, 11-stage Kanban Campaign Studio, digital signatures, and 18% GST invoices strictly in ₹ INR.',
    ctaTo: '/ai-tools'
  }
]

const FAQS = [
  {
    q: 'How does InfluenceHub find creators across both YouTube and Instagram?',
    a: 'Live searches query YouTube public channel feeds and simultaneously inspect creator video descriptions plus the official Wikidata registry (P2003) to detect verified Instagram handles alongside YouTube IDs.'
  },
  {
    q: 'Where do the Gmail / Business contact emails come from?',
    a: 'Our backend scans publicly posted creator video descriptions and channel bios for genuine business emails (such as @gmail.com or management domains). We never invent fake placeholder emails if a creator does not publish one.'
  },
  {
    q: 'How does Auto-Write Pitch work after I search a creator?',
    a: 'Clicking "Auto-Write Pitch" on any creator card opens an outreach composer pre-populated with that creator’s name, category, and detected email, automatically drafting a ready-to-send message via our AI generator with a direct Open in Gmail button.'
  },
  {
    q: 'Are all rates, budgets, and invoices priced in Indian Rupees (₹)?',
    a: 'Yes. Every dashboard, creator rate card estimator, ROI forecaster, contract draft, and 18% GST invoice defaults to INR (₹).'
  }
]

const WORKSPACE_MODES = [
  {
    id: 'company',
    label: 'D2C Brands',
    icon: Building2,
    tagline: 'Launch creator campaigns without spreadsheets or agency markups',
    ctaLabel: 'Start Brand Workspace',
    ctaTo: '/register?type=company',
    highlights: [
      'Universal live YT + IG creator lookup with extracted business Gmail addresses',
      'Fraud & engagement audit before booking deliverables',
      'AI Copilot connected to live MongoDB campaigns & 11-stage Kanban tracking',
      'Digital creator contracts + Razorpay/Stripe Sandbox 18% GST INR invoicing'
    ],
    metricLabel: 'Workflow Speed',
    metricValue: '11 Stages · 100% INR'
  },
  {
    id: 'influencer',
    label: 'Creators',
    icon: Megaphone,
    tagline: 'Price deals transparently, pitch Indian brands & manage deliverables',
    ctaLabel: 'Join as Creator',
    ctaTo: '/creator-register',
    highlights: [
      'Live INR Rate Card calculator with Reel/Video/Short splits & 18% GST',
      'Hinglish, Hindi & English Script Studio tailored to Indian audiences',
      'Public Media Kit URL & verified marketplace brief applications',
      'Track collaboration contracts, deliverable approvals & INR earnings'
    ],
    metricLabel: 'Monetization Stack',
    metricValue: 'Rate Card + GST + Kits'
  },
  {
    id: 'agency',
    label: 'Agencies',
    icon: Users,
    tagline: 'Manage multiple D2C retainers, creator rosters & executive reports',
    ctaLabel: 'Open Agency Desk',
    ctaTo: '/register?type=agency',
    highlights: [
      'Multi-client brand roster with live monthly INR retainer tracking',
      'Side-by-side creator comparison matrix for client approvals',
      'Content Studio briefs, social listening & calendar deliverable milestones',
      'One-click CSV & Print/PDF Executive Reports for brand stakeholders'
    ],
    metricLabel: 'Client Operations',
    metricValue: 'Multi-Brand Retainers'
  }
]

const SafeAvatar = ({ src, alt, className, fallbackClassName }) => {
  const [failed, setFailed] = useState(!src)
  if (failed || !src) {
    return (
      <div className={fallbackClassName || className} aria-label={alt}>
        {(alt || 'C').slice(0, 2).toUpperCase()}
      </div>
    )
  }
  return <img src={src} alt={alt} onError={() => setFailed(true)} className={className} />
}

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
  const [platformFilter, setPlatformFilter] = useState('all')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [pitchCreator, setPitchCreator] = useState(null)
  const [openFaq, setOpenFaq] = useState(0)
  const [activeMode, setActiveMode] = useState('company')

  useEffect(() => {
    apiCall('/influencers?limit=6')
      .then((res) => {
        if (res?.success && Array.isArray(res.data)) {
          setSearchResults(res.data.slice(0, 6))
        }
      })
      .catch(() => {})
  }, [])

  const runLiveSearch = async (overrideQuery, overridePlatform) => {
    const qVal = (overrideQuery ?? query).trim()
    const pVal = overridePlatform ?? platformFilter
    setSearching(true)
    if (qVal) setHasSearched(true)
    try {
      const params = new URLSearchParams()
      if (qVal) {
        params.append('q', qVal)
        params.append('live_search', 'true')
      }
      if (pVal && pVal !== 'all') {
        params.append('platform', pVal)
      }
      params.append('limit', '6')

      const res = await apiCall(`/influencers?${params.toString()}`)
      if (res?.success) {
        setSearchResults(res.data || [])
      }
    } catch {
      // ignore transient network errors on initial preview
    } finally {
      setSearching(false)
    }
  }

  const featuredCreator = searchResults[0] || null
  const featuredIg = featuredCreator?.social_links?.instagram || (featuredCreator?.instagram_handle ? `https://www.instagram.com/${featuredCreator.instagram_handle}/` : null)
  const featuredYt = featuredCreator?.social_links?.youtube || featuredCreator?.official_url

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#111214] overflow-x-hidden">
      {/* Editorial Top Bar */}
      <header className="sticky top-0 z-40 bg-[#F7F6F2]/90 backdrop-blur-md border-b border-[#E5E0D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center space-x-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#111214] text-[#F7F6F2] flex items-center justify-center font-mono font-bold text-xs">
              IH
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-tight text-[#111214]">InfluenceHub</span>
              <span className="hidden sm:inline font-mono text-[10px] px-2 py-0.5 rounded bg-[#EAE6DD] text-zinc-700">
                INDIA // LIVE
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center space-x-6 text-xs font-semibold uppercase tracking-wider text-zinc-600">
            <a href="#atelier-search" className="hover:text-[#111214] transition-colors">Discovery</a>
            <a href="#bento-architecture" className="hover:text-[#111214] transition-colors">Capabilities</a>
            <a href="#pricing" className="hover:text-[#111214] transition-colors">INR Plans</a>
            <Link to="/creator-register" className="text-[#EA580C] hover:text-[#C2410C] transition-colors">
              For Creators
            </Link>
          </nav>

          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            {isAuthenticated ? (
              <Link
                to={roleHome}
                className="bg-[#111214] hover:bg-zinc-800 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors whitespace-nowrap inline-flex items-center gap-1.5"
              >
                <span>Open Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-zinc-800 hover:text-black text-xs font-semibold px-3 py-2 rounded-xl hover:bg-[#EAE6DD] transition-colors whitespace-nowrap"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xs transition-colors whitespace-nowrap inline-flex items-center gap-1"
                >
                  <span>Start Free</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 1. Asymmetric Editorial Split Hero */}
      <section id="atelier-search" className="border-b border-[#E5E0D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Editorial Headline + Multi-Platform Search Dock */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#EAE6DD] text-[#111214] font-mono text-[11px] font-semibold tracking-wide">
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                <span>YOUTUBE + INSTAGRAM + EMAIL INTELLIGENCE</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#111214] leading-[1.06]">
                Find real creators, extract their <span className="text-[#EA580C] underline decoration-2 underline-offset-4">socials &amp; Gmail</span>, and auto-write pitches.
              </h1>

              <p className="text-sm sm:text-base text-zinc-600 max-w-xl leading-relaxed">
                Built for Indian brands and creators in <strong>₹ INR</strong>. Search any name or handle live to surface YouTube + Instagram links, publicly shared collaboration emails, and AI-written outreach in one screen.
              </p>

              {/* Tactile Search Dock */}
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  runLiveSearch(query, platformFilter)
                }}
                className="bg-white border-2 border-[#111214] rounded-2xl p-3 sm:p-4 shadow-[4px_4px_0px_#111214] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE6] pb-2.5">
                  <div className="inline-flex items-center gap-1 bg-[#F7F6F2] p-1 rounded-xl border border-[#E5E0D8] text-xs">
                    {[
                      { id: 'all', label: 'All (YT + IG)' },
                      { id: 'youtube', label: 'YouTube' },
                      { id: 'instagram', label: 'Instagram' }
                    ].map((plat) => (
                      <button
                        key={plat.id}
                        type="button"
                        onClick={() => {
                          setPlatformFilter(plat.id)
                          runLiveSearch(query, plat.id)
                        }}
                        className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                          platformFilter === plat.id
                            ? 'bg-[#111214] text-white'
                            : 'text-zinc-600 hover:text-[#111214]'
                        }`}
                      >
                        {plat.label}
                      </button>
                    ))}
                  </div>
                  <span className="font-mono text-[10px] text-zinc-500">FREE REAL-TIME LOOKUP</span>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search any creator (e.g., MostlySane, Dhruv Rathee, Kusha Kapila)..."
                    className="flex-1 text-sm sm:text-base text-[#111214] placeholder:text-zinc-400 focus:outline-none bg-transparent py-1.5"
                  />
                  <button
                    type="submit"
                    disabled={searching}
                    className="px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 shrink-0"
                  >
                    {searching ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Searching...</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        <span>Search Live</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Discovery Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] text-zinc-500 mr-1">TRY LIVE:</span>
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      setQuery(chip)
                      runLiveSearch(chip, platformFilter)
                    }}
                    className="px-2.5 py-1 rounded-lg border border-[#D7D2C8] bg-white hover:border-[#111214] text-xs font-medium text-[#111214] transition-colors"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column: Dark Obsidian Live Dossier Card */}
            <div className="lg:col-span-5">
              <div className="bg-[#111214] text-[#F7F6F2] rounded-2xl border border-zinc-800 p-5 sm:p-6 shadow-xl">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
                  <span className="font-mono text-[11px] text-emerald-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    LIVE CREATOR DOSSIER
                  </span>
                  <span className="font-mono text-[10px] text-zinc-400">
                    {featuredCreator?.channel_id || 'REAL-TIME ENGINE'}
                  </span>
                </div>

                {featuredCreator ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3.5">
                      <SafeAvatar
                        src={featuredCreator.avatar}
                        alt={featuredCreator.name}
                        className="w-14 h-14 rounded-xl object-cover border border-zinc-700 bg-zinc-900 shrink-0"
                        fallbackClassName="w-14 h-14 rounded-xl bg-zinc-800 text-white font-bold text-lg flex items-center justify-center shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="text-lg font-bold text-white truncate">{featuredCreator.name}</h3>
                        <p className="text-xs text-zinc-400 truncate">
                          @{featuredCreator.handle?.replace(/^@/, '')} · {featuredCreator.niche}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {featuredYt && (
                            <a
                              href={featuredYt}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-500/15 text-red-300 border border-red-500/30 text-[11px] font-medium hover:bg-red-500/25"
                            >
                              <Youtube className="w-3 h-3" />
                              <span>YouTube</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                          {featuredIg && (
                            <a
                              href={featuredIg}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-pink-500/15 text-pink-300 border border-pink-500/30 text-[11px] font-medium hover:bg-pink-500/25"
                            >
                              <Instagram className="w-3 h-3" />
                              <span>Instagram</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Extracted Contact Email Highlight */}
                    <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs flex items-center justify-between gap-2">
                      <div className="min-w-0 flex items-center gap-2">
                        <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="truncate font-mono text-zinc-200">
                          {featuredCreator.contact_email || 'No public email in feed (Use IG/YT DM)'}
                        </span>
                      </div>
                      {featuredCreator.contact_email && (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold shrink-0">
                          Verified Email
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center bg-zinc-900/70 rounded-xl p-3 border border-zinc-800/80 tabular-nums">
                      <div>
                        <p className="text-[10px] text-zinc-400">Subscribers</p>
                        <p className="text-sm font-bold text-white mt-0.5">
                          {featuredCreator.followers ? formatNumber(featuredCreator.followers) : 'IG'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-400">Engagement</p>
                        <p className="text-sm font-bold text-emerald-400 mt-0.5">{featuredCreator.engagement_rate}%</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-400">Est. Quote</p>
                        <p className="text-sm font-bold text-orange-400 mt-0.5">
                          ₹{Math.round((featuredCreator.estimated_cost_inr || 25000) / 1000)}K
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPitchCreator(featuredCreator)}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Auto-Write Pitch &amp; Open Gmail</span>
                    </button>
                  </div>
                ) : (
                  <div className="py-12 text-center text-xs text-zinc-400">Loading live creator dossier...</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Live Multi-Platform Creator Results Grid */}
      <section className="py-12 bg-white border-b border-[#E5E0D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#111214]">
                {hasSearched
                  ? `Live Results for "${query}" (${searchResults.length})`
                  : `Verified Creators Directory (${searchResults.length} Live Feed Profiles)`}
              </h2>
              <p className="text-xs text-zinc-500">
                Shows detected YouTube &amp; Instagram handles, publicly listed Gmail/contact emails, and 1-click AI outreach
              </p>
            </div>
            <Link
              to={isAuthenticated ? '/search' : '/register'}
              className="text-xs font-semibold text-[#EA580C] hover:underline inline-flex items-center gap-1"
            >
              <span>{isAuthenticated ? 'Open Full Filters & Compare' : 'Sign Up Free to Shortlist'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {searching ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-52 rounded-2xl bg-[#F7F6F2] animate-pulse border border-[#E5E0D8]" />
              ))}
            </div>
          ) : searchResults.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-[#D7D2C8] rounded-2xl bg-[#F7F6F2]">
              <p className="text-sm font-semibold text-[#111214] mb-1">No creators matched this exact filter</p>
              <p className="text-xs text-zinc-600">Try another creator name or switch to All (YT + IG).</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {searchResults.map((c) => {
                const igUrl = c.social_links?.instagram || (c.instagram_handle ? `https://www.instagram.com/${c.instagram_handle}/` : null)
                const ytUrl = c.social_links?.youtube || (c.platform === 'youtube' ? c.official_url : null)
                return (
                  <div
                    key={c.id}
                    className="rounded-2xl border border-[#E5E0D8] hover:border-[#111214] bg-[#F7F6F2]/50 p-5 transition-all flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <SafeAvatar
                            src={c.avatar}
                            alt={c.name}
                            className="w-11 h-11 rounded-xl object-cover border border-[#D7D2C8] bg-white shrink-0"
                            fallbackClassName="w-11 h-11 rounded-xl bg-[#111214] text-white font-bold flex items-center justify-center shrink-0"
                          />
                          <div className="min-w-0">
                            <h3 className="font-bold text-sm text-[#111214] truncate">{c.name}</h3>
                            <p className="text-xs text-zinc-500 truncate">@{c.handle?.replace(/^@/, '')}</p>
                            <p className="text-[10px] font-mono text-zinc-400 truncate">{c.channel_id}</p>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-semibold shrink-0">
                          {c.followers ? formatNumber(c.followers) : 'Verified'}
                        </span>
                      </div>

                      {/* Dual Social Badges */}
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {ytUrl && (
                          <a
                            href={ytUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#E5E0D8] hover:border-red-400 text-[11px] font-semibold text-red-600"
                          >
                            <Youtube className="w-3.5 h-3.5" />
                            <span>YouTube</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                        {igUrl && (
                          <a
                            href={igUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#E5E0D8] hover:border-pink-400 text-[11px] font-semibold text-pink-600"
                          >
                            <Instagram className="w-3.5 h-3.5" />
                            <span>Instagram</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                      </div>

                      {/* Contact Email Box */}
                      <div className="p-2.5 rounded-xl bg-white border border-[#E5E0D8] text-[11px] flex items-center gap-2">
                        <Mail className={`w-3.5 h-3.5 shrink-0 ${c.contact_email ? 'text-emerald-600' : 'text-zinc-400'}`} />
                        <span className={`truncate font-mono ${c.contact_email ? 'text-[#111214] font-medium' : 'text-zinc-400'}`}>
                          {c.contact_email || 'No public email in feed'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-[#E5E0D8]">
                      <button
                        type="button"
                        onClick={() => setPitchCreator(c)}
                        className="flex-1 py-2 px-3 rounded-xl bg-[#111214] hover:bg-zinc-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#EA580C]" />
                        <span>Auto-Write Pitch</span>
                      </button>
                      <Link
                        to={isAuthenticated ? `/portfolio/${c.id}` : '/register'}
                        className="py-2 px-3 rounded-xl border border-[#D7D2C8] bg-white hover:bg-[#F7F6F2] text-xs font-semibold text-[#111214]"
                      >
                        Media Kit
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3. Architectural 4-Cell Bento System + Interactive Role Workspaces */}
      <section id="bento-architecture" className="py-16 border-b border-[#E5E0D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-xs font-semibold text-[#EA580C] mb-1">PLATFORM ARCHITECTURE // INDIA INR</p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111214]">
                Built differently for Brands, Agencies &amp; Creators.
              </h2>
            </div>
            <Link to={isAuthenticated ? '/ai-tools' : '/creator-register'} className="text-xs font-semibold text-[#111214] underline underline-offset-4">
              Explore Role-Specific AI Tools →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12">
            {WORKBENCH_MODULES.map((mod) => (
              <div key={mod.id} className="bg-white border border-[#E5E0D8] rounded-2xl p-6 sm:p-7 flex flex-col justify-between hover:border-[#111214] transition-colors">
                <div>
                  <span className="font-mono text-[11px] font-semibold text-zinc-400 block mb-2">{mod.tag}</span>
                  <h3 className="text-xl font-bold text-[#111214] mb-2">{mod.title}</h3>
                  <p className="text-sm text-zinc-600 leading-relaxed mb-6">{mod.desc}</p>
                </div>
                <Link
                  to={isAuthenticated ? mod.ctaTo : '/register'}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EA580C] hover:text-[#C2410C]"
                >
                  <span>{isAuthenticated ? 'Open Module' : 'Start Using Free'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>

          {/* Interactive 3-Role Workspace Switcher */}
          {(() => {
            const currentMode = WORKSPACE_MODES.find((m) => m.id === activeMode) || WORKSPACE_MODES[0]
            const ModeIcon = currentMode.icon
            return (
              <div className="bg-[#111214] text-[#F7F6F2] rounded-2xl border border-zinc-800 p-6 sm:p-8 shadow-xl">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-zinc-800">
                  <div>
                    <p className="font-mono text-[11px] text-emerald-400 mb-1">TAILORED WORKSPACES</p>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">One Platform. Three Dedicated Operating Systems.</h3>
                  </div>
                  <div className="inline-flex flex-wrap gap-1.5 bg-zinc-900 p-1.5 rounded-xl border border-zinc-800">
                    {WORKSPACE_MODES.map((m) => {
                      const Icon = m.icon
                      const active = m.id === activeMode
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setActiveMode(m.id)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                            active
                              ? 'bg-[#EA580C] text-white'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{m.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="inline-flex items-center gap-2 text-xs font-mono text-zinc-400">
                      <ModeIcon className="w-4 h-4 text-[#EA580C]" />
                      <span>{currentMode.metricValue}</span>
                    </div>
                    <h4 className="text-lg sm:text-xl font-bold text-white">{currentMode.tagline}</h4>
                    <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-300">
                      {currentMode.highlights.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-5 bg-zinc-900/90 border border-zinc-800 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                      <span>{currentMode.metricLabel}</span>
                      <span className="text-emerald-400">LIVE IN PRODUCTION</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                        <ShieldCheck className="w-4 h-4 text-emerald-400 mb-1.5" />
                        <p className="font-semibold text-white">Verified Auth</p>
                        <p className="text-zinc-400 text-[11px] mt-0.5">JWT + RBAC Security</p>
                      </div>
                      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                        <IndianRupee className="w-4 h-4 text-orange-400 mb-1.5" />
                        <p className="font-semibold text-white">INR + 18% GST</p>
                        <p className="text-zinc-400 text-[11px] mt-0.5">Native Indian Billing</p>
                      </div>
                    </div>
                    <Link
                      to={isAuthenticated ? roleHome : currentMode.ctaTo}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>{isAuthenticated ? 'Go to Workspace' : currentMode.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            )
          })()}
        </div>
      </section>

      {/* 4. Role Workspaces + INR Plans */}
      <section id="pricing" className="py-16 bg-white border-b border-[#E5E0D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="font-mono text-xs font-semibold text-[#EA580C] mb-1">TRANSPARENT PRICING (₹ INR)</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#111214]">Start free. Scale campaigns in INR.</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                name: 'Creators & Starter',
                price: '₹0',
                desc: 'Rate Card Estimator, Hinglish Script AI, Media Kit & Live Discovery.',
                features: ['Creator Rate Card (₹ + GST)', 'Hinglish / English Script Studio', 'Live YouTube + IG Search', 'Unlimited Brief Applications'],
                featured: false,
                to: '/creator-register'
              },
              {
                name: 'Brand Growth',
                price: '₹4,999',
                desc: 'Full AI Copilot, Gmail outreach, fraud audits & 11-stage Campaign Studio.',
                features: ['YouTube + IG Contact Extraction', '1-Click Auto-Write Pitch', '11-Stage Campaign Kanban', 'GST Contracts & CSV/PDF Reports'],
                featured: true,
                to: '/register?type=company'
              },
              {
                name: 'Agency Scale',
                price: '₹14,999',
                desc: 'Multi-client workspace retainers, billing & team oversight.',
                features: ['Multi-Client Brand Roster', 'INR Retainer Tracking', 'Client-Ready Executive Exports', 'Role-Based Permissions'],
                featured: false,
                to: '/register?type=agency'
              }
            ].map((plan, i) => (
              <div
                key={i}
                className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between border ${
                  plan.featured
                    ? 'bg-[#111214] text-[#F7F6F2] border-[#111214] shadow-xl'
                    : 'bg-[#F7F6F2] text-[#111214] border-[#E5E0D8]'
                }`}
              >
                <div>
                  <h3 className="font-bold text-base mb-1">{plan.name}</h3>
                  <p className={`text-xs mb-5 ${plan.featured ? 'text-zinc-400' : 'text-zinc-600'}`}>{plan.desc}</p>
                  <div className="mb-6 tabular-nums">
                    <span className="text-3xl font-bold">{plan.price}</span>
                    <span className={`text-xs ml-1 ${plan.featured ? 'text-zinc-400' : 'text-zinc-500'}`}>/month</span>
                  </div>
                  <ul className="space-y-2.5 text-xs mb-7">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to={isAuthenticated ? roleHome : plan.to}
                  className={`text-center py-2.5 rounded-xl font-semibold text-xs transition-colors ${
                    plan.featured
                      ? 'bg-[#EA580C] hover:bg-[#C2410C] text-white'
                      : 'bg-[#111214] hover:bg-zinc-800 text-white'
                  }`}
                >
                  {isAuthenticated ? 'Open Workspace' : 'Get Started Free'}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FAQ */}
      <section id="faq" className="py-16 max-w-4xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl font-bold text-[#111214] text-center mb-8">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <div key={idx} className="bg-white border border-[#E5E0D8] rounded-2xl overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between font-semibold text-sm text-[#111214]"
              >
                <span>{item.q}</span>
                {openFaq === idx ? <ChevronUp className="w-4 h-4 text-zinc-400" /> : <ChevronDown className="w-4 h-4 text-zinc-400" />}
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-xs sm:text-sm text-zinc-600 leading-relaxed border-t border-[#EFECE6] pt-3">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <Footer />

      {pitchCreator && (
        <AutoPitchModal creator={pitchCreator} onClose={() => setPitchCreator(null)} />
      )}
    </div>
  )
}

export default Home
