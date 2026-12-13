import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Shield, MessageSquare, Hash, Users, TrendingUp, 
  BarChart3, Calculator, Zap, Target, Search,
  Play, Copy, Download, RefreshCw, CheckCircle
} from 'lucide-react'
import toast from 'react-hot-toast'

const AITools = () => {
  const [activeTool, setActiveTool] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState({})

  const tools = [
    {
      id: 'fraud-detection',
      name: 'Fraud Detection',
      description: 'Analyze influencer authenticity and detect fake followers with 95% accuracy',
      icon: Shield,
      color: 'from-red-500 to-pink-500',
      category: 'Security',
      inputs: [
        { name: 'username', label: 'Instagram Username', type: 'text', placeholder: '@username' }
      ]
    },
    {
      id: 'message-generator',
      name: 'Message Generator',
      description: 'Generate personalized outreach messages that increase response rates by 32%',
      icon: MessageSquare,
      color: 'from-blue-500 to-cyan-500',
      category: 'Communication',
      inputs: [
        { name: 'influencer_name', label: 'Influencer Name', type: 'text', placeholder: 'Emma Johnson' },
        { name: 'brand_name', label: 'Brand Name', type: 'text', placeholder: 'Your Brand' },
        { name: 'tone', label: 'Message Tone', type: 'select', options: ['professional', 'friendly', 'casual'] }
      ]
    },
    {
      id: 'content-generator',
      name: 'Content Generator',
      description: 'Create engaging social media content with AI optimization',
      icon: Hash,
      color: 'from-green-500 to-emerald-500',
      category: 'Content',
      inputs: [
        { name: 'type', label: 'Content Type', type: 'select', options: ['post', 'story', 'caption'] },
        { name: 'topic', label: 'Topic', type: 'text', placeholder: 'sustainable fashion' }
      ]
    },
    {
      id: 'hashtag-generator',
      name: 'Hashtag Generator',
      description: 'Generate trending hashtags for maximum reach and engagement',
      icon: Hash,
      color: 'from-purple-500 to-indigo-500',
      category: 'Content',
      inputs: [
        { name: 'topic', label: 'Topic', type: 'text', placeholder: 'beauty tips' },
        { name: 'niche', label: 'Niche', type: 'text', placeholder: 'skincare' }
      ]
    },
    {
      id: 'audience-analyzer',
      name: 'Audience Analyzer',
      description: 'Deep insights into audience demographics and behavior patterns',
      icon: Users,
      color: 'from-yellow-500 to-orange-500',
      category: 'Analytics',
      inputs: [
        { name: 'platform', label: 'Platform', type: 'select', options: ['instagram', 'youtube', 'tiktok'] }
      ]
    },
    {
      id: 'competitor-analyzer',
      name: 'Competitor Analyzer',
      description: 'Analyze competitors and discover market opportunities',
      icon: Target,
      color: 'from-teal-500 to-blue-500',
      category: 'Analytics',
      inputs: [
        { name: 'username', label: 'Competitor Username', type: 'text', placeholder: '@competitor' }
      ]
    },
    {
      id: 'roi-calculator',
      name: 'ROI Calculator',
      description: 'Calculate campaign ROI and optimize budget allocation',
      icon: Calculator,
      color: 'from-indigo-500 to-purple-500',
      category: 'Finance',
      inputs: [
        { name: 'budget', label: 'Campaign Budget ($)', type: 'number', placeholder: '1000' },
        { name: 'reach', label: 'Expected Reach', type: 'number', placeholder: '50000' },
        { name: 'conversion_rate', label: 'Conversion Rate (%)', type: 'number', placeholder: '2.5' },
        { name: 'avg_order_value', label: 'Average Order Value ($)', type: 'number', placeholder: '50' }
      ]
    },
    {
      id: 'trend-analyzer',
      name: 'Trend Analyzer',
      description: 'Discover trending topics and emerging opportunities',
      icon: TrendingUp,
      color: 'from-pink-500 to-rose-500',
      category: 'Research',
      inputs: [
        { name: 'industry', label: 'Industry', type: 'select', options: ['fashion', 'beauty', 'fitness', 'tech', 'lifestyle'] }
      ]
    },
    {
      id: 'performance-optimizer',
      name: 'Performance Optimizer',
      description: 'AI-powered recommendations to boost campaign performance',
      icon: Zap,
      color: 'from-cyan-500 to-blue-500',
      category: 'Optimization',
      inputs: [
        { name: 'engagement_rate', label: 'Current Engagement Rate (%)', type: 'number', placeholder: '3.2' },
        { name: 'reach', label: 'Current Reach', type: 'number', placeholder: '25000' }
      ]
    }
  ]

  const categories = [...new Set(tools.map(tool => tool.category))]

  const runTool = async (toolId, inputs) => {
    setLoading(true)
    try {
      // Map tool IDs to correct endpoint names
      const endpointMap = {
        'fraud-detection': 'fraud-detect',
        'message-generator': 'message-generator',
        'content-generator': 'content-generator',
        'hashtag-generator': 'hashtag-generator',
        'audience-analyzer': 'audience-analyzer',
        'competitor-analyzer': 'competitor-analyzer',
        'roi-calculator': 'roi-calculator',
        'trend-analyzer': 'trend-analyzer',
        'performance-optimizer': 'performance-optimizer'
      }
      
      const endpoint = endpointMap[toolId] || toolId
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'}/ai/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inputs)
      })
      
      const data = await response.json()
      
      if (data.success) {
        setResults(prev => ({ ...prev, [toolId]: data }))
        toast.success('Analysis completed!')
      } else {
        toast.error('Analysis failed. Please try again.')
      }
    } catch (error) {
      console.error('Tool execution error:', error)
      toast.error('Connection error. Please check if the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard!')
  }

  const ToolCard = ({ tool }) => (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02, y: -5 }}
      className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 hover:shadow-xl transition-all duration-300 cursor-pointer"
      onClick={() => setActiveTool(tool)}
    >
      <div className={`w-12 h-12 bg-gradient-to-r ${tool.color} rounded-xl flex items-center justify-center mb-4`}>
        <tool.icon className="w-6 h-6 text-white" />
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-2">{tool.name}</h3>
      <p className="text-slate-600 mb-4 text-sm leading-relaxed">{tool.description}</p>
      <div className="flex items-center justify-between">
        <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium">
          {tool.category}
        </span>
        <Play className="w-4 h-4 text-slate-400" />
      </div>
    </motion.div>
  )

  const ToolModal = ({ tool, onClose }) => {
    const [inputs, setInputs] = useState({})
    
    const handleSubmit = (e) => {
      e.preventDefault()
      runTool(tool.id, inputs)
    }

    const result = results[tool.id]

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${tool.color} rounded-xl flex items-center justify-center`}>
                  <tool.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">{tool.name}</h2>
                  <p className="text-slate-600">{tool.description}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-slate-600 text-2xl"
              >
                ×
              </button>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Configuration</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {tool.inputs.map((input) => (
                    <div key={input.name}>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        {input.label}
                      </label>
                      {input.type === 'select' ? (
                        <select
                          className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          value={inputs[input.name] || ''}
                          onChange={(e) => setInputs(prev => ({ ...prev, [input.name]: e.target.value }))}
                          required
                        >
                          <option value="">Select {input.label}</option>
                          {input.options.map(option => (
                            <option key={option} value={option}>{option}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={input.type}
                          placeholder={input.placeholder}
                          className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          value={inputs[input.name] || ''}
                          onChange={(e) => setInputs(prev => ({ ...prev, [input.name]: e.target.value }))}
                          required
                        />
                      )}
                    </div>
                  ))}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Analyzing...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        <span>Run Analysis</span>
                      </>
                    )}
                  </button>
                </form>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Results</h3>
                {result ? (
                  <div className="space-y-4">
                    {tool.id === 'fraud-detection' && (
                      <div className="bg-slate-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold">Fraud Analysis</h4>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            result.fraud_risk_score < 30 ? 'bg-green-100 text-green-700' :
                            result.fraud_risk_score < 60 ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {result.fraud_risk_score < 30 ? 'Low Risk' :
                             result.fraud_risk_score < 60 ? 'Medium Risk' : 'High Risk'}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div>
                            <div className="text-2xl font-bold text-slate-900">{result.fraud_risk_score}%</div>
                            <div className="text-sm text-slate-600">Fraud Risk</div>
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-slate-900">{result.authenticity_score}%</div>
                            <div className="text-sm text-slate-600">Authenticity</div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          {result.recommendations?.map((rec, i) => (
                            <div key={i} className="text-sm text-slate-700">{rec}</div>
                          ))}
                        </div>
                      </div>
                    )}

                    {tool.id === 'message-generator' && (
                      <div className="bg-slate-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold">Generated Message</h4>
                          <button
                            onClick={() => copyToClipboard(result.message)}
                            className="text-purple-600 hover:text-purple-700"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="bg-white p-4 rounded border mb-4">
                          <pre className="whitespace-pre-wrap text-sm text-slate-700">{result.message}</pre>
                        </div>
                        <div className="text-sm text-slate-600">
                          Estimated Response Rate: <span className="font-medium">{result.estimated_response_rate}</span>
                        </div>
                      </div>
                    )}

                    {tool.id === 'content-generator' && (
                      <div className="bg-slate-50 rounded-lg p-4">
                        <h4 className="font-semibold mb-4">Generated Content</h4>
                        <div className="bg-white p-4 rounded border mb-4">
                          <div className="text-slate-700 mb-3">{result.content}</div>
                          <div className="flex flex-wrap gap-2">
                            {result.hashtags?.map((tag, i) => (
                              <span key={i} className="text-blue-600 text-sm">{tag}</span>
                            ))}
                          </div>
                        </div>
                        <div className="text-sm text-slate-600">
                          Best Time to Post: <span className="font-medium">{result.best_time}</span>
                        </div>
                      </div>
                    )}

                    {tool.id === 'hashtag-generator' && (
                      <div className="bg-slate-50 rounded-lg p-4">
                        <h4 className="font-semibold mb-4">Trending Hashtags</h4>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {result.hashtags?.map((tag, i) => (
                            <span
                              key={i}
                              className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm cursor-pointer hover:bg-blue-200"
                              onClick={() => copyToClipboard(tag)}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-slate-600">Trending Score: </span>
                            <span className="font-medium">{result.trending_score}%</span>
                          </div>
                          <div>
                            <span className="text-slate-600">Reach Potential: </span>
                            <span className="font-medium">{result.reach_potential}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {tool.id === 'roi-calculator' && (
                      <div className="bg-slate-50 rounded-lg p-4">
                        <h4 className="font-semibold mb-4">ROI Analysis</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <div className="text-2xl font-bold text-slate-900">{result.calculations?.roi_percentage}%</div>
                            <div className="text-sm text-slate-600">ROI</div>
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-slate-900">${result.calculations?.expected_revenue}</div>
                            <div className="text-sm text-slate-600">Expected Revenue</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-slate-900">{result.calculations?.expected_conversions}</div>
                            <div className="text-sm text-slate-600">Expected Conversions</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-slate-900">{result.calculations?.expected_reach?.toLocaleString()}</div>
                            <div className="text-sm text-slate-600">Expected Reach</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {tool.id === 'audience-analyzer' && result.analysis && (
                      <div className="bg-slate-50 rounded-lg p-4 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-slate-900">Audience Insights ({result.analysis.platform})</h4>
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                            {result.analysis.audience_health?.authenticity_score}% Authentic
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div className="bg-white p-3 rounded-lg border">
                            <p className="text-slate-500 text-xs">Avg Engagement</p>
                            <p className="font-bold text-slate-900">{result.analysis.engagement_patterns?.avg_engagement_rate}%</p>
                          </div>
                          <div className="bg-white p-3 rounded-lg border">
                            <p className="text-slate-500 text-xs">Peak Activity</p>
                            <p className="font-bold text-slate-900">{result.analysis.engagement_patterns?.peak_activity}</p>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-600 mb-2">Top Interests</p>
                          <div className="flex flex-wrap gap-2">
                            {result.analysis.interests?.map((item, i) => (
                              <span key={i} className="px-2.5 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                                {item.category} ({item.percentage}%)
                              </span>
                            ))}
                          </div>
                        </div>
                        <ul className="space-y-1 text-sm text-slate-700">
                          {result.analysis.recommendations?.map((r, i) => (
                            <li key={i}>• {r}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {tool.id === 'competitor-analyzer' && result.analysis && (
                      <div className="bg-slate-50 rounded-lg p-4 space-y-4">
                        <h4 className="font-semibold text-slate-900">
                          Competitor: {result.analysis.competitor_profile?.username}
                        </h4>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div className="bg-white p-3 rounded-lg border">
                            <p className="text-slate-500 text-xs">Followers</p>
                            <p className="font-bold text-slate-900">
                              {result.analysis.competitor_profile?.followers?.toLocaleString()}
                            </p>
                          </div>
                          <div className="bg-white p-3 rounded-lg border">
                            <p className="text-slate-500 text-xs">Engagement Rate</p>
                            <p className="font-bold text-slate-900">
                              {result.analysis.competitor_profile?.engagement_rate}%
                            </p>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-600 mb-1.5">Top Content Formats</p>
                          <div className="flex flex-wrap gap-2">
                            {result.analysis.content_strategy?.top_content_types?.map((t, i) => (
                              <span key={i} className="px-2.5 py-1 bg-teal-100 text-teal-800 rounded-full text-xs font-medium">
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-600 mb-1.5">Growth Opportunities</p>
                          <ul className="space-y-1 text-sm text-slate-700">
                            {result.analysis.opportunities?.map((o, i) => (
                              <li key={i}>• {o}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {tool.id === 'trend-analyzer' && result.trends && (
                      <div className="bg-slate-50 rounded-lg p-4 space-y-4">
                        <h4 className="font-semibold text-slate-900">Trending Hashtags & Formats</h4>
                        <div className="space-y-2">
                          {result.trends.trending_hashtags?.map((t, i) => (
                            <div key={i} className="flex items-center justify-between bg-white p-2.5 rounded-lg border text-sm">
                              <span className="font-medium text-purple-700">{t.hashtag}</span>
                              <span className="text-green-600 font-semibold">{t.growth} ({t.posts})</span>
                            </div>
                          ))}
                        </div>
                        <div className="space-y-2">
                          {result.trends.content_trends?.map((c, i) => (
                            <div key={i} className="flex items-center justify-between bg-white p-2.5 rounded-lg border text-sm">
                              <span className="font-medium text-slate-800">{c.type}</span>
                              <span className="text-blue-600 font-semibold">{c.engagement} eng</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {tool.id === 'performance-optimizer' && result.optimization && (
                      <div className="bg-slate-50 rounded-lg p-4 space-y-4">
                        <h4 className="font-semibold text-slate-900">Optimization Plan</h4>
                        <div className="space-y-2">
                          {result.optimization.optimization_opportunities?.map((opt, i) => (
                            <div key={i} className="bg-white p-3 rounded-lg border text-sm">
                              <div className="flex justify-between font-semibold text-slate-900">
                                <span>{opt.area}</span>
                                <span className="text-emerald-600">{opt.potential_improvement}</span>
                              </div>
                              <p className="text-slate-600 text-xs mt-1">Recommended: {opt.recommended}</p>
                            </div>
                          ))}
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center">
                          {Object.entries(result.optimization.predicted_improvements || {}).map(([k, v]) => (
                            <div key={k} className="bg-purple-50 p-2 rounded-lg">
                              <p className="font-bold text-purple-700 text-sm">{v}</p>
                              <p className="text-[11px] text-slate-600 capitalize">{k.replace('_', ' ')}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Run the analysis to see results here</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="container mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-slate-900 mb-4">AI Tools Suite</h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Powerful AI-driven tools to optimize your influencer marketing campaigns
          </p>
        </motion.div>

        <div className="mb-8">
          <div className="flex flex-wrap gap-2 sm:gap-3 justify-center">
            {['All', ...categories].map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full border text-sm font-medium transition-all ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white border-transparent shadow-md'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-purple-300'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {tools
            .filter((t) => selectedCategory === 'All' || t.category === selectedCategory)
            .map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
        </motion.div>

        <AnimatePresence>
          {activeTool && (
            <ToolModal
              tool={activeTool}
              onClose={() => setActiveTool(null)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default AITools