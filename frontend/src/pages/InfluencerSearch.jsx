import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, Filter, Star, MapPin, Users, TrendingUp, 
  Instagram, Youtube, Twitter, Mail, Eye, Heart,
  CheckCircle, BarChart3, MessageSquare, Send
} from 'lucide-react'
import toast from 'react-hot-toast'
import { API_BASE_URL, authHeaders } from '../utils/api'

const InfluencerSearch = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    platform: 'all',
    niche: 'all',
    minFollowers: '',
    maxFollowers: '',
    minEngagement: '',
    location: 'all'
  })
  const [influencers, setInfluencers] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedInfluencer, setSelectedInfluencer] = useState(null)
  const [showContactModal, setShowContactModal] = useState(false)
  const [sortBy, setSortBy] = useState('brand_fit_score')

  useEffect(() => {
    searchInfluencers()
  }, [filters, sortBy])

  const searchInfluencers = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.platform !== 'all') params.append('platform', filters.platform)
      if (filters.niche !== 'all') params.append('niche', filters.niche)
      if (filters.minFollowers) params.append('min_followers', filters.minFollowers)
      if (filters.maxFollowers) params.append('max_followers', filters.maxFollowers)
      if (filters.minEngagement) params.append('min_engagement', filters.minEngagement)

      const response = await fetch(`${API_BASE_URL}/influencers?${params}`, {
        headers: authHeaders()
      })
      const data = await response.json()
      
      if (data.success) {
        let sortedInfluencers = [...data.data]
        
        // Sort influencers
        sortedInfluencers.sort((a, b) => {
          switch (sortBy) {
            case 'followers':
              return b.followers - a.followers
            case 'engagement_rate':
              return b.engagement_rate - a.engagement_rate
            case 'brand_fit_score':
              return b.brand_fit_score - a.brand_fit_score
            default:
              return 0
          }
        })
        
        setInfluencers(sortedInfluencers)
      }
    } catch (error) {
      console.error('Search error:', error)
      toast.error('Failed to search influencers')
    } finally {
      setLoading(false)
    }
  }

  const sendEmail = async (emailData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/messages/send-email`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(emailData)
      })
      
      const data = await response.json()
      if (data.success) {
        toast.success('Email sent successfully!')
        setShowContactModal(false)
      } else {
        toast.error('Failed to send email')
      }
    } catch (error) {
      console.error('Email error:', error)
      toast.error('Failed to send email')
    }
  }

  const filteredInfluencers = influencers.filter(influencer =>
    influencer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    influencer.handle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    influencer.niche.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const InfluencerCard = ({ influencer }) => (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02, y: -5 }}
      className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 hover:shadow-xl transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
              {influencer.name.charAt(0)}
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center">
              {influencer.platform === 'instagram' && <Instagram className="w-4 h-4 text-pink-600" />}
              {influencer.platform === 'youtube' && <Youtube className="w-4 h-4 text-red-600" />}
              {influencer.platform === 'twitter' && <Twitter className="w-4 h-4 text-blue-600" />}
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">{influencer.name}</h3>
            <p className="text-slate-600">{influencer.handle}</p>
            <div className="flex items-center space-x-2 mt-1">
              <MapPin className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-600">{influencer.location}</span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center space-x-1 mb-1">
            <Star className="w-4 h-4 text-yellow-500 fill-current" />
            <span className="text-sm font-semibold text-slate-900">
              {influencer.brand_fit_score}%
            </span>
          </div>
          <span className="text-xs text-slate-600">Brand Fit</span>
        </div>
      </div>

      <div className="bg-slate-50 rounded-lg p-4 mb-4">
        <p className="text-sm text-slate-700 font-medium mb-2">Niche: {influencer.niche}</p>
        <div className="flex flex-wrap gap-2">
          {influencer.content_style?.map((style, index) => (
            <span key={index} className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs">
              {style}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <div className="text-lg font-bold text-slate-900">
            {influencer.followers >= 1000000 ? 
              `${(influencer.followers / 1000000).toFixed(1)}M` :
              `${(influencer.followers / 1000).toFixed(0)}K`
            }
          </div>
          <div className="text-xs text-slate-600">Followers</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-slate-900">{influencer.engagement_rate}%</div>
          <div className="text-xs text-slate-600">Engagement</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-slate-900">
            {Math.round(influencer.authenticity_score * 100)}%
          </div>
          <div className="text-xs text-slate-600">Authentic</div>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-slate-600">Audience Demographics:</span>
        </div>
        <div className="flex space-x-4 text-xs">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
            <span>Female {influencer.audience_demographics?.gender?.female || 0}%</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <span>Male {influencer.audience_demographics?.gender?.male || 0}%</span>
          </div>
        </div>
      </div>

      <div className="flex space-x-3">
        <button
          onClick={() => {
            setSelectedInfluencer(influencer)
            setShowContactModal(true)
          }}
          className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 px-4 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all flex items-center justify-center space-x-2"
        >
          <Mail className="w-4 h-4" />
          <span>Contact</span>
        </button>
        <button className="px-4 py-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
          <Eye className="w-4 h-4" />
        </button>
        <button className="px-4 py-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
          <Heart className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  )

  const ContactModal = () => {
    const [subject, setSubject] = useState('')
    const [message, setMessage] = useState('')
    const [email, setEmail] = useState('')

    const handleSubmit = (e) => {
      e.preventDefault()
      
      sendEmail({
        email: email || `${selectedInfluencer.handle.replace('@', '')}@example.com`,
        subject: subject || `Partnership Opportunity`,
        message: message,
        brand_name: 'Your Brand'
      })
    }

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={() => setShowContactModal(false)}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-2xl max-w-md w-full p-6"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
              {selectedInfluencer?.name.charAt(0)}
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Contact {selectedInfluencer?.name}</h3>
              <p className="text-slate-600">{selectedInfluencer?.handle}</p>
            </div>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={`${selectedInfluencer?.handle.replace('@', '')}@example.com`}
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Partnership Opportunity"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={6}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Hi! I'd love to discuss a potential collaboration..."
                required
              />
            </div>
            
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={() => setShowContactModal(false)}
                className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all flex items-center justify-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>Send Email</span>
              </button>
            </div>
          </form>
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
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Find Influencers</h1>
          <p className="text-xl text-slate-600">
            Discover authentic creators perfect for your brand
          </p>
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/4">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 sticky top-8">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Search & Filters</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Search</label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Search influencers..."
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Platform</label>
                  <select
                    value={filters.platform}
                    onChange={(e) => setFilters(prev => ({ ...prev, platform: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="all">All Platforms</option>
                    <option value="instagram">Instagram</option>
                    <option value="youtube">YouTube</option>
                    <option value="tiktok">TikTok</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Niche</label>
                  <select
                    value={filters.niche}
                    onChange={(e) => setFilters(prev => ({ ...prev, niche: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="all">All Niches</option>
                    <option value="beauty">Beauty</option>
                    <option value="fashion">Fashion</option>
                    <option value="fitness">Fitness</option>
                    <option value="tech">Technology</option>
                    <option value="lifestyle">Lifestyle</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Min Followers</label>
                    <input
                      type="number"
                      value={filters.minFollowers}
                      onChange={(e) => setFilters(prev => ({ ...prev, minFollowers: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="1000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Max Followers</label>
                    <input
                      type="number"
                      value={filters.maxFollowers}
                      onChange={(e) => setFilters(prev => ({ ...prev, maxFollowers: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="100000"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Min Engagement Rate</label>
                  <input
                    type="number"
                    step="0.1"
                    value={filters.minEngagement}
                    onChange={(e) => setFilters(prev => ({ ...prev, minEngagement: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="2.0"
                  />
                </div>
                
                <button
                  onClick={searchInfluencers}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 px-4 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all"
                >
                  Search Influencers
                </button>
              </div>
            </div>
          </div>

          <div className="lg:w-3/4">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <span className="text-slate-600">
                  {filteredInfluencers.length} influencers found
                </span>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className="text-sm text-slate-600">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="brand_fit_score">Brand Fit Score</option>
                  <option value="followers">Followers</option>
                  <option value="engagement_rate">Engagement Rate</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse bg-slate-200 h-64 rounded-2xl"></div>
                ))}
              </div>
            ) : (
              <motion.div
                layout
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {filteredInfluencers.map((influencer) => (
                  <InfluencerCard key={influencer.id} influencer={influencer} />
                ))}
              </motion.div>
            )}

            {!loading && filteredInfluencers.length === 0 && (
              <div className="text-center py-12">
                <Search className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No influencers found</h3>
                <p className="text-slate-600">Try adjusting your search criteria</p>
              </div>
            )}
          </div>
        </div>

        <AnimatePresence>
          {showContactModal && <ContactModal />}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default InfluencerSearch