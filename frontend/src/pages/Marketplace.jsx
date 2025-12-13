import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, Filter, Star, MapPin, Users, TrendingUp, 
  Mail, Calendar, DollarSign, CheckCircle, Clock,
  Instagram, Youtube, Send, Eye, Heart
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

const Marketplace = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState(user?.userType === 'company' ? 'influencers' : 'brands')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [brands, setBrands] = useState([])
  const [influencers, setInfluencers] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedItem, setSelectedItem] = useState(null)
  const [showContactModal, setShowContactModal] = useState(false)

  useEffect(() => {
    fetchMarketplaceData()
  }, [])

  const fetchMarketplaceData = async () => {
    try {
      const [brandsRes, influencersRes] = await Promise.all([
        fetch('http://localhost:8000/api/marketplace/brands'),
        fetch('http://localhost:8000/api/marketplace/influencers')
      ])
      
      const brandsData = await brandsRes.json()
      const influencersData = await influencersRes.json()
      
      if (brandsData.success) setBrands(brandsData.data)
      if (influencersData.success) setInfluencers(influencersData.data)
    } catch (error) {
      console.error('Error fetching marketplace data:', error)
      toast.error('Failed to load marketplace data')
    } finally {
      setLoading(false)
    }
  }

  const sendEmail = async (emailData) => {
    try {
      const response = await fetch('http://localhost:8000/api/messages/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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

  const applyToBrand = async (brandId, message) => {
    try {
      const response = await fetch('http://localhost:8000/api/marketplace/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand_id: brandId,
          influencer_id: user?.id,
          message: message
        })
      })
      
      const data = await response.json()
      if (data.success) {
        toast.success('Application submitted successfully!')
        setShowContactModal(false)
      }
    } catch (error) {
      console.error('Application error:', error)
      toast.error('Failed to submit application')
    }
  }

  const filteredBrands = brands.filter(brand => 
    brand.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (selectedCategory === 'all' || brand.industry.toLowerCase().includes(selectedCategory))
  )

  const filteredInfluencers = influencers.filter(influencer => 
    influencer.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (selectedCategory === 'all' || influencer.niche.toLowerCase().includes(selectedCategory))
  )

  const BrandCard = ({ brand }) => (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02, y: -5 }}
      className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 hover:shadow-xl transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-4">
          <img 
            src={brand.logo} 
            alt={brand.name}
            className="w-12 h-12 rounded-xl object-cover"
          />
          <div>
            <h3 className="text-xl font-bold text-slate-900">{brand.name}</h3>
            <p className="text-slate-600 text-sm">{brand.industry}</p>
          </div>
        </div>
        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
          {brand.status}
        </span>
      </div>
      
      <p className="text-slate-700 mb-4 text-sm leading-relaxed">{brand.description}</p>
      
      <div className="space-y-3 mb-6">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">Budget Range:</span>
          <span className="font-semibold text-slate-900">{brand.budget_range}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">Campaign Type:</span>
          <span className="font-semibold text-slate-900">{brand.campaign_type}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">Deadline:</span>
          <span className="font-semibold text-slate-900">{new Date(brand.deadline).toLocaleDateString()}</span>
        </div>
      </div>
      
      <div className="bg-slate-50 rounded-lg p-3 mb-4">
        <p className="text-xs text-slate-600 mb-1">Requirements:</p>
        <p className="text-sm text-slate-800">{brand.requirements}</p>
      </div>
      
      <div className="flex space-x-3">
        <button
          onClick={() => {
            setSelectedItem(brand)
            setShowContactModal(true)
          }}
          className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 px-4 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all flex items-center justify-center space-x-2"
        >
          <Send className="w-4 h-4" />
          <span>Apply Now</span>
        </button>
        <button className="px-4 py-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
          <Eye className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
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
            <img 
              src={influencer.avatar} 
              alt={influencer.name}
              className="w-12 h-12 rounded-full object-cover"
            />
            {influencer.verified && (
              <CheckCircle className="w-4 h-4 text-blue-500 absolute -bottom-1 -right-1 bg-white rounded-full" />
            )}
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">{influencer.name}</h3>
            <p className="text-slate-600 text-sm flex items-center space-x-1">
              {influencer.platform === 'instagram' ? 
                <Instagram className="w-4 h-4 text-pink-600" /> : 
                <Youtube className="w-4 h-4 text-red-600" />
              }
              <span>{influencer.handle}</span>
            </p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
          influencer.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {influencer.available ? 'Available' : 'Busy'}
        </span>
      </div>
      
      <p className="text-slate-700 mb-4 text-sm leading-relaxed">{influencer.bio}</p>
      
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-slate-900">{(influencer.followers / 1000).toFixed(0)}K</div>
          <div className="text-xs text-slate-600">Followers</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-slate-900">{influencer.engagement_rate}%</div>
          <div className="text-xs text-slate-600">Engagement</div>
        </div>
      </div>
      
      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">Niche:</span>
          <span className="font-semibold text-slate-900">{influencer.niche}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">Location:</span>
          <span className="font-semibold text-slate-900">{influencer.location}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">Rate:</span>
          <span className="font-semibold text-slate-900">{influencer.rate}</span>
        </div>
      </div>
      
      <div className="flex space-x-3">
        <button
          onClick={() => {
            setSelectedItem(influencer)
            setShowContactModal(true)
          }}
          className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 px-4 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all flex items-center justify-center space-x-2"
        >
          <Mail className="w-4 h-4" />
          <span>Contact</span>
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
      
      if (activeTab === 'brands' && selectedItem) {
        applyToBrand(selectedItem.id, message)
      } else if (activeTab === 'influencers' && selectedItem) {
        sendEmail({
          email: email || `${selectedItem.handle.replace('@', '')}@example.com`,
          subject: subject || `Partnership Opportunity from ${user?.name}`,
          message: message,
          brand_name: user?.name || 'Brand'
        })
      }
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
          <h3 className="text-2xl font-bold text-slate-900 mb-4">
            {activeTab === 'brands' ? 'Apply to Brand' : 'Contact Influencer'}
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {activeTab === 'influencers' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="influencer@example.com"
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
              </>
            )}
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={6}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={activeTab === 'brands' ? 
                  "Tell them why you're perfect for this campaign..." : 
                  "Introduce your brand and collaboration ideas..."
                }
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
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all"
              >
                {activeTab === 'brands' ? 'Apply' : 'Send Email'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-slate-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 bg-slate-200 rounded-2xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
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
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Marketplace</h1>
          <p className="text-xl text-slate-600">
            {user?.userType === 'company' ? 
              'Discover and connect with authentic influencers' : 
              'Find exciting brand partnership opportunities'
            }
          </p>
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/4">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 sticky top-8">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Filters</h3>
              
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
                      placeholder="Search..."
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="all">All Categories</option>
                    <option value="beauty">Beauty</option>
                    <option value="tech">Technology</option>
                    <option value="fitness">Fitness</option>
                    <option value="lifestyle">Lifestyle</option>
                    <option value="fashion">Fashion</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:w-3/4">
            <div className="flex space-x-1 mb-6 bg-white rounded-xl p-1 shadow-lg border border-slate-200">
              <button
                onClick={() => setActiveTab('brands')}
                className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
                  activeTab === 'brands'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Brand Opportunities ({brands.length})
              </button>
              <button
                onClick={() => setActiveTab('influencers')}
                className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
                  activeTab === 'influencers'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Available Influencers ({influencers.length})
              </button>
            </div>

            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {activeTab === 'brands' ? 
                filteredBrands.map((brand) => (
                  <BrandCard key={brand.id} brand={brand} />
                )) :
                filteredInfluencers.map((influencer) => (
                  <InfluencerCard key={influencer.id} influencer={influencer} />
                ))
              }
            </motion.div>

            {((activeTab === 'brands' && filteredBrands.length === 0) || 
              (activeTab === 'influencers' && filteredInfluencers.length === 0)) && (
              <div className="text-center py-12">
                <Search className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No results found</h3>
                <p className="text-slate-600">Try adjusting your search or filters</p>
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

export default Marketplace