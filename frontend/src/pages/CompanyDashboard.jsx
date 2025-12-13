import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { TrendingUp, Users, MessageSquare, Target, Eye, DollarSign, Calendar, ArrowUpRight } from 'lucide-react'

const CompanyDashboard = () => {
  const [activeCampaigns, setActiveCampaigns] = useState([])
  const [selectedCampaigns, setSelectedCampaigns] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Mock active campaigns data
    const mockCampaigns = [
      {
        id: '1',
        name: 'EcoGlow Summer Launch',
        status: 'active',
        budget: 25000,
        spent: 18500,
        influencers: 12,
        messages_sent: 45,
        responses: 28,
        collaborations: 8,
        reach: 890000,
        engagement: 67000,
        roi: 4.2,
        start_date: '2024-01-15',
        performance: [
          { day: 'Mon', reach: 120000, engagement: 8500 },
          { day: 'Tue', reach: 135000, engagement: 9200 },
          { day: 'Wed', reach: 145000, engagement: 10100 },
          { day: 'Thu', reach: 158000, engagement: 11200 },
          { day: 'Fri', reach: 162000, engagement: 12000 }
        ]
      },
      {
        id: '2',
        name: 'Fitness Gear Campaign',
        status: 'active',
        budget: 15000,
        spent: 12200,
        influencers: 8,
        messages_sent: 32,
        responses: 19,
        collaborations: 5,
        reach: 450000,
        engagement: 38000,
        roi: 3.8,
        start_date: '2024-01-20',
        performance: [
          { day: 'Mon', reach: 85000, engagement: 6200 },
          { day: 'Tue', reach: 92000, engagement: 6800 },
          { day: 'Wed', reach: 98000, engagement: 7400 },
          { day: 'Thu', reach: 105000, engagement: 8100 },
          { day: 'Fri', reach: 110000, engagement: 8500 }
        ]
      },
      {
        id: '3',
        name: 'Tech Gadgets Q1',
        status: 'paused',
        budget: 30000,
        spent: 8500,
        influencers: 15,
        messages_sent: 28,
        responses: 12,
        collaborations: 3,
        reach: 320000,
        engagement: 25000,
        roi: 2.1,
        start_date: '2024-01-10'
      }
    ]
    
    setActiveCampaigns(mockCampaigns)
    setLoading(false)
  }, [])

  const handleCampaignSelect = (campaignId) => {
    setSelectedCampaigns(prev => 
      prev.includes(campaignId) 
        ? prev.filter(id => id !== campaignId)
        : [...prev, campaignId].slice(0, 2) // Max 2 for comparison
    )
  }

  const getComparisonData = () => {
    if (selectedCampaigns.length === 0) return []
    
    return selectedCampaigns.map(id => {
      const campaign = activeCampaigns.find(c => c.id === id)
      return {
        name: campaign.name,
        reach: campaign.reach,
        engagement: campaign.engagement,
        roi: campaign.roi,
        responses: campaign.responses,
        budget: campaign.budget,
        spent: campaign.spent
      }
    })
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
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Company Dashboard</h1>
          <p className="text-slate-600">Manage and analyze your influencer campaigns</p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Active Campaigns</p>
                <p className="text-2xl font-bold text-slate-900">{activeCampaigns.filter(c => c.status === 'active').length}</p>
              </div>
              <Target className="w-8 h-8 text-purple-600" />
            </div>
          </motion.div>

          <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Total Reach</p>
                <p className="text-2xl font-bold text-slate-900">
                  {(activeCampaigns.reduce((sum, c) => sum + c.reach, 0) / 1000000).toFixed(1)}M
                </p>
              </div>
              <Eye className="w-8 h-8 text-blue-600" />
            </div>
          </motion.div>

          <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Collaborations</p>
                <p className="text-2xl font-bold text-slate-900">
                  {activeCampaigns.reduce((sum, c) => sum + c.collaborations, 0)}
                </p>
              </div>
              <Users className="w-8 h-8 text-green-600" />
            </div>
          </motion.div>

          <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Avg ROI</p>
                <p className="text-2xl font-bold text-slate-900">
                  {(activeCampaigns.reduce((sum, c) => sum + c.roi, 0) / activeCampaigns.length).toFixed(1)}x
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-600" />
            </div>
          </motion.div>
        </div>

        {/* Active Campaigns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="modern-card p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Active Campaigns</h2>
            <div className="space-y-4">
              {activeCampaigns.map(campaign => (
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
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      campaign.status === 'active' 
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {campaign.status}
                    </span>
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
                      <p className="font-medium">${(campaign.spent / 1000).toFixed(0)}K</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Campaign Comparison */}
          <div className="modern-card p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              Campaign Comparison {selectedCampaigns.length > 0 && `(${selectedCampaigns.length})`}
            </h2>
            
            {selectedCampaigns.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-600">Select campaigns to compare performance</p>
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
                          <span className="font-medium">{((campaign.spent / campaign.budget) * 100).toFixed(0)}%</span>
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
              <LineChart data={activeCampaigns.find(c => c.id === selectedCampaigns[0])?.performance || []}>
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