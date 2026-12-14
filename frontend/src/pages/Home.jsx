import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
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
  ExternalLink,
  Youtube,
  Instagram,
  Mail,
  IndianRupee,
  RefreshCw,
  Users,
  Globe,
  Layers,
  FileText
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { apiCall, formatNumber } from '../utils/api'
import AutoPitchModal from '../components/AutoPitchModal'
import BrandLogo from '../components/BrandLogo'
import Footer from '../components/Layout/Footer'

const XMarkIcon = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
)

const FacebookIcon = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M22 12.07C22 6.48 17.52 2 12 2S2 6.48 2 12.07c0 4.99 3.66 9.13 8.44 9.88v-6.99H7.9v-2.89h2.54V9.84c0-2.51 1.49-3.9 3.78-3.9 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.89h-2.33v6.99C18.34 21.2 22 17.06 22 12.07z" />
  </svg>
)

const SnapchatIcon = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M12.166 2c2.99 0 5.39 2.13 5.56 5.21.03.52.01 1.06.05 1.58.29-.12.6-.18.92-.16.64.04 1.15.46 1.21 1.03.05.51-.27.99-.81 1.24-.35.16-.75.28-1.08.48.24.85.94 1.88 2.22 2.41.48.2.83.55.87.98.06.64-.56 1.07-1.39 1.26-.41.09-.85.17-1.15.47-.14.14-.14.37-.24.58-.23.49-.74.66-1.36.57-.58-.09-1.16-.25-1.74-.24-.75.01-1.35.42-1.97.81-.56.36-1.16.67-1.94.67-.78 0-1.39-.31-1.95-.67-.62-.39-1.22-.8-1.97-.81-.58-.01-1.16.15-1.74.24-.62.09-1.13-.08-1.36-.57-.1-.21-.1-.44-.24-.58-.3-.3-.74-.38-1.15-.47-.83-.19-1.45-.62-1.39-1.26.04-.43.39-.78.87-.98 1.28-.53 1.98-1.56 2.22-2.41-.33-.2-.73-.32-1.08-.48-.54-.25-.86-.73-.81-1.24.06-.57.57-.99 1.21-1.03.32-.02.63.04.92.16.04-.52.02-1.06.05-1.58C6.776 4.13 9.176 2 12.166 2z" />
  </svg>
)

const PLATFORM_TABS = [
  { id: 'all', label: 'All Networks' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'twitter', label: '𝕏 Twitter' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'snapchat', label: 'Snapchat' }
]

const QUICK_CHIPS = [
  'CarryMinati',
  'Tech Burner',
  'Dhruv Rathee',
  'MostlySane',
  'Kusha Kapila',
  'Sandeep Maheshwari',
  'Bhuvan Bam',
  'Ranboo'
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
      'Search 1,450+ verified creators across YouTube, Instagram, X, Facebook & Snapchat',
      'Public Gmail / business email detection with 1-click Auto-Write Pitch',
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

const FAQS = [
  {
    q: 'How does InfluenceHub cover 1,450+ creators across YouTube, Instagram, X, Facebook & Snapchat?',
    a: 'We combine live YouTube public feeds with the open Wikidata verified creator registry (P2397 YouTube, P2003 Instagram, P2002 X, P2013 Facebook, P2984 Snapchat) so every creator links directly to all their verified public social handles.'
  },
  {
    q: 'Where do the Gmail / Business contact emails come from?',
    a: 'Our live indexer scans publicly posted creator video descriptions and channel bios for business emails (such as @gmail.com or talent agencies). We never invent fake placeholder emails when none is publicly listed.'
  },
  {
    q: 'How does Auto-Write Pitch work after I search a creator?',
    a: 'Clicking "Auto-Write Pitch" opens an AI outreach composer pre-populated with that creator’s name, category, and detected email, drafting a tailored pitch with a 1-click Open in Gmail link.'
  },
  {
    q: 'Are all creator quotes, budgets, and invoices priced in Indian Rupees (₹)?',
    a: 'Yes. Every dashboard, creator rate card estimator, ROI forecaster, contract draft, and 18% GST invoice defaults to INR (₹).'
  }
]

const SafeAvatar = ({ src, alt, className, fallbackClassName }) => {
  const [failed, setFailed] = useState(!src)
  useEffect(() => {
    setFailed(!src)
  }, [src])

  if (failed || !src) {
    return (
      <div className={fallbackClassName || className} aria-label={alt}>
        {(alt || 'C').slice(0, 2).toUpperCase()}
      </div>
    )
  }
  return <img src={src} alt={alt} onError={() => setFailed(true)} className={className} />
}

const getSocialUrls = (c) => {
  if (!c) return {}
  return {
    youtube: c.social_links?.youtube || (c.platform === 'youtube' ? c.official_url : null),
    instagram: c.social_links?.instagram || (c.instagram_handle ? `https://www.instagram.com/${c.instagram_handle}/` : null),
    twitter: c.social_links?.twitter || (c.twitter_handle ? `https://x.com/${c.twitter_handle}` : null),
    facebook: c.social_links?.facebook || (c.facebook_handle ? `https://www.facebook.com/${c.facebook_handle}` : null),
    snapchat: c.social_links?.snapchat || (c.snapchat_handle ? `https://www.snapchat.com/add/${c.snapchat_handle}` : null)
  }
}

const SocialBadgeRow = ({ creator, dark = false }) => {
  const links = getSocialUrls(creator)
  const pillBase = dark
    ? 'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors'
    : 'inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold border bg-white transition-colors'

  return (
    <div className="flex flex-wrap gap-1.5">
      {links.youtube && (
        <a
          href={links.youtube}
          target="_blank"
          rel="noopener noreferrer"
          title="YouTube Channel"
          className={`${pillBase} ${
            dark
              ? 'bg-red-500/15 text-red-300 border-red-500/30 hover:bg-red-500/25'
              : 'border-[#E5E0D8] hover:border-red-400 text-red-600'
          }`}
        >
          <Youtube className="w-3 h-3" />
          <span>YT</span>
        </a>
      )}
      {links.instagram && (
        <a
          href={links.instagram}
          target="_blank"
          rel="noopener noreferrer"
          title="Instagram Profile"
          className={`${pillBase} ${
            dark
              ? 'bg-pink-500/15 text-pink-300 border-pink-500/30 hover:bg-pink-500/25'
              : 'border-[#E5E0D8] hover:border-pink-400 text-pink-600'
          }`}
        >
          <Instagram className="w-3 h-3" />
          <span>IG</span>
        </a>
      )}
      {links.twitter && (
        <a
          href={links.twitter}
          target="_blank"
          rel="noopener noreferrer"
          title="X (Twitter) Profile"
          className={`${pillBase} ${
            dark
              ? 'bg-zinc-800 text-zinc-200 border-zinc-700 hover:bg-zinc-700'
              : 'border-[#E5E0D8] hover:border-zinc-900 text-zinc-900'
          }`}
        >
          <XMarkIcon className="w-3 h-3" />
        </a>
      )}
      {links.facebook && (
        <a
          href={links.facebook}
          target="_blank"
          rel="noopener noreferrer"
          title="Facebook Page"
          className={`${pillBase} ${
            dark
              ? 'bg-blue-500/15 text-blue-300 border-blue-500/30 hover:bg-blue-500/25'
              : 'border-[#E5E0D8] hover:border-blue-500 text-blue-600'
          }`}
        >
          <FacebookIcon className="w-3 h-3" />
          <span>FB</span>
        </a>
      )}
      {links.snapchat && (
        <a
          href={links.snapchat}
          target="_blank"
          rel="noopener noreferrer"
          title="Snapchat Profile"
          className={`${pillBase} ${
            dark
              ? 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30 hover:bg-yellow-500/25'
              : 'border-[#E5E0D8] hover:border-yellow-500 text-yellow-700'
          }`}
        >
          <SnapchatIcon className="w-3 h-3" />
          <span>Snap</span>
        </a>
      )}
    </div>
  )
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
  const [totalIndexed, setTotalIndexed] = useState(0)
  const [featuredId, setFeaturedId] = useState(null)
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
          if (res.pagination?.total) setTotalIndexed(res.pagination.total)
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
        setFeaturedId(null)
        if (res.pagination?.total !== undefined && !qVal && pVal === 'all') {
          setTotalIndexed(res.pagination.total)
        }
      }
    } catch {
      // keep existing UI intact on transient errors
    } finally {
      setSearching(false)
    }
  }

  const featuredCreator =
    searchResults.find((c) => c.id === featuredId) || searchResults[0] || null

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#111214] overflow-x-hidden">
      {/* 1. Editorial Startup Navbar */}
      <header className="sticky top-0 z-40 bg-[#F7F6F2]/90 backdrop-blur-md border-b border-[#E5E0D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center space-x-2.5 shrink-0 group">
            <BrandLogo size={34} className="transition-transform group-hover:scale-105" />
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-tight text-[#111214]">InfluenceHub</span>
              <span className="hidden sm:inline font-mono text-[10px] px-2 py-0.5 rounded-md bg-[#EAE6DD] text-zinc-700 border border-[#DFDBD2]">
                {totalIndexed > 100 ? `${totalIndexed.toLocaleString('en-IN')}+ CREATORS` : 'INDIA // LIVE'}
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center space-x-6 text-xs font-semibold uppercase tracking-wider text-zinc-600">
            <a href="#atelier-search" className="hover:text-[#111214] transition-colors">Discovery</a>
            <a href="#directory" className="hover:text-[#111214] transition-colors">Directory</a>
            <a href="#bento-architecture" className="hover:text-[#111214] transition-colors">Intelligence</a>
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

      {/* 2. Hero Section with Architectural Subtle Grid & Obsidian Command Dossier */}
      <section
        id="atelier-search"
        className="relative border-b border-[#E5E0D8]"
        style={{
          backgroundImage:
            'radial-gradient(#D5CFC4 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      >
        <div className="bg-gradient-to-b from-[#F7F6F2]/75 via-[#F7F6F2]/85 to-[#F7F6F2]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Left Column */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="lg:col-span-7 space-y-6"
              >
                <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1 rounded-lg bg-white border border-[#E5E0D8] shadow-2xs text-[#111214] font-mono text-[11px] font-semibold tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>YOUTUBE · INSTAGRAM · 𝕏 · FACEBOOK · SNAPCHAT</span>
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-[#111214] leading-[1.06]">
                  Find <span className="text-[#EA580C]">{totalIndexed > 100 ? `${totalIndexed.toLocaleString('en-IN')}+` : '1,450+'}</span> real creators, extract <span className="underline decoration-2 decoration-[#EA580C] underline-offset-4">socials &amp; Gmail</span>, pitch in 1 click.
                </h1>

                <p className="text-sm sm:text-base text-zinc-700 max-w-xl leading-relaxed">
                  India’s AI-powered creator intelligence workspace in <strong>₹ INR</strong>. Query live profiles across all 5 major social platforms, inspect fraud signals, extract public emails, and send AI-crafted proposals straight to Gmail.
                </p>

                {/* Tactile Multi-Platform Search Dock */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    runLiveSearch(query, platformFilter)
                  }}
                  className="bg-white border-2 border-[#111214] rounded-2xl p-3 sm:p-4 shadow-[5px_5px_0px_#111214] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE6] pb-2.5">
                    <div className="flex flex-wrap items-center gap-1 bg-[#F7F6F2] p-1 rounded-xl border border-[#E5E0D8] text-[11px]">
                      {PLATFORM_TABS.map((plat) => (
                        <button
                          key={plat.id}
                          type="button"
                          onClick={() => {
                            setPlatformFilter(plat.id)
                            runLiveSearch(query, plat.id)
                          }}
                          className={`px-2.5 py-1 rounded-lg font-semibold transition-colors whitespace-nowrap ${
                            platformFilter === plat.id
                              ? 'bg-[#111214] text-white'
                              : 'text-zinc-600 hover:text-[#111214]'
                          }`}
                        >
                          {plat.label}
                        </button>
                      ))}
                    </div>
                    <span className="font-mono text-[10px] text-emerald-700 font-semibold">
                      LIVE MULTI-PLATFORM SEARCH
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search any creator (e.g., CarryMinati, Tech Burner, Vir Das, Ranboo)..."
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

                {/* Quick Chips */}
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

                {/* Live Telemetry Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {[
                    { k: 'Verified Creators', v: totalIndexed > 100 ? `${totalIndexed.toLocaleString('en-IN')}+` : '1,450+' },
                    { k: 'Platforms Linked', v: 'YT · IG · 𝕏 · FB · Snap' },
                    { k: 'Contact Intel', v: 'Public Gmail Parser' },
                    { k: 'India Economy', v: '100% ₹ INR + 18% GST' }
                  ].map((stat, idx) => (
                    <div key={idx} className="bg-white/90 border border-[#E5E0D8] rounded-xl px-3 py-2.5">
                      <p className="text-[10px] font-mono uppercase text-zinc-500">{stat.k}</p>
                      <p className="text-xs sm:text-sm font-bold text-[#111214] mt-0.5 truncate">{stat.v}</p>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Right Column: Live Obsidian Command Dossier */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 }}
                className="lg:col-span-5"
              >
                <div className="bg-[#111214] text-[#F7F6F2] rounded-2xl border border-zinc-800 p-5 sm:p-6 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
                    <span className="font-mono text-[11px] text-emerald-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      LIVE CREATOR DOSSIER
                    </span>
                    <span className="font-mono text-[10px] text-zinc-400 truncate max-w-[160px]">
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
                          fallbackClassName="w-14 h-14 rounded-xl bg-zinc-800 text-white font-bold text-lg flex items-center justify-center border border-zinc-700 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-lg font-bold text-white truncate">{featuredCreator.name}</h3>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 shrink-0">
                              {featuredCreator.country || 'India'}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 truncate mb-2">
                            @{featuredCreator.handle?.replace(/^@/, '')} · {featuredCreator.niche}
                          </p>
                          <SocialBadgeRow creator={featuredCreator} dark />
                        </div>
                      </div>

                      {/* Extracted Contact Email Highlight */}
                      <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs flex items-center justify-between gap-2">
                        <div className="min-w-0 flex items-center gap-2">
                          <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span className="truncate font-mono text-zinc-200">
                            {featuredCreator.contact_email || 'No public email in feed (Use social DM)'}
                          </span>
                        </div>
                        {featuredCreator.contact_email && (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold shrink-0">
                            Verified Email
                          </span>
                        )}
                      </div>

                      {/* Authenticity Meter */}
                      <div className="bg-zinc-900/70 rounded-xl p-3 border border-zinc-800/80 space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-zinc-400 font-mono">AUTHENTICITY HEALTH</span>
                          <span className="text-emerald-400 font-bold">
                            {Math.round((featuredCreator.authenticity_score || 0.9) * 100)}% Verified
                          </span>
                        </div>
                        <div className="w-full bg-zinc-800 rounded-full h-1.5">
                          <div
                            className="bg-emerald-400 h-1.5 rounded-full transition-all"
                            style={{ width: `${Math.round((featuredCreator.authenticity_score || 0.9) * 100)}%` }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center bg-zinc-900/70 rounded-xl p-3 border border-zinc-800/80 tabular-nums">
                        <div>
                          <p className="text-[10px] text-zinc-400">
                            {featuredCreator.followers_is_estimate ? 'Est. Reach' : 'Followers'}
                          </p>
                          <p className="text-sm font-bold text-white mt-0.5">
                            {featuredCreator.followers ? formatNumber(featuredCreator.followers) : 'Verified'}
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

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setPitchCreator(featuredCreator)}
                          className="flex-1 py-2.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                        >
                          <Sparkles className="w-4 h-4" />
                          <span>Auto-Write Pitch &amp; Open Gmail</span>
                        </button>
                        <Link
                          to={isAuthenticated ? `/portfolio/${featuredCreator.id}` : '/register'}
                          className="py-2.5 px-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <span>Kit</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="py-12 text-center text-xs text-zinc-400">Loading live creator dossier...</div>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Multi-Platform Creator Directory Preview */}
      <section id="directory" className="py-14 bg-white border-b border-[#E5E0D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <p className="font-mono text-[11px] font-semibold text-[#EA580C] mb-1">MULTI-PLATFORM INDEX</p>
              <h2 className="text-xl sm:text-2xl font-bold text-[#111214]">
                {hasSearched
                  ? `Live Matches for "${query}" (${searchResults.length})`
                  : `Verified Creators Directory (${totalIndexed > 100 ? `${totalIndexed.toLocaleString('en-IN')}+ Profiles` : `${searchResults.length} Live Feed Profiles`})`}
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Direct official handles across YouTube, Instagram, 𝕏, Meta Facebook &amp; Snapchat with Gmail parsing and AI outreach
              </p>
            </div>
            <Link
              to={isAuthenticated ? '/search' : '/register'}
              className="text-xs font-semibold text-[#EA580C] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>
                {isAuthenticated
                  ? `Explore All ${totalIndexed > 100 ? totalIndexed.toLocaleString('en-IN') : ''} Creators`
                  : 'Sign Up Free to Browse All 1,450+'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {searching ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-56 rounded-2xl bg-[#F7F6F2] animate-pulse border border-[#E5E0D8]" />
              ))}
            </div>
          ) : searchResults.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-[#D7D2C8] rounded-2xl bg-[#F7F6F2]">
              <p className="text-sm font-semibold text-[#111214] mb-1">No creators matched this exact filter</p>
              <p className="text-xs text-zinc-600">Try another creator name or switch to All Networks.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {searchResults.map((c) => (
                <div
                  key={c.id}
                  onClick={() => setFeaturedId(c.id)}
                  className={`cursor-pointer rounded-2xl border p-5 transition-all flex flex-col justify-between gap-4 ${
                    featuredCreator?.id === c.id
                      ? 'border-[#111214] bg-white shadow-[4px_4px_0px_#111214]'
                      : 'border-[#E5E0D8] hover:border-[#111214] bg-[#F7F6F2]/60 hover:bg-white'
                  }`}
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
                          <p className="text-[10px] font-mono text-zinc-400 truncate">
                            {c.country || 'India'} · {c.niche}
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-semibold shrink-0 tabular-nums">
                        {c.followers ? formatNumber(c.followers) : 'Verified'}
                      </span>
                    </div>

                    {/* Verified Platform Pills (YT, IG, X, FB, Snap) */}
                    <div className="mb-3" onClick={(e) => e.stopPropagation()}>
                      <SocialBadgeRow creator={c} />
                    </div>

                    {/* Contact Email Box */}
                    <div className="p-2.5 rounded-xl bg-white border border-[#E5E0D8] text-[11px] flex items-center gap-2">
                      <Mail className={`w-3.5 h-3.5 shrink-0 ${c.contact_email ? 'text-emerald-600' : 'text-zinc-400'}`} />
                      <span className={`truncate font-mono ${c.contact_email ? 'text-[#111214] font-medium' : 'text-zinc-400'}`}>
                        {c.contact_email || 'Social handles verified · Public DM ready'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[#E5E0D8]" onClick={(e) => e.stopPropagation()}>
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
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Visual Platform Architecture Bento (UI Previews + Role Switcher) */}
      <section id="bento-architecture" className="py-16 border-b border-[#E5E0D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-xs font-semibold text-[#EA580C] mb-1">PLATFORM ARCHITECTURE // INDIA INR</p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111214]">
                Every step from discovery to GST payout, engineered cleanly.
              </h2>
            </div>
            <Link to={isAuthenticated ? '/ai-tools' : '/creator-register'} className="text-xs font-semibold text-[#111214] underline underline-offset-4">
              Explore Role-Specific AI Tools →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {/* Bento Card 1 */}
            <div className="bg-white border border-[#E5E0D8] hover:border-[#111214] rounded-2xl p-6 transition-all flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[11px] font-semibold text-zinc-400">01 / MULTI-PLATFORM GRAPH</span>
                  <Globe className="w-4 h-4 text-[#EA580C]" />
                </div>
                <h3 className="text-lg font-bold text-[#111214] mb-1.5">YouTube, Instagram, 𝕏, Meta FB &amp; Snapchat</h3>
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                  Unifies 1,450+ verified profiles from live YouTube feeds and Wikidata’s global knowledge graph into one filterable directory.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#E5E0D8] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <span className="px-2 py-1 rounded bg-white border border-red-200 text-red-600 font-semibold">YouTube 740+</span>
                <span className="px-2 py-1 rounded bg-white border border-pink-200 text-pink-600 font-semibold">Instagram 1,440+</span>
                <span className="px-2 py-1 rounded bg-white border border-zinc-300 text-zinc-900 font-semibold">𝕏 1,350+</span>
                <span className="px-2 py-1 rounded bg-white border border-blue-200 text-blue-600 font-semibold">FB 980+</span>
                <span className="px-2 py-1 rounded bg-white border border-yellow-300 text-yellow-700 font-semibold">Snap 290+</span>
              </div>
            </div>

            {/* Bento Card 2 */}
            <div className="bg-white border border-[#E5E0D8] hover:border-[#111214] rounded-2xl p-6 transition-all flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[11px] font-semibold text-zinc-400">02 / FRAUD &amp; EMAIL INTEL</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                </div>
                <h3 className="text-lg font-bold text-[#111214] mb-1.5">Public Email Extraction &amp; Authenticity Scoring</h3>
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                  Scans creator channel feeds for real business Gmail links and evaluates engagement consistency before you commit budget.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#E5E0D8] flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-mono text-[#111214] truncate">business@technicalguruji.in</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-semibold shrink-0">
                  94% Healthy
                </span>
              </div>
            </div>

            {/* Bento Card 3 */}
            <div className="bg-white border border-[#E5E0D8] hover:border-[#111214] rounded-2xl p-6 transition-all flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[11px] font-semibold text-zinc-400">03 / AI COPILOT &amp; OUTREACH</span>
                  <Sparkles className="w-4 h-4 text-[#EA580C]" />
                </div>
                <h3 className="text-lg font-bold text-[#111214] mb-1.5">DB-Connected Copilot &amp; 1-Click Gmail Pitching</h3>
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                  Ask in natural language, shortlist matching Indian creators, and draft Hinglish or English outreach proposals directly into Gmail.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#111214] text-white flex items-center justify-between gap-3 text-xs">
                <span className="font-mono text-zinc-300 truncate">“Find 10 Indian tech creators under ₹50,000”</span>
                <span className="px-2 py-0.5 rounded bg-[#EA580C] text-white text-[10px] font-mono shrink-0">
                  influencers.find
                </span>
              </div>
            </div>

            {/* Bento Card 4 */}
            <div className="bg-white border border-[#E5E0D8] hover:border-[#111214] rounded-2xl p-6 transition-all flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[11px] font-semibold text-zinc-400">04 / CAMPAIGN &amp; GST BILLING</span>
                  <Layers className="w-4 h-4 text-[#EA580C]" />
                </div>
                <h3 className="text-lg font-bold text-[#111214] mb-1.5">11-Stage Campaign Kanban &amp; ₹ INR GST Invoices</h3>
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                  Run briefs from Draft to Completed with e-sign contracts, deliverable approvals, and Razorpay/Stripe sandbox settlement.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono">
                <div className="p-2 rounded-lg bg-[#F7F6F2] border border-[#E5E0D8]">
                  <span className="text-zinc-500 block">STAGE 4</span>
                  <span className="font-bold text-[#111214]">Shortlisted</span>
                </div>
                <div className="p-2 rounded-lg bg-[#F7F6F2] border border-[#E5E0D8]">
                  <span className="text-zinc-500 block">STAGE 6</span>
                  <span className="font-bold text-[#111214]">E-Signed</span>
                </div>
                <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200">
                  <span className="text-emerald-700 block">18% GST</span>
                  <span className="font-bold text-emerald-900">INR Settled</span>
                </div>
              </div>
            </div>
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

      {/* 5. Pricing Section */}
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
                features: ['Creator Rate Card (₹ + GST)', 'Hinglish / English Script Studio', 'Multi-Platform Creator Search', 'Unlimited Brief Applications'],
                featured: false,
                to: '/creator-register'
              },
              {
                name: 'Brand Growth',
                price: '₹4,999',
                desc: 'Full AI Copilot, Gmail outreach, fraud audits & 11-stage Campaign Studio.',
                features: ['YouTube + IG + X + FB + Snap', '1-Click Auto-Write Pitch', '11-Stage Campaign Kanban', 'GST Contracts & CSV/PDF Reports'],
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

      {/* 6. FAQ & Conversion Strip */}
      <section id="faq" className="py-16 max-w-4xl mx-auto px-4 sm:px-6 space-y-12">
        <div>
          <h2 className="text-2xl font-bold text-[#111214] text-center mb-8">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {FAQS.map((item, idx) => (
              <div key={idx} className="bg-white border border-[#E5E0D8] rounded-2xl overflow-hidden">
                <button
                  type="button"
                  aria-expanded={openFaq === idx}
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between font-semibold text-sm text-[#111214]"
                >
                  <span>{item.q}</span>
                  {openFaq === idx ? <ChevronUp className="w-4 h-4 text-zinc-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />}
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-zinc-600 leading-relaxed border-t border-[#EFECE6] pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* High-Contrast Launch Banner */}
        <div className="bg-[#111214] text-[#F7F6F2] rounded-2xl p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-zinc-800">
          <div>
            <p className="font-mono text-[11px] text-[#EA580C] font-semibold mb-1">READY TO LAUNCH</p>
            <h3 className="text-xl sm:text-2xl font-bold text-white">Discover 1,450+ creators &amp; automate your next campaign.</h3>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">No demo fake accounts — real MongoDB Atlas storage, free live social feeds, INR GST workflows.</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to={isAuthenticated ? roleHome : '/register'}
              className="px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>{isAuthenticated ? 'Open Workspace' : 'Start Free Now'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/search"
              className="px-5 py-2.5 rounded-xl border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <FileText className="w-4 h-4 text-zinc-400" />
              <span>Browse Directory</span>
            </Link>
          </div>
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
