import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Mail,
  CheckCircle,
  Instagram,
  Youtube,
  Send,
  Eye,
  Heart,
  Plus,
  X,
  Briefcase,
  Check,
  XCircle
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { apiCall } from '../utils/api'
import toast from 'react-hot-toast'

const Marketplace = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState(user?.userType === 'company' ? 'influencers' : 'brands')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [brands, setBrands] = useState([])
  const [influencers, setInfluencers] = useState([])
  const [applications, setApplications] = useState([])
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('icy-saved-creators') || '[]')
    } catch {
      return []
    }
  })
  const [loading, setLoading] = useState(true)
  const [selectedItem, setSelectedItem] = useState(null)
  const [detailBrand, setDetailBrand] = useState(null)
  const [showContactModal, setShowContactModal] = useState(false)
  const [showPostModal, setShowPostModal] = useState(false)

  const fetchMarketplaceData = async () => {
    try {
      const [brandsData, influencersData, appsData] = await Promise.all([
        apiCall('/marketplace/brands'),
        apiCall('/marketplace/influencers'),
        apiCall('/marketplace/applications').catch(() => ({ success: false, data: [] }))
      ])

      if (brandsData.success) setBrands(brandsData.data)
      if (influencersData.success) setInfluencers(influencersData.data)
      if (appsData.success) setApplications(appsData.data || [])
    } catch (error) {
      console.error('Error fetching marketplace data:', error)
      toast.error('Failed to load marketplace data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMarketplaceData()
  }, [])

  const toggleSaveCreator = (id, name) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id)
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id]
      localStorage.setItem('icy-saved-creators', JSON.stringify(next))
      toast.success(exists ? `Removed ${name} from saved` : `Saved ${name} to shortlist`)
      return next
    })
  }

  const sendEmail = async (emailData) => {
    try {
      const data = await apiCall('/messages/send-email', {
        method: 'POST',
        body: JSON.stringify(emailData)
      })
      if (data.success) {
        toast.success('Email sent and saved!')
        setShowContactModal(false)
      } else {
        toast.error('Failed to send email')
      }
    } catch (error) {
      toast.error(error.message || 'Failed to send email')
    }
  }

  const applyToBrand = async (brandId, message) => {
    try {
      const data = await apiCall('/marketplace/apply', {
        method: 'POST',
        body: JSON.stringify({
          brand_id: brandId,
          influencer_id: user?.id ? String(user.id) : null,
          message
        })
      })
      if (data.success) {
        toast.success('Application submitted and saved!')
        setShowContactModal(false)
        fetchMarketplaceData()
      }
    } catch (error) {
      toast.error(error.message || 'Failed to submit application')
    }
  }

  const handleApplicationStatus = async (appId, status) => {
    try {
      const res = await apiCall(`/marketplace/applications/${appId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      })
      if (res.success) {
        toast.success(
          status === 'accepted'
            ? 'Application accepted & collaboration created!'
            : 'Application declined'
        )
        fetchMarketplaceData()
      }
    } catch (error) {
      toast.error(error.message || 'Failed to update application')
    }
  }

  const filteredBrands = brands.filter(
    (brand) =>
      brand.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (selectedCategory === 'all' || brand.industry.toLowerCase().includes(selectedCategory))
  )

  const filteredInfluencers = influencers.filter(
    (influencer) =>
      influencer.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (selectedCategory === 'all' || influencer.niche.toLowerCase().includes(selectedCategory))
  )

  const SafeAvatar = ({ src, alt, className }) => {
    const [failed, setFailed] = useState(!src)
    if (failed || !src) {
      return (
        <div
          className={`${className} bg-zinc-900 text-white flex items-center justify-center font-bold text-sm select-none`}
          aria-label={alt}
        >
          {(alt || 'C').slice(0, 2).toUpperCase()}
        </div>
      )
    }
    return <img src={src} alt={alt} onError={() => setFailed(true)} className={className} />
  }

  const BrandCard = ({ brand }) => (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      className="bg-white rounded-2xl p-5 sm:p-6 shadow-lg border border-slate-200 hover:shadow-xl transition-all duration-300"
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center space-x-3 sm:space-x-4 min-w-0">
          <SafeAvatar
            src={brand.logo}
            alt={brand.name}
            className="w-12 h-12 rounded-xl object-cover shrink-0"
          />
          <div className="min-w-0">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 truncate">{brand.name}</h3>
            <p className="text-slate-600 text-sm truncate">{brand.industry}</p>
          </div>
        </div>
        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium shrink-0">
          {brand.status}
        </span>
      </div>

      <p className="text-slate-700 mb-4 text-sm leading-relaxed">{brand.description}</p>

      <div className="space-y-2 mb-4 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-slate-600">Budget Range:</span>
          <span className="font-semibold text-slate-900">{brand.budget_range}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-600">Campaign Type:</span>
          <span className="font-semibold text-slate-900">{brand.campaign_type}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-600">Deadline:</span>
          <span className="font-semibold text-slate-900">
            {new Date(brand.deadline).toLocaleDateString()}
          </span>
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
          className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2.5 px-4 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all flex items-center justify-center space-x-2 text-sm"
        >
          <Send className="w-4 h-4" />
          <span>Apply Now</span>
        </button>
        <button
          onClick={() => setDetailBrand(brand)}
          aria-label="View brand details"
          className="px-3.5 py-2.5 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  )

  const InfluencerCard = ({ influencer }) => {
    const isSaved = savedIds.includes(influencer.id)
    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ y: -4 }}
        className="bg-white rounded-2xl p-5 sm:p-6 shadow-lg border border-slate-200 hover:shadow-xl transition-all duration-300"
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center space-x-3 sm:space-x-4 min-w-0">
            <div className="relative shrink-0">
              <SafeAvatar
                src={influencer.avatar}
                alt={influencer.name}
                className="w-12 h-12 rounded-full object-cover"
              />
              {influencer.verified && (
                <CheckCircle className="w-4 h-4 text-blue-500 absolute -bottom-1 -right-1 bg-white rounded-full" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 truncate">{influencer.name}</h3>
              <p className="text-slate-600 text-sm flex items-center space-x-1 truncate">
                {influencer.platform === 'instagram' ? (
                  <Instagram className="w-4 h-4 text-pink-600 shrink-0" />
                ) : (
                  <Youtube className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span className="truncate">{influencer.handle}</span>
              </p>
            </div>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium shrink-0 ${
              influencer.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}
          >
            {influencer.available ? 'Available' : 'Busy'}
          </span>
        </div>

        <p className="text-slate-700 mb-4 text-sm leading-relaxed">{influencer.bio}</p>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center bg-slate-50 rounded-lg p-2.5">
            <div className="text-xl sm:text-2xl font-bold text-slate-900">
              {(influencer.followers / 1000).toFixed(0)}K
            </div>
            <div className="text-xs text-slate-600">Followers</div>
          </div>
          <div className="text-center bg-slate-50 rounded-lg p-2.5">
            <div className="text-xl sm:text-2xl font-bold text-slate-900">{influencer.engagement_rate}%</div>
            <div className="text-xs text-slate-600">Engagement</div>
          </div>
        </div>

        <div className="space-y-2 mb-4 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600">Niche:</span>
            <span className="font-semibold text-slate-900 text-right">{influencer.niche}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600">Location:</span>
            <span className="font-semibold text-slate-900 text-right">{influencer.location}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600">Rate:</span>
            <span className="font-semibold text-slate-900 text-right">{influencer.rate}</span>
          </div>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={() => {
              setSelectedItem(influencer)
              setShowContactModal(true)
            }}
            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2.5 px-4 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all flex items-center justify-center space-x-2 text-sm"
          >
            <Mail className="w-4 h-4" />
            <span>Contact</span>
          </button>
          <button
            onClick={() => toggleSaveCreator(influencer.id, influencer.name)}
            aria-label="Save creator"
            className={`px-3.5 py-2.5 border rounded-lg transition-colors ${
              isSaved
                ? 'border-pink-300 bg-pink-50 text-pink-600'
                : 'border-slate-300 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>
      </motion.div>
    )
  }

  const ContactModal = () => {
    const [subject, setSubject] = useState('')
    const [message, setMessage] = useState('')
    const [email, setEmail] = useState('')

    const handleSubmit = (e) => {
      e.preventDefault()
      if (activeTab === 'brands' && selectedItem) {
        applyToBrand(selectedItem.id, message)
      } else if (selectedItem) {
        sendEmail({
          email: email || `${selectedItem.handle.replace('@', '')}@example.com`,
          subject: subject || `Partnership Opportunity from ${user?.name}`,
          message,
          brand_name: user?.name || 'Brand',
          influencer_name: selectedItem.name,
          influencer_id: selectedItem.id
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
          className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-4">
            {activeTab === 'brands' ? `Apply to ${selectedItem?.name}` : `Contact ${selectedItem?.name}`}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            {activeTab !== 'brands' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field"
                    placeholder="influencer@example.com"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="input-field"
                    placeholder="Partnership Opportunity"
                    required
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                className="input-field"
                placeholder={
                  activeTab === 'brands'
                    ? "Tell them why you're perfect for this campaign..."
                    : 'Introduce your brand and collaboration ideas...'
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
                {activeTab === 'brands' ? 'Submit Application' : 'Send Email'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    )
  }

  const PostOpportunityModal = () => {
    const [form, setForm] = useState({
      name: user?.company || user?.name || '',
      industry: 'Beauty & Skincare',
      budget_range: '₹15,000 - ₹50,000',
      requirements: '',
      description: '',
      campaign_type: 'Sponsored Content',
      deadline: '2027-02-28'
    })
    const [submitting, setSubmitting] = useState(false)

    const handleCreate = async (e) => {
      e.preventDefault()
      setSubmitting(true)
      try {
        const res = await apiCall('/marketplace/brands', {
          method: 'POST',
          body: JSON.stringify(form)
        })
        if (res.success) {
          toast.success('Brand opportunity published!')
          setShowPostModal(false)
          setActiveTab('brands')
          fetchMarketplaceData()
        }
      } catch (err) {
        toast.error(err.message || 'Failed to publish opportunity')
      } finally {
        setSubmitting(false)
      }
    }

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={() => setShowPostModal(false)}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-slate-900">Post Brand Opportunity</h3>
            <button onClick={() => setShowPostModal(false)} className="text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Brand Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Industry</label>
                <input
                  type="text"
                  required
                  value={form.industry}
                  onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Budget Range</label>
                <input
                  type="text"
                  required
                  value={form.budget_range}
                  onChange={(e) => setForm((p) => ({ ...p, budget_range: e.target.value }))}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Requirements</label>
              <input
                type="text"
                required
                placeholder="e.g., 15K+ followers, reels creator"
                value={form.requirements}
                onChange={(e) => setForm((p) => ({ ...p, requirements: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea
                rows={3}
                required
                placeholder="Describe deliverables and campaign goals..."
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="input-field"
              />
            </div>
            <div className="flex space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                className="flex-1 px-4 py-2.5 border border-slate-300 rounded-lg text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 btn-primary py-2.5"
              >
                {submitting ? 'Publishing...' : 'Publish Brief'}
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
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
        >
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-2">Marketplace</h1>
            <p className="text-base sm:text-xl text-slate-600">
              {user?.userType === 'company'
                ? 'Discover creators, post briefs, and manage incoming applications'
                : 'Find exciting brand partnership opportunities'}
            </p>
          </div>
          {user?.userType === 'company' && (
            <button
              onClick={() => setShowPostModal(true)}
              className="btn-primary flex items-center justify-center space-x-2 w-full sm:w-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Post Brand Brief</span>
            </button>
          )}
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/4">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 lg:sticky lg:top-24">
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
                      className="input-field pl-10"
                      placeholder="Search..."
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="input-field"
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
            <div className="flex flex-wrap sm:flex-nowrap gap-1 mb-6 bg-white rounded-xl p-1 shadow-lg border border-slate-200">
              <button
                onClick={() => setActiveTab('brands')}
                className={`flex-1 py-2.5 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  activeTab === 'brands'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Brands ({brands.length})
              </button>
              <button
                onClick={() => setActiveTab('influencers')}
                className={`flex-1 py-2.5 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  activeTab === 'influencers'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Creators ({influencers.length})
              </button>
              <button
                onClick={() => setActiveTab('applications')}
                className={`flex-1 py-2.5 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  activeTab === 'applications'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Applications ({applications.length})
              </button>
            </div>

            {activeTab === 'applications' ? (
              <div className="space-y-4">
                {applications.length === 0 ? (
                  <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
                    <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-lg font-semibold text-slate-900">No applications yet</h3>
                    <p className="text-slate-500 text-sm">Applications submitted to brand briefs appear here.</p>
                  </div>
                ) : (
                  applications.map((app) => (
                    <div
                      key={app.id}
                      className="bg-white rounded-2xl p-5 shadow-md border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-bold text-slate-900">{app.brand_name}</h4>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              app.status === 'accepted'
                                ? 'bg-green-100 text-green-700'
                                : app.status === 'rejected'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {app.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mb-2">
                          Applicant: {app.influencer_name} • {new Date(app.applied_at).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-slate-700">{app.message}</p>
                      </div>
                      {user?.userType === 'company' && app.status === 'pending' && (
                        <div className="flex space-x-2 shrink-0">
                          <button
                            onClick={() => handleApplicationStatus(app.id, 'accepted')}
                            className="px-3 py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 flex items-center space-x-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Accept</span>
                          </button>
                          <button
                            onClick={() => handleApplicationStatus(app.id, 'rejected')}
                            className="px-3 py-2 bg-red-50 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 flex items-center space-x-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Decline</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            ) : (
              <>
                <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {activeTab === 'brands'
                    ? filteredBrands.map((brand) => <BrandCard key={brand.id} brand={brand} />)
                    : filteredInfluencers.map((influencer) => (
                        <InfluencerCard key={influencer.id} influencer={influencer} />
                      ))}
                </motion.div>

                {((activeTab === 'brands' && filteredBrands.length === 0) ||
                  (activeTab === 'influencers' && filteredInfluencers.length === 0)) && (
                  <div className="text-center py-12">
                    <Search className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">No results found</h3>
                    <p className="text-slate-600">Try adjusting your search or filters</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <AnimatePresence>
          {showContactModal && <ContactModal />}
          {showPostModal && <PostOpportunityModal />}
          {detailBrand && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setDetailBrand(null)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white rounded-2xl max-w-md w-full p-6"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-slate-900">{detailBrand.name}</h3>
                  <button onClick={() => setDetailBrand(null)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-sm text-purple-600 font-medium mb-2">{detailBrand.industry}</p>
                <p className="text-slate-700 text-sm mb-4">{detailBrand.description}</p>
                <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-sm mb-5">
                  <p><span className="font-semibold">Budget:</span> {detailBrand.budget_range}</p>
                  <p><span className="font-semibold">Type:</span> {detailBrand.campaign_type}</p>
                  <p><span className="font-semibold">Requirements:</span> {detailBrand.requirements}</p>
                  <p><span className="font-semibold">Deadline:</span> {detailBrand.deadline}</p>
                </div>
                <button
                  onClick={() => {
                    setSelectedItem(detailBrand)
                    setDetailBrand(null)
                    setActiveTab('brands')
                    setShowContactModal(true)
                  }}
                  className="w-full btn-primary"
                >
                  Apply for This Campaign
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default Marketplace
