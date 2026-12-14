import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Star,
  MapPin,
  Instagram,
  Youtube,
  Twitter,
  Mail,
  Eye,
  Heart,
  Send,
  Sparkles,
  Shield,
  GitCompare,
  X,
  RefreshCw,
  ExternalLink,
  PlusCircle
} from 'lucide-react'
import toast from 'react-hot-toast'
import { apiCall } from '../utils/api'
import AutoPitchModal from '../components/AutoPitchModal'

const InfluencerSearch = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    platform: 'all',
    niche: 'all',
    country: 'all',
    language: 'all',
    content_type: 'all',
    minFollowers: '',
    maxFollowers: '',
    minEngagement: '',
    maxCostInr: ''
  })
  const [aiBrief, setAiBrief] = useState({
    objective: 'awareness',
    niche: '',
    target_audience: '',
    country: 'India',
    budget_inr: ''
  })
  const [aiMode, setAiMode] = useState(false)
  const [influencers, setInfluencers] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [selectedInfluencer, setSelectedInfluencer] = useState(null)
  const [inspectCreator, setInspectCreator] = useState(null)
  const [fraudReport, setFraudReport] = useState(null)
  const [compareIds, setCompareIds] = useState([])
  const [compareData, setCompareData] = useState(null)
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('icy-saved-creators') || '[]')
    } catch {
      return []
    }
  })
  const [showContactModal, setShowContactModal] = useState(false)
  const [sortBy, setSortBy] = useState('brand_fit_score')
  const [syncing, setSyncing] = useState(false)
  const [lookupHandle, setLookupHandle] = useState('')
  const [lookingUp, setLookingUp] = useState(false)

  useEffect(() => {
    if (!aiMode) searchInfluencers(1)
  }, [filters, sortBy])

  const searchInfluencers = async (targetPage = page) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.platform !== 'all') params.append('platform', filters.platform)
      if (filters.niche !== 'all') params.append('niche', filters.niche)
      if (filters.country !== 'all') params.append('country', filters.country)
      if (filters.language !== 'all') params.append('language', filters.language)
      if (filters.content_type !== 'all') params.append('content_type', filters.content_type)
      if (filters.minFollowers) params.append('min_followers', filters.minFollowers)
      if (filters.maxFollowers) params.append('max_followers', filters.maxFollowers)
      if (filters.minEngagement) params.append('min_engagement', filters.minEngagement)
      if (filters.maxCostInr) params.append('max_cost_inr', filters.maxCostInr)
      if (searchTerm.trim()) {
        params.append('q', searchTerm.trim())
        params.append('live_search', 'true')
      }
      params.append('page', String(targetPage))
      params.append('limit', '24')

      const data = await apiCall(`/influencers?${params.toString()}`)
      if (data.success) {
        if (data.live_discovered > 0) {
          toast.success(`Found ${data.live_discovered} live creators from YouTube and saved to MongoDB!`)
        }
        if (data.pagination?.total !== undefined) {
          setTotalCount(data.pagination.total)
        }
        setPage(targetPage)
        const sorted = [...data.data].sort((a, b) => {
          if (sortBy === 'followers') return b.followers - a.followers
          if (sortBy === 'engagement_rate') return b.engagement_rate - a.engagement_rate
          return (b.match_score || b.brand_fit_score) - (a.match_score || a.brand_fit_score)
        })
        setInfluencers(sorted)
      }
    } catch (error) {
      toast.error(error.message || 'Failed to search influencers')
    } finally {
      setLoading(false)
    }
  }

  const runAiRecommendations = async (e) => {
    e.preventDefault()
    setAiMode(true)
    setLoading(true)
    try {
      const res = await apiCall('/influencers/recommend', {
        method: 'POST',
        body: JSON.stringify({
          objective: aiBrief.objective,
          niche: aiBrief.niche,
          target_audience: aiBrief.target_audience,
          country: aiBrief.country || null,
          budget_inr: aiBrief.budget_inr ? Number(aiBrief.budget_inr) : null,
          limit: 12
        })
      })
      if (res.success) {
        setInfluencers(res.recommendations || [])
        toast.success('AI Discovery ranked creators for your brief!')
      }
    } catch (err) {
      toast.error(err.message || 'AI recommendation failed')
    } finally {
      setLoading(false)
    }
  }

  const handleInspectCreator = async (inf) => {
    setInspectCreator(inf)
    setFraudReport(null)
    try {
      const res = await apiCall('/ai/fraud-detect', {
        method: 'POST',
        body: JSON.stringify({ username: inf.handle })
      })
      if (res.success) setFraudReport(res)
    } catch {
      // ignore
    }
  }

  const toggleSave = (inf) => {
    setSavedIds((prev) => {
      const exists = prev.includes(inf.id)
      const next = exists ? prev.filter((id) => id !== inf.id) : [...prev, inf.id]
      localStorage.setItem('icy-saved-creators', JSON.stringify(next))
      toast.success(exists ? `Removed ${inf.name} from shortlist` : `Shortlisted ${inf.name}`)
      return next
    })
  }

  const toggleCompare = (id) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 5 ? [...prev, id] : prev
    )
  }

  const runCompare = async () => {
    try {
      const res = await apiCall('/influencers/compare', {
        method: 'POST',
        body: JSON.stringify({ influencer_ids: compareIds })
      })
      if (res.success) setCompareData(res.data)
    } catch (err) {
      toast.error(err.message || 'Comparison failed')
    }
  }

  const sendEmail = async (emailData) => {
    try {
      const data = await apiCall('/messages/send-email', {
        method: 'POST',
        body: JSON.stringify(emailData)
      })
      if (data.success) {
        toast.success('Outreach saved & sent!')
        setShowContactModal(false)
      }
    } catch (error) {
      toast.error(error.message || 'Failed to send email')
    }
  }

  const handleLiveSync = async () => {
    setSyncing(true)
    try {
      const res = await apiCall('/influencers/live-sync', { method: 'POST' })
      if (res.success) {
        toast.success(`Synced ${res.synced} creators live from YouTube feeds!`)
        await searchInfluencers()
      }
    } catch (err) {
      toast.error(err.message || 'Live sync failed')
    } finally {
      setSyncing(false)
    }
  }

  const handleLookupCreator = async (e) => {
    e.preventDefault()
    const clean = lookupHandle.trim()
    if (!clean) return
    setLookingUp(true)
    try {
      if (clean.startsWith('@') || clean.startsWith('http') || clean.startsWith('UC')) {
        const res = await apiCall('/influencers/lookup', {
          method: 'POST',
          body: JSON.stringify({ handle: clean })
        })
        if (res.success && res.creator) {
          toast.success(`Loaded ${res.creator.name} (${res.creator.handle}) live!`)
          setLookupHandle('')
          await searchInfluencers()
        }
      } else {
        const res = await apiCall(`/influencers/live-search?q=${encodeURIComponent(clean)}`)
        if (res.success && Array.isArray(res.data)) {
          toast.success(`Found ${res.data.length} live creators matching "${clean}"!`)
          setInfluencers(res.data)
          setSearchTerm('')
          setAiMode(false)
        }
      }
    } catch (err) {
      toast.error(err.message || 'Could not resolve creator query')
    } finally {
      setLookingUp(false)
    }
  }

  const filteredInfluencers = influencers.filter(
    (inf) =>
      inf.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inf.handle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inf.niche.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const InfluencerCard = ({ influencer }) => {
    const isSaved = savedIds.includes(influencer.id)
    const isCompared = compareIds.includes(influencer.id)
    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ y: -4 }}
        className="bg-white rounded-2xl p-5 sm:p-6 shadow-lg border border-slate-200 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
      >
        <div>
          <div className="flex items-start justify-between gap-2 mb-4">
            <div className="flex items-center space-x-3 min-w-0">
              <div className="relative shrink-0">
                {influencer.avatar ? (
                  <img
                    src={influencer.avatar}
                    alt={influencer.name}
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border border-zinc-200 bg-zinc-100"
                  />
                ) : (
                  <div className="w-12 h-12 sm:w-14 sm:h-14 bg-zinc-900 rounded-full flex items-center justify-center text-white text-lg font-bold">
                    {influencer.name.charAt(0)}
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow border border-zinc-100">
                  {influencer.platform === 'instagram' && <Instagram className="w-3.5 h-3.5 text-pink-600" />}
                  {influencer.platform === 'youtube' && <Youtube className="w-3.5 h-3.5 text-red-600" />}
                  {influencer.platform === 'twitter' && <Twitter className="w-3.5 h-3.5 text-blue-600" />}
                </div>
              </div>
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate">{influencer.name}</h3>
                <a
                  href={
                    influencer.official_url ||
                    `https://www.youtube.com/@${(influencer.handle || '').replace(/^@/, '')}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs sm:text-sm text-indigo-600 hover:text-indigo-800 hover:underline truncate max-w-full"
                >
                  <span className="truncate">@{influencer.handle.replace(/^@/, '')}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
                <div className="flex items-center space-x-1 mt-0.5 text-xs text-slate-500">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{influencer.location}</span>
                </div>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="flex items-center justify-end space-x-1">
                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                <span className="text-sm font-bold text-slate-900">
                  {influencer.match_score || influencer.brand_fit_score}%
                </span>
              </div>
              <span className="text-[11px] text-slate-500">Match Score</span>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-3 mb-3">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <p className="text-xs font-semibold text-slate-800 truncate">{influencer.niche}</p>
              <span
                className={`text-[10px] px-2 py-0.5 rounded font-medium shrink-0 ${
                  influencer.data_source === 'youtube_public_live_feed'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-indigo-50 text-indigo-700'
                }`}
              >
                {influencer.data_source === 'youtube_public_live_feed' ? 'Live Feed' : 'Verified Channel'}
              </span>
            </div>
            {influencer.channel_id && (
              <p className="text-[10px] font-mono text-slate-500 truncate mb-1">
                ID: {influencer.channel_id}
              </p>
            )}
            <div className="flex flex-wrap gap-1.5 my-1.5">
              {(influencer.social_links?.youtube || influencer.platform === 'youtube') && (
                <a
                  href={influencer.social_links?.youtube || influencer.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[10px] font-semibold text-red-700 hover:bg-red-100"
                >
                  <Youtube className="w-3 h-3" />
                  <span>YT</span>
                </a>
              )}
              {(influencer.social_links?.instagram || influencer.instagram_handle) && (
                <a
                  href={influencer.social_links?.instagram || `https://www.instagram.com/${influencer.instagram_handle}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-pink-50 border border-pink-200 text-[10px] font-semibold text-pink-700 hover:bg-pink-100"
                >
                  <Instagram className="w-3 h-3" />
                  <span>IG</span>
                </a>
              )}
              {(influencer.social_links?.twitter || influencer.twitter_handle) && (
                <a
                  href={influencer.social_links?.twitter || `https://x.com/${influencer.twitter_handle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-100 border border-zinc-300 text-[10px] font-semibold text-zinc-900 hover:bg-zinc-200"
                >
                  <span>𝕏</span>
                </a>
              )}
              {(influencer.social_links?.facebook || influencer.facebook_handle) && (
                <a
                  href={influencer.social_links?.facebook || `https://www.facebook.com/${influencer.facebook_handle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-[10px] font-semibold text-blue-700 hover:bg-blue-100"
                >
                  <span>FB</span>
                </a>
              )}
              {(influencer.social_links?.snapchat || influencer.snapchat_handle) && (
                <a
                  href={influencer.social_links?.snapchat || `https://www.snapchat.com/add/${influencer.snapchat_handle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-yellow-50 border border-yellow-300 text-[10px] font-semibold text-yellow-800 hover:bg-yellow-100"
                >
                  <span>Snap</span>
                </a>
              )}
              {influencer.contact_email && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[10px] font-mono text-emerald-800 max-w-full truncate">
                  <Mail className="w-3 h-3 shrink-0" />
                  <span className="truncate">{influencer.contact_email}</span>
                </span>
              )}
            </div>
            {influencer.recommendation_explanation && (
              <p className="text-[11px] text-slate-600 mb-2">{influencer.recommendation_explanation}</p>
            )}
            <div className="flex flex-wrap gap-1.5">
              {influencer.content_style?.slice(0, 3).map((style, idx) => (
                <span key={idx} className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-[11px]">
                  {style}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 mb-4 text-center bg-slate-50/70 rounded-xl p-2.5">
            <div>
              <div className="text-sm font-bold text-slate-900">
                {influencer.followers >= 1000000
                  ? `${(influencer.followers / 1000000).toFixed(1)}M`
                  : `${(influencer.followers / 1000).toFixed(0)}K`}
              </div>
              <div className="text-[10px] text-slate-500">Followers</div>
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">{influencer.engagement_rate}%</div>
              <div className="text-[10px] text-slate-500">Eng Rate</div>
            </div>
            <div>
              <div className="text-sm font-bold text-emerald-700">
                {Math.round((influencer.authenticity_score || 0.9) * 100)}%
              </div>
              <div className="text-[10px] text-slate-500">Authentic</div>
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">
                ₹{((influencer.estimated_cost_inr || 4000) / 1000).toFixed(1)}K
              </div>
              <div className="text-[10px] text-slate-500">Est. Cost</div>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => {
              setSelectedInfluencer(influencer)
              setShowContactModal(true)
            }}
            className="flex-1 bg-zinc-950 hover:bg-zinc-800 text-white py-2 px-3 rounded-lg font-medium transition-all flex items-center justify-center space-x-1.5 text-xs sm:text-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-orange-400" />
            <span>Auto-Write Pitch</span>
          </button>
          <a
            href={
              influencer.official_url ||
              `https://www.youtube.com/@${(influencer.handle || '').replace(/^@/, '')}`
            }
            target="_blank"
            rel="noopener noreferrer"
            title="Open Official Channel"
            className="p-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
          <button
            onClick={() => handleInspectCreator(influencer)}
            title="Inspect Creator Intelligence & Authenticity"
            className="p-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => toggleSave(influencer)}
            title="Shortlist Creator"
            className={`p-2 border rounded-lg transition-colors ${
              isSaved ? 'border-pink-300 bg-pink-50 text-pink-600' : 'border-slate-300 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={() => toggleCompare(influencer.id)}
            title="Select for Comparison"
            className={`p-2 border rounded-lg transition-colors ${
              isCompared
                ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                : 'border-slate-300 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <GitCompare className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="container mx-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-1">AI Creator Discovery</h1>
            <p className="text-slate-600 text-sm sm:text-base">
              Verified creators with official platform IDs, direct profile links, and free live YouTube feed syncing
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLiveSync}
              disabled={syncing}
              className="btn-secondary gap-1.5 text-xs sm:text-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Syncing Live...' : 'Sync Live Feeds'}</span>
            </button>
            {compareIds.length >= 2 && (
              <button onClick={runCompare} className="btn-primary flex items-center space-x-2 text-xs sm:text-sm">
                <GitCompare className="w-4 h-4" />
                <span>Compare ({compareIds.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Universal Real-Time Creator Search Bar */}
        <form
          onSubmit={handleLookupCreator}
          className="bg-white border border-blue-200 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-xs"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800 shrink-0">
            <PlusCircle className="w-4 h-4 text-blue-600" />
            <span>Universal Live Search:</span>
          </div>
          <input
            type="text"
            value={lookupHandle}
            onChange={(e) => setLookupHandle(e.target.value)}
            placeholder="Type ANY creator name, niche, or @handle (e.g., Dhruv Rathee, Sandeep Maheshwari, Beauty India)..."
            className="input-field py-2 text-sm flex-1"
          />
          <button
            type="submit"
            disabled={lookingUp || !lookupHandle.trim()}
            className="btn-primary py-2 px-4 text-xs sm:text-sm whitespace-nowrap disabled:opacity-50"
          >
            {lookingUp ? 'Searching Live...' : 'Search Live Creators'}
          </button>
        </form>

        {/* AI Recommendation Brief Bar */}
        <form
          onSubmit={runAiRecommendations}
          className="bg-gradient-to-r from-indigo-600 to-purple-700 rounded-2xl p-5 sm:p-6 text-white mb-8 shadow-lg"
        >
          <div className="flex items-center space-x-2 mb-3">
            <Sparkles className="w-5 h-5 text-amber-300" />
            <h2 className="font-bold text-base sm:text-lg">AI Campaign-Fit Recommender</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              placeholder="Niche / Product (e.g., skincare, tech)"
              value={aiBrief.niche}
              onChange={(e) => setAiBrief((p) => ({ ...p, niche: e.target.value }))}
              className="px-3.5 py-2.5 rounded-xl bg-white/15 border border-white/25 text-white placeholder:text-white/70 text-sm focus:outline-none"
            />
            <input
              type="text"
              placeholder="Target Audience"
              value={aiBrief.target_audience}
              onChange={(e) => setAiBrief((p) => ({ ...p, target_audience: e.target.value }))}
              className="px-3.5 py-2.5 rounded-xl bg-white/15 border border-white/25 text-white placeholder:text-white/70 text-sm focus:outline-none"
            />
            <input
              type="text"
              placeholder="Country (e.g., India)"
              value={aiBrief.country}
              onChange={(e) => setAiBrief((p) => ({ ...p, country: e.target.value }))}
              className="px-3.5 py-2.5 rounded-xl bg-white/15 border border-white/25 text-white placeholder:text-white/70 text-sm focus:outline-none"
            />
            <input
              type="number"
              placeholder="Max Budget (₹)"
              value={aiBrief.budget_inr}
              onChange={(e) => setAiBrief((p) => ({ ...p, budget_inr: e.target.value }))}
              className="px-3.5 py-2.5 rounded-xl bg-white/15 border border-white/25 text-white placeholder:text-white/70 text-sm focus:outline-none"
            />
            <button
              type="submit"
              className="bg-white text-indigo-700 hover:bg-indigo-50 font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors"
            >
              Get AI Matches
            </button>
          </div>
        </form>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/4">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 lg:sticky lg:top-24 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">Filters</h3>
                {aiMode && (
                  <button
                    onClick={() => {
                      setAiMode(false)
                      searchInfluencers()
                    }}
                    className="text-xs text-indigo-600 font-medium"
                  >
                    Reset AI
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Search</label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-field pl-10 py-2 text-sm"
                    placeholder="Name, handle, city..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Platform</label>
                  <select
                    value={filters.platform}
                    onChange={(e) => setFilters((p) => ({ ...p, platform: e.target.value }))}
                    className="input-field py-2 text-sm"
                  >
                    <option value="all">All Platforms (1,450+)</option>
                    <option value="youtube">YouTube</option>
                    <option value="instagram">Instagram</option>
                    <option value="twitter">X (Twitter)</option>
                    <option value="facebook">Facebook (Meta)</option>
                    <option value="snapchat">Snapchat</option>
                    <option value="tiktok">TikTok</option>
                    <option value="linkedin">LinkedIn</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Country</label>
                  <select
                    value={filters.country}
                    onChange={(e) => setFilters((p) => ({ ...p, country: e.target.value }))}
                    className="input-field py-2 text-sm"
                  >
                    <option value="all">All Countries</option>
                    <option value="India">India</option>
                    <option value="USA">USA</option>
                    <option value="UK">UK</option>
                    <option value="Canada">Canada</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                  <select
                    value={filters.niche}
                    onChange={(e) => setFilters((p) => ({ ...p, niche: e.target.value }))}
                    className="input-field py-2 text-sm"
                  >
                    <option value="all">All Niches</option>
                    <option value="beauty">Beauty & Skincare</option>
                    <option value="tech">Technology</option>
                    <option value="fashion">Fashion</option>
                    <option value="fitness">Fitness</option>
                    <option value="lifestyle">Lifestyle</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Max Price (₹)</label>
                  <input
                    type="number"
                    value={filters.maxCostInr}
                    onChange={(e) => setFilters((p) => ({ ...p, maxCostInr: e.target.value }))}
                    className="input-field py-2 text-sm"
                    placeholder="e.g., 5000"
                  />
                </div>
              </div>

              <button onClick={() => { setAiMode(false); searchInfluencers() }} className="w-full btn-primary py-2.5 text-sm">
                Apply Filters
              </button>
            </div>
          </div>

          <div className="lg:w-3/4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <span className="text-sm text-slate-600">
                {filteredInfluencers.length} shown {totalCount > 0 ? `of ${totalCount.toLocaleString('en-IN')} verified creators` : ''} {aiMode ? '(AI Ranked)' : ''}
              </span>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-600">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  <option value="brand_fit_score">Match Score</option>
                  <option value="followers">Followers</option>
                  <option value="engagement_rate">Engagement Rate</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="animate-pulse bg-slate-200 h-64 rounded-2xl" />
                ))}
              </div>
            ) : (
              <>
                <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredInfluencers.map((inf) => (
                    <InfluencerCard key={inf.id} influencer={inf} />
                  ))}
                </motion.div>
                {!aiMode && totalCount > 24 && (
                  <div className="flex items-center justify-between gap-4 mt-8 pt-6 border-t border-slate-200">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => searchInfluencers(page - 1)}
                      className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Previous Page
                    </button>
                    <span className="text-xs sm:text-sm text-slate-600 font-medium tabular-nums">
                      Page {page} of {Math.max(1, Math.ceil(totalCount / 24))} • {totalCount.toLocaleString('en-IN')} Total Creators
                    </span>
                    <button
                      type="button"
                      disabled={page >= Math.ceil(totalCount / 24)}
                      onClick={() => searchInfluencers(page + 1)}
                      className="px-4 py-2 rounded-xl bg-zinc-950 text-white text-xs sm:text-sm font-semibold hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Next Page
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Creator Intelligence & Fraud Modal */}
        <AnimatePresence>
          {inspectCreator && (
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setInspectCreator(null)}
            >
              <div
                className="bg-white rounded-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{inspectCreator.name}</h3>
                    <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500 mt-0.5">
                      <span>@{inspectCreator.handle?.replace(/^@/, '')} • {inspectCreator.location}</span>
                      {inspectCreator.official_url && (
                        <a
                          href={inspectCreator.official_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-indigo-600 hover:underline font-medium"
                        >
                          <span>Official Channel</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                    {inspectCreator.channel_id && (
                      <p className="text-[11px] font-mono text-slate-400 mt-0.5">ID: {inspectCreator.channel_id}</p>
                    )}
                  </div>
                  <button onClick={() => setInspectCreator(null)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {fraudReport ? (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="flex items-center space-x-1.5 text-sm font-semibold text-slate-800">
                          <Shield className="w-4 h-4 text-emerald-600" />
                          <span>{fraudReport.risk_classification}</span>
                        </span>
                        <span className="text-lg font-bold text-emerald-700">
                          {fraudReport.authenticity_score}% Authentic
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        Source: {fraudReport.data_source} • Confidence: {fraudReport.confidence_level}%
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-600 uppercase mb-2">Evidence & Signals</h4>
                      <div className="space-y-2">
                        {fraudReport.evidence?.map((ev, i) => (
                          <div key={i} className="text-xs p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
                            {ev.description}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 py-6 text-center">Running evidence-based authenticity check...</p>
                )}
              </div>
            </div>
          )}

          {/* Side-by-side Comparison Modal */}
          {compareData && (
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setCompareData(null)}
            >
              <div
                className="bg-white rounded-2xl max-w-4xl w-full p-6 max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-slate-900">Creator Side-by-Side Comparison</h3>
                  <button onClick={() => setCompareData(null)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-600">
                        <th className="py-2 pr-4">Creator</th>
                        <th className="py-2 pr-4">Platform</th>
                        <th className="py-2 pr-4">Followers</th>
                        <th className="py-2 pr-4">Eng Rate</th>
                        <th className="py-2 pr-4">Authenticity</th>
                        <th className="py-2 pr-4">Est. Cost</th>
                        <th className="py-2">Expected Reach</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compareData.map((c) => (
                        <tr key={c.id} className="border-b border-slate-100">
                          <td className="py-3 pr-4 font-semibold text-slate-900">{c.name}</td>
                          <td className="py-3 pr-4 capitalize">{c.platform}</td>
                          <td className="py-3 pr-4">{c.followers.toLocaleString()}</td>
                          <td className="py-3 pr-4">{c.engagement_rate}%</td>
                          <td className="py-3 pr-4 text-emerald-700 font-medium">
                            {Math.round((c.authenticity_score || 0.9) * 100)}%
                          </td>
                          <td className="py-3 pr-4">₹{c.estimated_cost_inr?.toLocaleString()}</td>
                          <td className="py-3">{c.expected_reach?.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Auto-Write Pitch & Gmail Contact Modal */}
          {showContactModal && selectedInfluencer && (
            <AutoPitchModal
              creator={selectedInfluencer}
              onClose={() => setShowContactModal(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default InfluencerSearch
