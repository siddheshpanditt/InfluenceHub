import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useParams, Link } from 'react-router-dom'
import { 
  ArrowLeft, Users, Heart, MessageCircle, Eye, Star, 
  MapPin, Calendar, ExternalLink, TrendingUp, Award, Send, Sparkles 
} from 'lucide-react'
import toast from 'react-hot-toast'
import { apiCall } from '../utils/api'

const MessageSection = ({ influencer }) => {
  const [formData, setFormData] = useState({
    brand_name: '',
    product_type: '',
    tone: 'professional',
    collaboration_type: 'partnership'
  })
  const [generatedMessage, setGeneratedMessage] = useState('')
  const [email, setEmail] = useState(influencer?.contact_email || '')
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (influencer?.contact_email) {
      setEmail(influencer.contact_email)
    }
  }, [influencer?.contact_email])

  const generateMessage = async () => {
    if (!formData.brand_name) {
      toast.error('Please enter your brand name')
      return
    }
    
    setLoading(true)
    try {
      const data = await apiCall('/ai/message-generator', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          influencer_name: influencer.name
        })
      })
      if (data.success) {
        setGeneratedMessage(data.message)
        toast.success('Message generated!')
      }
    } catch (error) {
      toast.error('Failed to generate message')
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async () => {
    if (!email || !generatedMessage) {
      toast.error('Please provide email and generate a message first')
      return
    }

    setSending(true)
    try {
      const data = await apiCall('/messages/send-email', {
        method: 'POST',
        body: JSON.stringify({
          email: email,
          subject: `Partnership Opportunity from ${formData.brand_name}`,
          message: generatedMessage,
          brand_name: formData.brand_name,
          influencer_name: influencer.name,
          influencer_id: influencer.id
        })
      })
      if (data.success) {
        toast.success('Message sent successfully!')
        setEmail('')
        setGeneratedMessage('')
        setFormData({ brand_name: '', product_type: '', tone: 'professional', collaboration_type: 'partnership' })
      }
    } catch (error) {
      toast.error('Failed to send message')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">Brand Name</label>
        <input
          type="text"
          value={formData.brand_name}
          onChange={(e) => setFormData(prev => ({ ...prev, brand_name: e.target.value }))}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
          placeholder="Your brand name"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">Product Type</label>
        <input
          type="text"
          value={formData.product_type}
          onChange={(e) => setFormData(prev => ({ ...prev, product_type: e.target.value }))}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
          placeholder="e.g., skincare, tech gadgets"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Tone</label>
          <select
            value={formData.tone}
            onChange={(e) => setFormData(prev => ({ ...prev, tone: e.target.value }))}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
          >
            <option value="professional">Professional</option>
            <option value="friendly">Friendly</option>
            <option value="casual">Casual</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Type</label>
          <select
            value={formData.collaboration_type}
            onChange={(e) => setFormData(prev => ({ ...prev, collaboration_type: e.target.value }))}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
          >
            <option value="partnership">Partnership</option>
            <option value="sponsorship">Sponsorship</option>
            <option value="collaboration">Collaboration</option>
          </select>
        </div>
      </div>

      <button
        onClick={generateMessage}
        disabled={loading || !formData.brand_name}
        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 flex items-center justify-center space-x-2 text-sm"
      >
        <Sparkles className="w-4 h-4" />
        <span>{loading ? 'Generating...' : 'Generate Message'}</span>
      </button>

      {generatedMessage && (
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Generated Message</label>
          <textarea
            value={generatedMessage}
            onChange={(e) => setGeneratedMessage(e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
          />
          
          <div className="mt-3">
            <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              placeholder="creator-business@gmail.com"
            />
          </div>

          <button
            onClick={sendMessage}
            disabled={sending || !email}
            className="w-full mt-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-2 rounded-lg font-medium hover:from-green-700 hover:to-emerald-700 transition-all disabled:opacity-50 flex items-center justify-center space-x-2 text-sm"
          >
            <Send className="w-4 h-4" />
            <span>{sending ? 'Sending...' : 'Send Message'}</span>
          </button>
        </div>
      )}
    </div>
  )
}

const PortfolioDetail = () => {
  const { id } = useParams()
  const [portfolio, setPortfolio] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPortfolio()
  }, [id])

  const fetchPortfolio = async () => {
    try {
      const data = await apiCall(`/portfolio/${id}`)
      if (data.success) {
        setPortfolio(data.data)
      }
    } catch (error) {
      console.error('Error fetching portfolio:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading portfolio...</p>
        </div>
      </div>
    )
  }

  if (!portfolio) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Portfolio Not Found</h2>
          <p className="text-slate-600 mb-4">The portfolio you're looking for doesn't exist.</p>
          <Link to="/portfolios" className="text-purple-600 hover:text-purple-700">
            ← Back to Portfolios
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="relative h-72 sm:h-80 overflow-hidden bg-gradient-to-br from-zinc-900 via-zinc-800 to-indigo-950">
        {portfolio.cover_image ? (
          <img
            src={portfolio.cover_image}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
        
        <div className="absolute top-4 left-4 right-4 sm:top-6 sm:left-6 sm:right-6 flex items-center justify-between gap-3">
          <Link 
            to="/portfolios"
            className="flex items-center space-x-2 text-white hover:text-white/80 transition-colors bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-lg text-sm"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Back to Portfolios</span>
          </Link>
          {portfolio.official_url && (
            <a
              href={portfolio.official_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1.5 text-white bg-zinc-950/80 hover:bg-zinc-900 border border-white/20 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium"
            >
              <span>Official Channel</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="absolute bottom-4 left-4 right-4 sm:bottom-8 sm:left-8 sm:right-8 flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-6">
          {portfolio.avatar ? (
            <img
              src={portfolio.avatar}
              alt={portfolio.name}
              className="w-16 h-16 sm:w-24 sm:h-24 rounded-full border-4 border-white shadow-lg shrink-0 object-cover bg-white"
            />
          ) : (
            <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full border-4 border-white shadow-lg shrink-0 bg-zinc-900 text-white text-2xl font-bold flex items-center justify-center">
              {portfolio.name?.charAt(0)}
            </div>
          )}
          <div className="text-white min-w-0">
            <h1 className="text-2xl sm:text-4xl font-bold mb-1 truncate">{portfolio.name}</h1>
            <p className="text-base sm:text-xl text-white/90 mb-1">
              {portfolio.handle}
              {portfolio.channel_id ? <span className="ml-2 text-xs font-mono text-white/60">({portfolio.channel_id})</span> : null}
            </p>
            <p className="text-xs sm:text-base text-white/80 max-w-2xl line-clamp-2">{portfolio.bio}</p>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 py-8">
        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12"
        >
          <div className="bg-white rounded-2xl p-6 text-center shadow-lg">
            <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-3xl font-bold text-slate-900">{(portfolio.stats?.followers || 0).toLocaleString()}</div>
            <div className="text-slate-600">Subscribers</div>
          </div>
          <div className="bg-white rounded-2xl p-6 text-center shadow-lg">
            <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-3xl font-bold text-slate-900">{portfolio.stats?.engagement_rate || 0}%</div>
            <div className="text-slate-600">Engagement Rate</div>
          </div>
          <div className="bg-white rounded-2xl p-6 text-center shadow-lg">
            <Eye className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
            <div className="text-3xl font-bold text-slate-900">
              {(portfolio.stats?.avg_views || portfolio.stats?.avg_likes || 0).toLocaleString()}
            </div>
            <div className="text-slate-600">{portfolio.stats?.avg_views ? 'Avg Recent Views' : 'Avg Likes'}</div>
          </div>
          <div className="bg-white rounded-2xl p-6 text-center shadow-lg">
            <MessageCircle className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-3xl font-bold text-slate-900">
              {(portfolio.recent_work || []).length}
            </div>
            <div className="text-slate-600">Tracked Videos</div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Work */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl p-6 shadow-lg mb-8"
            >
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Recent Public Content</h2>
              {(portfolio.recent_work || []).length === 0 ? (
                <p className="text-sm text-slate-500 py-6">
                  Use &ldquo;Sync Live Feeds&rdquo; in AI Creator Discovery to populate the latest public uploads for this channel.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {(portfolio.recent_work || []).map((work, idx) => (
                    <a
                      key={work.id || work.video_id || idx}
                      href={work.url || portfolio.official_url || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block border border-zinc-200 rounded-xl overflow-hidden hover:border-indigo-300 transition-colors"
                    >
                      <div className="relative overflow-hidden bg-zinc-100 h-44">
                        {(work.thumbnail || work.image) && (
                          <img
                            src={work.thumbnail || work.image}
                            alt={work.title || work.topic}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        )}
                        <div className="absolute top-3 right-3 bg-black/75 text-white px-2 py-0.5 rounded text-xs capitalize">
                          {work.type || 'video'}
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-slate-900 mb-2 line-clamp-2">{work.title || work.topic}</h3>
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="flex items-center space-x-1">
                            <Eye className="w-3.5 h-3.5" />
                            <span>{(work.views || work.engagement || 0).toLocaleString()} views</span>
                          </span>
                          {(work.published_at || work.date) && (
                            <span className="flex items-center space-x-1">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{work.published_at || new Date(work.date).toLocaleDateString()}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Brand Collaborations */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl p-6 shadow-lg"
            >
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Notable Brand Partnerships</h2>
              <div className="space-y-3">
                {(portfolio.brand_collaborations || []).length === 0 ? (
                  <div className="p-5 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-center">
                    <p className="text-sm font-medium text-slate-700">No public brand partnerships indexed yet</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Verified collaborations appear here automatically as campaigns complete or public sponsorship tags are synced.
                    </p>
                  </div>
                ) : (
                  (portfolio.brand_collaborations || []).map((collab, index) => {
                    const isObj = typeof collab === 'object' && collab !== null
                    return (
                      <div key={index} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center shrink-0">
                            <Award className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-slate-900">{isObj ? collab.brand : collab}</h3>
                            <p className="text-slate-600 text-xs">{isObj ? collab.campaign : 'Publicly noted brand partnership'}</p>
                          </div>
                        </div>
                        {isObj && collab.reach && (
                          <div className="text-right">
                            <div className="font-semibold text-slate-900 text-sm">{collab.reach}</div>
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Audience Insights */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl p-6 shadow-lg"
            >
              <h3 className="text-xl font-bold text-slate-900 mb-1">Audience Profile</h3>
              <p className="text-[11px] text-slate-400 mb-4">Estimated distribution from channel category</p>

              <div className="mb-6">
                <h4 className="font-semibold text-slate-700 mb-2 text-sm">Top Regions</h4>
                <div className="space-y-1.5">
                  {(portfolio.audience_insights?.top_locations || [portfolio.country || portfolio.location || 'India / Global']).map((location, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-slate-600 text-sm">{location}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-semibold text-slate-700 mb-2 text-sm">Age Groups (Est.)</h4>
                <div className="space-y-1.5">
                  {Object.entries(
                    portfolio.audience_insights?.age_groups || { '18-24': 38, '25-34': 46, '35-44': 16 }
                  ).map(([age, percentage]) => (
                    <div key={age} className="flex items-center justify-between">
                      <span className="text-slate-600 text-sm">{age}</span>
                      <span className="font-medium text-slate-900">{percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-slate-700 mb-2 text-sm">Core Topics</h4>
                <div className="flex flex-wrap gap-2">
                  {(portfolio.audience_insights?.interests || [portfolio.niche || 'Digital Media']).map((interest, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Message Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-2xl p-6 shadow-lg"
            >
              <h3 className="text-xl font-bold text-slate-900 mb-4">Send Message</h3>
              <MessageSection influencer={portfolio} />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PortfolioDetail