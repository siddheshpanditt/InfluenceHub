import React, { useState, useMemo } from 'react'
import {
  Shield,
  MessageSquare,
  Hash,
  Users,
  TrendingUp,
  BarChart3,
  Calculator,
  Zap,
  Target,
  Play,
  Copy,
  RefreshCw,
  IndianRupee,
  Video,
  ExternalLink,
  X
} from 'lucide-react'
import toast from 'react-hot-toast'
import { apiCall, formatCurrency } from '../utils/api'
import { useAuth } from '../contexts/AuthContext'
import { Badge, Card, PageHeader } from '../components/ds'

const QUICK_HANDLES = ['@TechBurner', '@CarryMinati', '@MostlySane', '@warikoo']

const TOOL_DEFINITIONS = [
  {
    id: 'fraud-detection',
    endpoint: 'fraud-detect',
    name: 'Authenticity & Fraud Audit',
    description: 'Inspect channel engagement consistency, follower scale, and live YouTube feed signals before partnering.',
    icon: Shield,
    category: 'Intelligence',
    roles: ['company', 'agency', 'admin', 'influencer'],
    accent: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    inputs: [
      {
        name: 'username',
        label: 'Creator Handle or Name',
        type: 'text',
        defaultValue: '@TechBurner',
        placeholder: '@TechBurner or any YouTube @handle'
      }
    ]
  },
  {
    id: 'rate-card-calculator',
    endpoint: 'rate-card-calculator',
    name: 'Creator Rate Card Estimator (₹)',
    description: 'Calculate fair Indian creator sponsorship pricing for Reels/Shorts, Integrations, Usage Rights & 18% GST.',
    icon: IndianRupee,
    category: 'Creator Monetization',
    roles: ['influencer', 'agency', 'company'],
    accent: 'text-indigo-600 bg-indigo-50 border-indigo-200',
    inputs: [
      { name: 'followers', label: 'Subscribers / Followers', type: 'number', defaultValue: '100000', placeholder: '100000' },
      { name: 'engagement_rate', label: 'Engagement Rate (%)', type: 'number', defaultValue: '4.5', placeholder: '4.5' },
      { name: 'platform', label: 'Platform', type: 'select', defaultValue: 'youtube', options: ['youtube', 'instagram'] },
      { name: 'niche', label: 'Category', type: 'select', defaultValue: 'technology', options: ['technology', 'finance', 'beauty', 'lifestyle', 'fitness', 'food'] }
    ]
  },
  {
    id: 'script-generator',
    endpoint: 'script-generator',
    name: 'Reel & Shorts Script Studio',
    description: 'Generate ready-to-shoot 3-second hooks, product demo beats, and CTAs in Hinglish, English, or Hindi.',
    icon: Video,
    category: 'Creator Studio',
    roles: ['influencer', 'company', 'agency'],
    accent: 'text-rose-600 bg-rose-50 border-rose-200',
    inputs: [
      { name: 'product', label: 'Product / Campaign Topic', type: 'text', defaultValue: 'Wireless ANC Earbuds under ₹2,000', placeholder: 'e.g., Vitamin C Serum / Fintech App' },
      { name: 'platform', label: 'Format', type: 'select', defaultValue: 'YouTube Shorts / Reel', options: ['YouTube Shorts / Reel', 'Dedicated YouTube Integration', 'Instagram Carousel'] },
      { name: 'language', label: 'Script Language', type: 'select', defaultValue: 'Hinglish', options: ['Hinglish', 'English', 'Hindi'] },
      { name: 'cta', label: 'Call To Action', type: 'text', defaultValue: 'Link in pinned comment & bio', placeholder: 'e.g., Use code SAVE15' }
    ]
  },
  {
    id: 'roi-calculator',
    endpoint: 'roi-calculator',
    name: 'INR ROI & Budget Forecaster',
    description: 'Forecast campaign conversions, revenue in INR (₹), ROAS multiple, CPA, and CPM before launching.',
    icon: Calculator,
    category: 'Finance',
    roles: ['company', 'agency', 'admin'],
    accent: 'text-amber-600 bg-amber-50 border-amber-200',
    inputs: [
      { name: 'budget', label: 'Campaign Budget (₹)', type: 'number', defaultValue: '50000', placeholder: '50000' },
      { name: 'reach', label: 'Expected Reach', type: 'number', defaultValue: '250000', placeholder: '250000' },
      { name: 'conversion_rate', label: 'Conversion Rate (%)', type: 'number', defaultValue: '2.0', placeholder: '2.0' },
      { name: 'avg_order_value', label: 'Average Order Value (₹)', type: 'number', defaultValue: '1200', placeholder: '1200' }
    ]
  },
  {
    id: 'competitor-analyzer',
    endpoint: 'competitor-analyzer',
    name: 'Live Channel Benchmark',
    description: 'Inspect any real MongoDB or live YouTube creator profile: subscriber scale, recent uploads & INR cost model.',
    icon: Target,
    category: 'Intelligence',
    roles: ['company', 'agency', 'influencer', 'admin'],
    accent: 'text-teal-600 bg-teal-50 border-teal-200',
    inputs: [
      {
        name: 'username',
        label: 'Creator / Competitor @Handle',
        type: 'text',
        defaultValue: '@TechnicalGuruji',
        placeholder: '@TechnicalGuruji or @MrBeast'
      }
    ]
  },
  {
    id: 'message-generator',
    endpoint: 'message-generator',
    name: 'Outreach & Brand Pitch Writer',
    description: 'Draft tailored collaboration outreach (for brands) or sponsorship pitch replies (for creators).',
    icon: MessageSquare,
    category: 'Communication',
    roles: ['company', 'agency', 'influencer'],
    accent: 'text-sky-600 bg-sky-50 border-sky-200',
    inputs: [
      { name: 'influencer_name', label: 'Creator Name', type: 'text', defaultValue: 'Tech Burner', placeholder: 'Creator name' },
      { name: 'brand_name', label: 'Brand Name', type: 'text', defaultValue: 'Your D2C Brand', placeholder: 'Brand name' },
      { name: 'product_type', label: 'Product / Category', type: 'text', defaultValue: 'Consumer Tech', placeholder: 'Skincare, SaaS, Tech...' },
      { name: 'tone', label: 'Tone', type: 'select', defaultValue: 'professional', options: ['professional', 'friendly', 'casual'] }
    ]
  },
  {
    id: 'audience-analyzer',
    endpoint: 'audience-analyzer',
    name: 'Audience Insights (MongoDB)',
    description: 'Aggregate real creator engagement averages, Indian/global reach share, and optimal IST posting slots.',
    icon: Users,
    category: 'Analytics',
    roles: ['company', 'agency', 'influencer'],
    accent: 'text-violet-600 bg-violet-50 border-violet-200',
    inputs: [
      { name: 'platform', label: 'Platform', type: 'select', defaultValue: 'youtube', options: ['youtube', 'instagram', 'all'] },
      { name: 'niche', label: 'Category', type: 'select', defaultValue: 'technology', options: ['technology', 'entertainment', 'comedy', 'food', 'finance', 'lifestyle'] }
    ]
  },
  {
    id: 'trend-analyzer',
    endpoint: 'trend-analyzer',
    name: 'India Trend Intelligence',
    description: 'Discover active topic leaders and high-performing recent uploads from verified channels in your category.',
    icon: TrendingUp,
    category: 'Research',
    roles: ['company', 'agency', 'influencer'],
    accent: 'text-pink-600 bg-pink-50 border-pink-200',
    inputs: [
      { name: 'industry', label: 'Category', type: 'select', defaultValue: 'tech', options: ['tech', 'entertainment', 'finance', 'food', 'lifestyle', 'gaming'] }
    ]
  },
  {
    id: 'hashtag-generator',
    endpoint: 'hashtag-generator',
    name: 'Hashtag Cluster Generator',
    description: 'Generate discovery hashtags tailored for YouTube Shorts and Instagram Reels in India.',
    icon: Hash,
    category: 'Creator Studio',
    roles: ['influencer', 'company', 'agency'],
    accent: 'text-purple-600 bg-purple-50 border-purple-200',
    inputs: [
      { name: 'topic', label: 'Topic', type: 'text', defaultValue: 'Smartphone Camera Test', placeholder: 'e.g., Budget Skincare Routine' },
      { name: 'niche', label: 'Niche', type: 'text', defaultValue: 'TechIndia', placeholder: 'e.g., BeautyIndia' },
      { name: 'platform', label: 'Platform', type: 'select', defaultValue: 'youtube', options: ['youtube', 'instagram'] }
    ]
  },
  {
    id: 'performance-optimizer',
    endpoint: 'performance-optimizer',
    name: 'Performance & CPM Optimizer',
    description: 'Benchmark current engagement vs. reach to optimize IST schedule, hook mix, and target INR CPM.',
    icon: Zap,
    category: 'Analytics',
    roles: ['company', 'agency', 'influencer'],
    accent: 'text-blue-600 bg-blue-50 border-blue-200',
    inputs: [
      { name: 'engagement_rate', label: 'Current Engagement Rate (%)', type: 'number', defaultValue: '4.2', placeholder: '4.2' },
      { name: 'reach', label: 'Average Views / Reach', type: 'number', defaultValue: '100000', placeholder: '100000' }
    ]
  }
]

const buildDefaultInputs = (tool) => {
  const map = {}
  tool.inputs.forEach((inp) => {
    map[inp.name] = inp.defaultValue ?? ''
  })
  return map
}

const AITools = () => {
  const { user } = useAuth()
  const role = user?.userType || 'company'
  const [filterScope, setFilterScope] = useState('recommended')
  const [activeTool, setActiveTool] = useState(null)
  const [formInputs, setFormInputs] = useState({})
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState({})

  const visibleTools = useMemo(() => {
    if (filterScope === 'all') return TOOL_DEFINITIONS
    return TOOL_DEFINITIONS.filter((t) => t.roles.includes(role)).sort((a, b) => {
      // Put creator monetization/studio tools first for influencers, ROI/fraud first for brands/agencies
      if (role === 'influencer') {
        const score = (id) => (['rate-card-calculator', 'script-generator', 'fraud-detection', 'competitor-analyzer'].includes(id) ? 0 : 1)
        return score(a.id) - score(b.id)
      }
      return 0
    })
  }, [role, filterScope])

  const openTool = (tool) => {
    setActiveTool(tool)
    setFormInputs(buildDefaultInputs(tool))
  }

  const runTool = async (e) => {
    e.preventDefault()
    if (!activeTool) return
    setLoading(true)
    try {
      const data = await apiCall(`/ai/${activeTool.endpoint}`, {
        method: 'POST',
        body: JSON.stringify(formInputs)
      })
      if (data.success) {
        setResults((prev) => ({ ...prev, [activeTool.id]: data }))
        toast.success('Analysis ready!')
      } else {
        toast.error(data.detail || 'Could not run analysis')
      }
    } catch (error) {
      toast.error(error.message || 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const copyText = (txt) => {
    navigator.clipboard.writeText(txt)
    toast.success('Copied to clipboard!')
  }

  const activeResult = activeTool ? results[activeTool.id] : null

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <PageHeader
        title={role === 'influencer' ? 'Creator AI Studio & Rate Card' : 'AI Intelligence Suite'}
        description={
          role === 'influencer'
            ? 'Tools built for Indian creators: INR sponsorship rate card estimator, Reels/Shorts script studio, and live channel audits'
            : 'Real-time channel authenticity audits, INR ROI forecasting, competitor benchmarking, and outreach automation'
        }
        badge={<Badge variant="brand">INR (₹) • Live DB</Badge>}
        actions={
          <div className="inline-flex rounded-xl border border-zinc-200 bg-white p-1 text-xs">
            <button
              onClick={() => setFilterScope('recommended')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filterScope === 'recommended' ? 'bg-zinc-950 text-white' : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              For Your Profile ({role === 'influencer' ? 'Creator' : role === 'agency' ? 'Agency' : 'Brand'})
            </button>
            <button
              onClick={() => setFilterScope('all')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filterScope === 'all' ? 'bg-zinc-950 text-white' : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              All Tools ({TOOL_DEFINITIONS.length})
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleTools.map((tool) => {
          const Icon = tool.icon
          const hasResult = Boolean(results[tool.id])
          return (
            <Card
              key={tool.id}
              onClick={() => openTool(tool)}
              className="cursor-pointer hover:border-zinc-400 transition-all flex flex-col justify-between group"
              padding="p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${tool.accent}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <Badge variant={hasResult ? 'success' : 'neutral'}>
                    {hasResult ? 'Ready' : tool.category}
                  </Badge>
                </div>
                <h3 className="text-base font-semibold text-zinc-950 mb-1.5">{tool.name}</h3>
                <p className="text-xs text-zinc-600 leading-relaxed mb-4">{tool.description}</p>
              </div>
              <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs font-medium text-zinc-900">
                <span>Launch Tool</span>
                <Play className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-950 transition-colors" />
              </div>
            </Card>
          )
        })}
      </div>

      {activeTool && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setActiveTool(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-zinc-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 sm:p-6 border-b border-zinc-200 flex items-start justify-between gap-4">
              <div className="flex items-center space-x-3.5">
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${activeTool.accent}`}>
                  <activeTool.icon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold text-zinc-950">{activeTool.name}</h2>
                  <p className="text-xs sm:text-sm text-zinc-600">{activeTool.description}</p>
                </div>
              </div>
              <button
                onClick={() => setActiveTool(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form onSubmit={runTool} className="space-y-4">
                {(activeTool.id === 'fraud-detection' || activeTool.id === 'competitor-analyzer') && (
                  <div>
                    <p className="text-[11px] font-medium text-zinc-500 mb-1.5">Quick-fill verified creators:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_HANDLES.map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => setFormInputs((p) => ({ ...p, username: h }))}
                          className="px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-xs font-medium text-zinc-800"
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeTool.inputs.map((inp) => (
                  <div key={inp.name}>
                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">{inp.label}</label>
                    {inp.type === 'select' ? (
                      <select
                        className="input-field"
                        value={formInputs[inp.name] ?? inp.defaultValue ?? ''}
                        onChange={(e) => setFormInputs((p) => ({ ...p, [inp.name]: e.target.value }))}
                        required
                      >
                        {inp.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={inp.type}
                        step={inp.type === 'number' ? 'any' : undefined}
                        placeholder={inp.placeholder}
                        className="input-field"
                        value={formInputs[inp.name] ?? ''}
                        onChange={(e) => setFormInputs((p) => ({ ...p, [inp.name]: e.target.value }))}
                        required
                      />
                    )}
                  </div>
                ))}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary py-2.5 gap-2"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Analyzing Live Data...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Run Analysis</span>
                    </>
                  )}
                </button>
              </form>

              <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 sm:p-5">
                {!activeResult ? (
                  <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center text-zinc-500">
                    <BarChart3 className="w-10 h-10 mb-2 opacity-40" />
                    <p className="text-sm font-medium text-zinc-700">Ready to run</p>
                    <p className="text-xs text-zinc-500 mt-0.5">Adjust inputs and click Run Analysis</p>
                  </div>
                ) : (
                  <div className="space-y-4 text-sm">
                    {activeTool.id === 'fraud-detection' && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-zinc-900">{activeResult.risk_classification}</span>
                          <Badge variant={activeResult.fraud_risk_score < 30 ? 'success' : 'warning'}>
                            {activeResult.authenticity_score}% Authentic
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-white p-3 rounded-xl border border-zinc-200">
                            <p className="text-[11px] text-zinc-500">Subscribers</p>
                            <p className="font-bold text-zinc-950 tabular-nums">
                              {(activeResult.followers || 0).toLocaleString('en-IN')}
                            </p>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-zinc-200">
                            <p className="text-[11px] text-zinc-500">Engagement / Confidence</p>
                            <p className="font-bold text-zinc-950 tabular-nums">
                              {activeResult.engagement_rate || 0}% · {activeResult.confidence_level}%
                            </p>
                          </div>
                        </div>
                        {activeResult.official_url && (
                          <a
                            href={activeResult.official_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                          >
                            <span>Open Official Channel ({activeResult.channel_id})</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        <div className="space-y-2">
                          {activeResult.evidence?.map((ev, i) => (
                            <div key={i} className="text-xs p-2.5 rounded-lg bg-white border border-zinc-200 text-zinc-700">
                              {ev.description}
                            </div>
                          ))}
                        </div>
                        <p className="text-[11px] text-zinc-500">Source: {activeResult.data_source}</p>
                      </>
                    )}

                    {activeTool.id === 'rate-card-calculator' && activeResult.rate_card && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-zinc-950">Recommended Quote (INR)</span>
                          <Badge variant="brand">Model Estimate</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-2.5 text-xs">
                          <div className="bg-white p-3 rounded-xl border border-zinc-200">
                            <p className="text-zinc-500">Reel / YouTube Short</p>
                            <p className="text-base font-bold text-zinc-950 tabular-nums mt-0.5">
                              {formatCurrency(activeResult.rate_card.reel_or_short_inr)}
                            </p>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-zinc-200">
                            <p className="text-zinc-500">60s Video Integration</p>
                            <p className="text-base font-bold text-indigo-600 tabular-nums mt-0.5">
                              {formatCurrency(activeResult.rate_card.integrated_mention_inr)}
                            </p>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-zinc-200">
                            <p className="text-zinc-500">Dedicated Full Video</p>
                            <p className="text-base font-bold text-zinc-950 tabular-nums mt-0.5">
                              {formatCurrency(activeResult.rate_card.dedicated_video_inr)}
                            </p>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-zinc-200">
                            <p className="text-zinc-500">With 18% GST Invoice</p>
                            <p className="text-base font-bold text-emerald-700 tabular-nums mt-0.5">
                              {formatCurrency(activeResult.rate_card.total_with_gst_inr)}
                            </p>
                          </div>
                        </div>
                        <p className="text-xs text-zinc-600 bg-white p-3 rounded-xl border border-zinc-200">
                          {activeResult.rate_card.tip}
                        </p>
                      </>
                    )}

                    {activeTool.id === 'script-generator' && activeResult.script && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-zinc-950">
                            {activeResult.script.language} {activeResult.script.platform}
                          </span>
                          <button
                            onClick={() =>
                              copyText(`${activeResult.script.hook}\n\n${activeResult.script.body}\n\n${activeResult.script.cta}`)
                            }
                            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Script</span>
                          </button>
                        </div>
                        <div className="bg-white p-3.5 rounded-xl border border-zinc-200 space-y-2.5 text-xs">
                          <div>
                            <span className="font-semibold text-zinc-900">Hook: </span>
                            <span className="text-zinc-700">{activeResult.script.hook}</span>
                          </div>
                          <pre className="whitespace-pre-wrap font-sans text-zinc-700 leading-relaxed">
                            {activeResult.script.body}
                          </pre>
                          <div className="pt-2 border-t border-zinc-100 font-medium text-indigo-700">
                            {activeResult.script.cta}
                          </div>
                        </div>
                      </>
                    )}

                    {activeTool.id === 'roi-calculator' && activeResult.calculations && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-zinc-950">INR Campaign Projection</span>
                          <Badge variant="brand">ROAS {activeResult.calculations.roas_multiple}x</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div className="bg-white p-3 rounded-xl border border-zinc-200">
                            <p className="text-zinc-500">Expected Revenue</p>
                            <p className="text-lg font-bold text-emerald-700 tabular-nums">
                              {formatCurrency(activeResult.calculations.expected_revenue)}
                            </p>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-zinc-200">
                            <p className="text-zinc-500">Projected ROI</p>
                            <p className="text-lg font-bold text-zinc-950 tabular-nums">
                              {activeResult.calculations.roi_percentage}%
                            </p>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-zinc-200">
                            <p className="text-zinc-500">Est. CPA / CPM</p>
                            <p className="font-bold text-zinc-950 tabular-nums">
                              {formatCurrency(activeResult.calculations.estimated_cpa)} / {formatCurrency(activeResult.calculations.estimated_cpm)}
                            </p>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-zinc-200">
                            <p className="text-zinc-500">Est. Conversions</p>
                            <p className="font-bold text-zinc-950 tabular-nums">
                              {activeResult.calculations.expected_conversions?.toLocaleString('en-IN')}
                            </p>
                          </div>
                        </div>
                      </>
                    )}

                    {activeTool.id === 'competitor-analyzer' && activeResult.analysis && (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h4 className="font-semibold text-zinc-950">{activeResult.analysis.competitor_profile?.name}</h4>
                            <p className="text-xs text-zinc-500">{activeResult.analysis.competitor_profile?.username}</p>
                          </div>
                          {activeResult.analysis.competitor_profile?.official_url && (
                            <a
                              href={activeResult.analysis.competitor_profile.official_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                            >
                              <span>Open Channel</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div className="bg-white p-2.5 rounded-xl border border-zinc-200">
                            <p className="text-zinc-500">Subscribers</p>
                            <p className="font-bold tabular-nums">
                              {(activeResult.analysis.competitor_profile?.followers || 0).toLocaleString('en-IN')}
                            </p>
                          </div>
                          <div className="bg-white p-2.5 rounded-xl border border-zinc-200">
                            <p className="text-zinc-500">Engagement</p>
                            <p className="font-bold">{activeResult.analysis.competitor_profile?.engagement_rate}%</p>
                          </div>
                          <div className="bg-white p-2.5 rounded-xl border border-zinc-200">
                            <p className="text-zinc-500">Avg Views</p>
                            <p className="font-bold tabular-nums">
                              {(activeResult.analysis.competitor_profile?.avg_recent_views || 0).toLocaleString('en-IN')}
                            </p>
                          </div>
                        </div>
                        <ul className="space-y-1.5 text-xs text-zinc-700">
                          {activeResult.analysis.opportunities?.map((o, i) => (
                            <li key={i} className="bg-white p-2.5 rounded-lg border border-zinc-200">
                              {o}
                            </li>
                          ))}
                        </ul>
                      </>
                    )}

                    {activeTool.id === 'message-generator' && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-zinc-950">Outreach Draft</span>
                          <button
                            onClick={() => copyText(activeResult.message)}
                            className="inline-flex items-center gap-1 text-xs text-indigo-600 font-medium"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </button>
                        </div>
                        <pre className="bg-white p-3.5 rounded-xl border border-zinc-200 whitespace-pre-wrap font-sans text-xs text-zinc-700">
                          {activeResult.message}
                        </pre>
                      </>
                    )}

                    {activeTool.id === 'audience-analyzer' && activeResult.analysis && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-zinc-950 capitalize">
                            {activeResult.analysis.platform} · {activeResult.analysis.niche}
                          </span>
                          <Badge variant="success">{activeResult.analysis.audience_health?.authenticity_score}% Auth</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-white p-2.5 rounded-xl border border-zinc-200">
                            <p className="text-zinc-500">Avg Engagement</p>
                            <p className="font-bold">{activeResult.analysis.engagement_patterns?.avg_engagement_rate}%</p>
                          </div>
                          <div className="bg-white p-2.5 rounded-xl border border-zinc-200">
                            <p className="text-zinc-500">Peak Window</p>
                            <p className="font-bold">{activeResult.analysis.engagement_patterns?.peak_activity}</p>
                          </div>
                        </div>
                        <ul className="space-y-1.5 text-xs text-zinc-700">
                          {activeResult.analysis.recommendations?.map((r, i) => (
                            <li key={i} className="bg-white p-2.5 rounded-lg border border-zinc-200">{r}</li>
                          ))}
                        </ul>
                      </>
                    )}

                    {activeTool.id === 'trend-analyzer' && activeResult.trends && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-zinc-950">{activeResult.trends.industry} Trends</span>
                          <Badge variant="brand">{activeResult.trends.avg_niche_engagement}% Avg Eng</Badge>
                        </div>
                        <div className="space-y-2 text-xs">
                          {activeResult.trends.content_trends?.map((c, i) => (
                            <div key={i} className="bg-white p-2.5 rounded-xl border border-zinc-200 flex justify-between gap-2">
                              <span className="font-medium text-zinc-800 truncate">{c.type}</span>
                              <span className="text-emerald-700 font-semibold shrink-0">{c.engagement}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {activeTool.id === 'hashtag-generator' && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-zinc-950">Recommended Hashtags</span>
                          <button
                            onClick={() => copyText((activeResult.hashtags || []).join(' '))}
                            className="inline-flex items-center gap-1 text-xs text-indigo-600 font-medium"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy All</span>
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {activeResult.hashtags?.map((t, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => copyText(t)}
                              className="px-2.5 py-1 rounded-full bg-white border border-zinc-200 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {activeTool.id === 'performance-optimizer' && activeResult.optimization && (
                      <div className="space-y-2 text-xs">
                        {activeResult.optimization.optimization_opportunities?.map((o, i) => (
                          <div key={i} className="bg-white p-3 rounded-xl border border-zinc-200">
                            <p className="font-semibold text-zinc-950">{o.area}</p>
                            <p className="text-zinc-600 mt-0.5">{o.recommended}</p>
                            <p className="text-emerald-700 font-medium mt-1">{o.potential_improvement}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AITools
