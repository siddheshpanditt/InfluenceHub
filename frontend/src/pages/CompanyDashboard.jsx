import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { TrendingUp, Users, Target, Eye, Plus, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { apiCall } from '../utils/api'

const CompanyDashboard = () => {
  const [activeCampaigns, setActiveCampaigns] = useState([])
  const [stats, setStats] = useState({
    active_campaigns: 0,
    total_reach: 0,
    total_collaborations: 0,
    avg_roi: 0
  })
  const [selectedCampaigns, setSelectedCampaigns] = useState([])
  const [loading, setLoading] = useState(true)

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      const [statsData, campaignsData] = await Promise.all([
        apiCall('/dashboard/company/stats'),
        apiCall('/dashboard/company/campaigns')
      ])
      if (statsData) setStats(statsData)
      if (Array.isArray(campaignsData)) {
        setActiveCampaigns(campaignsData)
        if (campaignsData.length > 0 && selectedCampaigns.length === 0) {
          setSelectedCampaigns([campaignsData[0].id])
        }
      }
    } catch (error) {
      console.error('Failed to load company dashboard:', error)
      toast.error(error.message || 'Could not load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboardData()
  }, [])

  const toggleCampaignStatus = async (e, campaign) => {
    e.stopPropagation()
    const nextStatus = campaign.status === 'active' ? 'paused' : 'active'
    try {
      await apiCall(`/campaigns/${campaign.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus })
      })
      toast.success(`Campaign ${nextStatus}`)
      loadDashboardData()
    } catch (error) {
      toast.error(error.message || 'Failed to update campaign status')
    }
  }

  const handleCampaignSelect = (campaignId) => {
    setSelectedCampaigns((prev) =>
      prev.includes(campaignId)
        ? prev.filter((id) => id !== campaignId)
        : [...prev, campaignId].slice(0, 2)
    )
  }

  const getComparisonData = () => {
    if (selectedCampaigns.length === 0) return []
    return selectedCampaigns
      .map((id) => activeCampaigns.find((c) => c.id === id))
      .filter(Boolean)
      .map((campaign) => ({
        name: campaign.name,
        reach: campaign.reach,
        engagement: campaign.engagement,
        roi: campaign.roi,
        responses: campaign.responses,
        budget: campaign.budget || 10000,
        spent: campaign.spent || 0
      }))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Company Dashboard</h1>
            <p className="text-slate-600">Manage and analyze your live MongoDB-backed campaigns</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={loadDashboardData}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-medium text-sm"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh</span>
            </button>
            <Link
              to="/setup"
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium text-sm shadow-md hover:shadow-lg"
            >
              <Plus className="w-4 h-4" />
              <span>New Campaign</span>
            </Link>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Active Campaigns</p>
                <p className="text-2xl font-bold text-slate-900">{stats.active_campaigns}</p>
              </div>
              <Target className="w-8 h-8 text-purple-600" />
            </div>
          </motion.div>

          <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Total Reach</p>
                <p className="text-2xl font-bold text-slate-900">
                  {stats.total_reach >= 1000000
                    ? `${(stats.total_reach / 1000000).toFixed(1)}M`
                    : `${(stats.total_reach / 1000).toFixed(0)}K`}
                </p>
              </div>
              <Eye className="w-8 h-8 text-blue-600" />
            </div>
          </motion.div>

          <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Collaborations</p>
                <p className="text-2xl font-bold text-slate-900">{stats.total_collaborations}</p>
              </div>
              <Users className="w-8 h-8 text-green-600" />
            </div>
          </motion.div>

          <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Avg ROI</p>
                <p className="text-2xl font-bold text-slate-900">{stats.avg_roi}x</p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-600" />
            </div>
          </motion.div>
        </div>

        {/* Active Campaigns & Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="modern-card p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Your Campaigns ({activeCampaigns.length})</h2>
            {activeCampaigns.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-600 mb-4">No campaigns yet. Launch your first campaign!</p>
                <Link
                  to="/setup"
                  className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-purple-600 text-white text-sm font-medium"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Campaign</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {activeCampaigns.map((campaign) => (
                  <motion.div
                    key={campaign.id}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedCampaigns.includes(campaign.id)
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                    onClick={() => handleCampaignSelect(campaign.id)}
                    whileHover={{ scale: 1.01 }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-slate-900">{campaign.name}</h3>
                      <button
                        type="button"
                        onClick={(e) => toggleCampaignStatus(e, campaign)}
                        title="Click to toggle active/paused"
                        className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                          campaign.status === 'active'
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                        }`}
                      >
                        {campaign.status}
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-slate-600">Reach</p>
                        <p className="font-medium">{(campaign.reach / 1000).toFixed(0)}K</p>
                      </div>
                      <div>
                        <p className="text-slate-600">ROI</p>
                        <p className="font-medium">{campaign.roi}x</p>
                      </div>
                      <div>
                        <p className="text-slate-600">Budget</p>
                        <p className="font-medium">${((campaign.budget || 0) / 1000).toFixed(0)}K</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <div className="modern-card p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              Campaign Comparison {selectedCampaigns.length > 0 && `(${selectedCampaigns.length})`}
            </h2>

            {selectedCampaigns.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-600">Select up to 2 campaigns to compare performance</p>
              </div>
            ) : (
              <div className="space-y-6">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={getComparisonData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="reach" fill="#8b5cf6" />
                  </BarChart>
                </ResponsiveContainer>

                <div className="grid grid-cols-2 gap-4">
                  {getComparisonData().map((campaign, index) => (
                    <div key={index} className="bg-slate-50 p-4 rounded-lg">
                      <h4 className="font-medium text-slate-900 mb-2">{campaign.name}</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>ROI:</span>
                          <span className="font-medium">{campaign.roi}x</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Responses:</span>
                          <span className="font-medium">{campaign.responses}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Budget Used:</span>
                          <span className="font-medium">
                            {campaign.budget > 0 ? ((campaign.spent / campaign.budget) * 100).toFixed(0) : 0}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Performance Chart */}
        {selectedCampaigns.length > 0 && (
          <div className="modern-card p-6 mt-8">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Performance Trends</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={activeCampaigns.find((c) => c.id === selectedCampaigns[0])?.performance || []}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="reach" stroke="#8b5cf6" strokeWidth={2} />
                <Line type="monotone" dataKey="engagement" stroke="#06b6d4" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}

export default CompanyDashboard
