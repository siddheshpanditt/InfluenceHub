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
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)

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
              placeholder="influencer@example.com"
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
      <div className="relative h-72 sm:h-80 overflow-hidden">
        <img 
          src={portfolio.cover_image} 
          alt="Cover"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
        
        <div className="absolute top-4 left-4 sm:top-6 sm:left-6">
          <Link 
            to="/portfolios"
            className="flex items-center space-x-2 text-white hover:text-white/80 transition-colors bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-lg text-sm"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Back to Portfolios</span>
          </Link>
        </div>

        <div className="absolute bottom-4 left-4 right-4 sm:bottom-8 sm:left-8 sm:right-8 flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-6">
          <img 
            src={portfolio.avatar} 
            alt={portfolio.name}
            className="w-16 h-16 sm:w-24 sm:h-24 rounded-full border-4 border-white shadow-lg shrink-0 object-cover"
          />
          <div className="text-white min-w-0">
            <h1 className="text-2xl sm:text-4xl font-bold mb-1 truncate">{portfolio.name}</h1>
            <p className="text-base sm:text-xl text-white/90 mb-1">{portfolio.handle}</p>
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
            <div className="text-3xl font-bold text-slate-900">{portfolio.stats.followers.toLocaleString()}</div>
            <div className="text-slate-600">Followers</div>
          </div>
          <div className="bg-white rounded-2xl p-6 text-center shadow-lg">
            <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-3xl font-bold text-slate-900">{portfolio.stats.engagement_rate}%</div>
            <div className="text-slate-600">Engagement</div>
          </div>
          <div className="bg-white rounded-2xl p-6 text-center shadow-lg">
            <Heart className="w-8 h-8 text-red-600 mx-auto mb-2" />
            <div className="text-3xl font-bold text-slate-900">{portfolio.stats.avg_likes.toLocaleString()}</div>
            <div className="text-slate-600">Avg Likes</div>
          </div>
          <div className="bg-white rounded-2xl p-6 text-center shadow-lg">
            <MessageCircle className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-3xl font-bold text-slate-900">{portfolio.stats.avg_comments}</div>
            <div className="text-slate-600">Avg Comments</div>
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
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Recent Work</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {portfolio.recent_work.map((work) => (
                  <div key={work.id} className="group cursor-pointer">
                    <div className="relative overflow-hidden rounded-xl mb-4">
                      <img 
                        src={work.image} 
                        alt={work.title}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 right-3 bg-black/70 text-white px-2 py-1 rounded text-sm">
                        {work.type}
                      </div>
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-2">{work.title}</h3>
                    <p className="text-slate-600 text-sm mb-3">{work.description}</p>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-4 text-slate-500">
                        <span className="flex items-center space-x-1">
                          <Heart className="w-4 h-4" />
                          <span>{work.engagement.toLocaleString()}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(work.date).toLocaleDateString()}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Brand Collaborations */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl p-6 shadow-lg"
            >
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Brand Collaborations</h2>
              <div className="space-y-4">
                {portfolio.brand_collaborations.map((collab, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                        <Award className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{collab.brand}</h3>
                        <p className="text-slate-600 text-sm">{collab.campaign}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-slate-900">{collab.reach}</div>
                      <div className="text-slate-600 text-sm">Reach</div>
                    </div>
                  </div>
                ))}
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
              <h3 className="text-xl font-bold text-slate-900 mb-4">Audience Insights</h3>
              
              <div className="mb-6">
                <h4 className="font-semibold text-slate-700 mb-3">Top Locations</h4>
                <div className="space-y-2">
                  {portfolio.audience_insights.top_locations.map((location, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-slate-600 text-sm">{location}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-semibold text-slate-700 mb-3">Age Groups</h4>
                <div className="space-y-2">
                  {Object.entries(portfolio.audience_insights.age_groups).map(([age, percentage]) => (
                    <div key={age} className="flex items-center justify-between">
                      <span className="text-slate-600 text-sm">{age}</span>
                      <span className="font-medium text-slate-900">{percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-slate-700 mb-3">Top Interests</h4>
                <div className="flex flex-wrap gap-2">
                  {portfolio.audience_insights.interests.map((interest, index) => (
                    <span 
                      key={index}
                      className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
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