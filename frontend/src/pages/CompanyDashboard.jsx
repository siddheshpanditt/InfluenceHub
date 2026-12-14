import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { TrendingUp, Users, Target, Eye, Plus, RefreshCw, FileCheck, Columns, List } from 'lucide-react'
import toast from 'react-hot-toast'
import { apiCall } from '../utils/api'
import { useAuth } from '../contexts/AuthContext'

const CAMPAIGN_STAGES = [
  'draft',
  'published',
  'applications',
  'shortlisted',
  'negotiation',
  'contract',
  'content_creation',
  'approval',
  'publishing',
  'tracking',
  'completed'
]

const CompanyDashboard = () => {
  const { user } = useAuth()
  const [viewMode, setViewMode] = useState('list')
  const [activeCampaigns, setActiveCampaigns] = useState([])
  const [fullCampaigns, setFullCampaigns] = useState([])
  const [submissions, setSubmissions] = useState([])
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
      const [statsData, summaryData, rawCampaigns] = await Promise.all([
        apiCall('/dashboard/company/stats'),
        apiCall('/dashboard/company/campaigns'),
        apiCall('/campaigns')
      ])
      if (statsData) setStats(statsData)
      if (Array.isArray(summaryData)) {
        setActiveCampaigns(summaryData)
        if (summaryData.length > 0 && selectedCampaigns.length === 0) {
          setSelectedCampaigns([summaryData[0].id])
        }
      }
      if (Array.isArray(rawCampaigns)) {
        setFullCampaigns(rawCampaigns)
        if (rawCampaigns[0]?.id) {
          const subRes = await apiCall(`/campaigns/${rawCampaigns[0].id}/submissions`).catch(() => ({ data: [] }))
          setSubmissions(subRes.data || [])
        }
      }
    } catch (error) {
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

  const handleStageChange = async (e, campaignId, stage) => {
    e.stopPropagation()
    try {
      await apiCall(`/campaigns/${campaignId}`, {
        method: 'PATCH',
        body: JSON.stringify({ stage })
      })
      toast.success(`Stage moved to ${stage.replace('_', ' ')}`)
      loadDashboardData()
    } catch (err) {
      toast.error(err.message || 'Failed to update stage')
    }
  }

  const handleCampaignSelect = async (campaignId) => {
    setSelectedCampaigns((prev) =>
      prev.includes(campaignId)
        ? prev.filter((id) => id !== campaignId)
        : [...prev, campaignId].slice(0, 2)
    )
    const subRes = await apiCall(`/campaigns/${campaignId}/submissions`).catch(() => ({ data: [] }))
    setSubmissions(subRes.data || [])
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
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-indigo-600 mb-1">Welcome back, {user?.name || 'Team'}</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-1">Brand Campaign Studio</h1>
            <p className="text-slate-600 text-sm sm:text-base">Manage 11-stage creator pipelines, ROI, and deliverables</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex bg-zinc-200/70 p-0.5 rounded-xl">
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1 ${
                  viewMode === 'list' ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-600'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List</span>
              </button>
              <button
                onClick={() => setViewMode('kanban')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1 ${
                  viewMode === 'kanban' ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-600'
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
                <span>Kanban</span>
              </button>
            </div>
            <button
              onClick={loadDashboardData}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-medium text-sm"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh</span>
            </button>
            <Link
              to="/setup"
              className="btn-primary gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>New Campaign</span>
            </Link>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          <motion.div className="modern-card p-5 sm:p-6" whileHover={{ scale: 1.02 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-xs sm:text-sm">Active Campaigns</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900">{stats.active_campaigns}</p>
              </div>
              <Target className="w-7 h-7 sm:w-8 sm:h-8 text-purple-600" />
            </div>
          </motion.div>

          <motion.div className="modern-card p-5 sm:p-6" whileHover={{ scale: 1.02 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-xs sm:text-sm">Total Reach</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900">
                  {stats.total_reach >= 1000000
                    ? `${(stats.total_reach / 1000000).toFixed(1)}M`
                    : `${(stats.total_reach / 1000).toFixed(0)}K`}
                </p>
              </div>
              <Eye className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600" />
            </div>
          </motion.div>

          <motion.div className="modern-card p-5 sm:p-6" whileHover={{ scale: 1.02 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-xs sm:text-sm">Collaborations</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900">{stats.total_collaborations}</p>
              </div>
              <Users className="w-7 h-7 sm:w-8 sm:h-8 text-green-600" />
            </div>
          </motion.div>

          <motion.div className="modern-card p-5 sm:p-6" whileHover={{ scale: 1.02 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-xs sm:text-sm">Avg ROI</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900">{stats.avg_roi}x</p>
              </div>
              <TrendingUp className="w-7 h-7 sm:w-8 sm:h-8 text-orange-600" />
            </div>
          </motion.div>
        </div>

        {/* Campaigns & Comparison or Kanban */}
        {viewMode === 'kanban' ? (
          <div className="overflow-x-auto pb-4 mb-8">
            <div className="inline-flex gap-4 min-w-full">
              {['draft', 'published', 'shortlisted', 'contract', 'content_creation', 'approval', 'tracking', 'completed'].map((colStage) => {
                const colCards = activeCampaigns.filter((c) => {
                  const full = fullCampaigns.find((fc) => fc.id === c.id)
                  const st = full?.stage || 'tracking'
                  return st === colStage
                })
                return (
                  <div key={colStage} className="w-64 shrink-0 bg-zinc-100/80 border border-zinc-200 rounded-2xl p-3">
                    <div className="flex items-center justify-between mb-3 px-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
                        {colStage.replace('_', ' ')}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-zinc-200 text-zinc-600 font-medium">
                        {colCards.length}
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {colCards.map((c) => (
                        <div key={c.id} className="bg-white rounded-xl border border-zinc-200 p-3 shadow-xs space-y-2">
                          <p className="font-semibold text-sm text-zinc-950 truncate">{c.name}</p>
                          <p className="text-xs text-zinc-500">Reach: {(c.reach / 1000).toFixed(0)}K • ROI: {c.roi}x</p>
                          <select
                            value={colStage}
                            onChange={(e) => handleStageChange(e, c.id, e.target.value)}
                            className="w-full text-xs px-2 py-1 rounded border border-zinc-300 bg-zinc-50 capitalize"
                          >
                            {CAMPAIGN_STAGES.map((st) => (
                              <option key={st} value={st}>{st.replace('_', ' ')}</option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="modern-card p-5 sm:p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Your Campaigns ({activeCampaigns.length})</h2>
            {activeCampaigns.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-slate-200 rounded-xl bg-slate-50/70">
                <p className="text-sm font-medium text-slate-700 mb-2">No campaigns launched yet</p>
                <p className="text-xs text-slate-500 mb-4">Launch your first creator campaign or discover live YouTube creators.</p>
                <Link to="/setup" className="btn-primary text-xs px-4 py-2">
                  Create First Campaign
                </Link>
              </div>
            ) : (
            <div className="space-y-4">
              {activeCampaigns.map((campaign) => {
                const full = fullCampaigns.find((fc) => fc.id === campaign.id)
                const stage = full?.stage || 'tracking'
                return (
                  <motion.div
                    key={campaign.id}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedCampaigns.includes(campaign.id)
                        ? 'border-purple-500 bg-purple-50/60'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                    onClick={() => handleCampaignSelect(campaign.id)}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h3 className="font-semibold text-slate-900 truncate">{campaign.name}</h3>
                      <div className="flex items-center space-x-2 shrink-0">
                        <select
                          value={stage}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleStageChange(e, campaign.id, e.target.value)}
                          className="text-xs px-2 py-1 rounded border border-slate-300 bg-white text-slate-700 capitalize"
                        >
                          {CAMPAIGN_STAGES.map((st) => (
                            <option key={st} value={st}>
                              {st.replace('_', ' ')}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={(e) => toggleCampaignStatus(e, campaign)}
                          className={`px-2.5 py-1 rounded text-xs font-medium ${
                            campaign.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {campaign.status}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-slate-600 text-xs">Reach</p>
                        <p className="font-medium">{(campaign.reach / 1000).toFixed(0)}K</p>
                      </div>
                      <div>
                        <p className="text-slate-600 text-xs">ROI</p>
                        <p className="font-medium">{campaign.roi}x</p>
                      </div>
                      <div>
                        <p className="text-slate-600 text-xs">Budget (INR)</p>
                        <p className="font-medium tabular-nums">₹{(campaign.budget || 0).toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
            )}
          </div>

          <div className="modern-card p-5 sm:p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              Campaign Comparison {selectedCampaigns.length > 0 && `(${selectedCampaigns.length})`}
            </h2>

            {selectedCampaigns.length === 0 ? (
              <div className="text-center py-8 text-slate-600">Select up to 2 campaigns to compare performance</div>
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {getComparisonData().map((campaign, index) => (
                    <div key={index} className="bg-slate-50 p-4 rounded-lg">
                      <h4 className="font-medium text-slate-900 mb-2 truncate">{campaign.name}</h4>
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
        )}

        {/* Content Approvals & Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          <div className="modern-card p-5 sm:p-6">
            <div className="flex items-center space-x-2 mb-4">
              <FileCheck className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">Deliverable Approvals</h2>
            </div>
            {submissions.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No creator deliverables awaiting review for selected campaign yet.
              </p>
            ) : (
              <div className="space-y-3">
                {submissions.map((sub) => (
                  <div key={sub.id} className="p-3 rounded-xl border border-slate-200 text-sm">
                    <div className="flex justify-between font-semibold">
                      <span>{sub.title}</span>
                      <span className="text-xs capitalize text-indigo-600">{sub.status}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{sub.influencer_name}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedCampaigns.length > 0 && (
            <div className="lg:col-span-2 modern-card p-5 sm:p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Performance Trends</h2>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={activeCampaigns.find((c) => c.id === selectedCampaigns[0])?.performance || []}>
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
    </div>
  )
}

export default CompanyDashboard
