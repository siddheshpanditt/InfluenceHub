import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Users, Eye, Heart, MessageCircle, ExternalLink, Star, MapPin, Calendar } from 'lucide-react'
import { Link } from 'react-router-dom'
import { apiCall } from '../utils/api'

const Portfolios = () => {
  const [portfolios, setPortfolios] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPortfolios()
  }, [])

  const fetchPortfolios = async () => {
    try {
      const data = await apiCall('/portfolios')
      if (data.success) {
        setPortfolios(data.data)
      }
    } catch (error) {
      console.error('Error fetching portfolios:', error)
    } finally {
      setLoading(false)
    }
  }

  const PortfolioCard = ({ portfolio }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300"
    >
      <div className="relative h-40 overflow-hidden bg-gradient-to-br from-zinc-900 via-zinc-800 to-indigo-950">
        {portfolio.cover_image ? (
          <img
            src={portfolio.cover_image}
            alt={`${portfolio.name} cover`}
            className="w-full h-full object-cover"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 flex items-center space-x-3">
          {portfolio.avatar ? (
            <img
              src={portfolio.avatar}
              alt={portfolio.name}
              className="w-12 h-12 rounded-full border-2 border-white object-cover bg-white"
            />
          ) : (
            <div className="w-12 h-12 rounded-full border-2 border-white bg-zinc-900 text-white font-bold flex items-center justify-center shrink-0">
              {portfolio.name?.charAt(0)}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-white font-bold text-lg truncate">{portfolio.name}</h3>
            <p className="text-white/80 text-xs truncate">{portfolio.handle}</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium truncate">
            {portfolio.niche}
          </span>
          <div className="flex items-center space-x-1 text-amber-500 shrink-0">
            <Star className="w-4 h-4 fill-current" />
            <span className="text-sm font-medium text-zinc-900">{portfolio.engagement_rate}%</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-slate-900">
              {portfolio.followers >= 1000000
                ? `${(portfolio.followers / 1000000).toFixed(1)}M`
                : `${(portfolio.followers / 1000).toFixed(0)}K`}
            </div>
            <div className="text-xs text-slate-600">Subscribers</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-slate-900">{portfolio.recent_work_count}</div>
            <div className="text-xs text-slate-600">Synced Posts</div>
          </div>
        </div>

        <div className="flex gap-2">
          <Link
            to={`/portfolio/${portfolio.id}`}
            className="flex-1 bg-zinc-950 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-zinc-800 transition-all flex items-center justify-center space-x-1.5"
          >
            <Eye className="w-4 h-4" />
            <span>Media Kit</span>
          </Link>
          {portfolio.official_url && (
            <a
              href={portfolio.official_url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2.5 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-zinc-700 flex items-center justify-center"
              title="Open Official Channel"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </motion.div>
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading portfolios...</p>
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
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Creator Portfolios</h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Discover talented creators and explore their work, collaborations, and audience insights
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {portfolios.map((portfolio) => (
            <PortfolioCard key={portfolio.id} portfolio={portfolio} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default Portfolios