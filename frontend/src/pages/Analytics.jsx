import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  BarChart3, TrendingUp, Users, MessageSquare, Eye, 
  DollarSign, Target, Calendar, Download, RefreshCw
} from 'lucide-react'
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar, 
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer 
} from 'recharts'
import { useCampaign } from '../contexts/CampaignContext'
import { apiCall } from '../utils/api'
import toast from 'react-hot-toast'

const Analytics = () => {
  const { campaigns } = useCampaign()
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('30d')
  const [selectedMetric, setSelectedMetric] = useState('engagement')

  useEffect(() => {
    fetchAnalytics()
  }, [timeRange])

  const fetchAnalytics = async () => {
    try {
      const data = await apiCall('/analytics/overview')
      if (data.success) {
        setAnalytics(data.data)
      }
    } catch (error) {
      console.error('Error fetching analytics:', error)
      toast.error('Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }

  const downloadCSV = () => {
    const csvData = [
      ['Metric', 'Value'],
      ['Total Reach', analytics ? analytics.total_reach : 0],
      ['Engagement Rate', analytics ? (analytics.engagement_rate * 100).toFixed(1) + '%' : '0%'],
      ['Messages Sent', analytics ? analytics.messages_sent : 0],
      ['Collaborations', analytics ? analytics.confirmed_collaborations : 0],
      [''],
      ['Campaign Performance'],
      ['Campaign', 'Impressions', 'Clicks', 'Conversions'],
      ...campaignPerformance.map(c => [c.name, c.impressions, c.clicks, c.conversions]),
      [''],
      ['Platform Distribution'],
      ['Platform', 'Percentage'],
      ...platformData.map(p => [p.name, p.value + '%'])
    ]
    
    const csvContent = csvData.map(row => row.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `analytics-report-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('CSV report downloaded!')
  }

  const downloadPDF = () => {
    const element = document.createElement('div')
    element.innerHTML = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h1 style="color: #1e293b; margin-bottom: 20px;">InfluenceHub Analytics Report</h1>
        <p style="color: #64748b; margin-bottom: 30px;">Generated on ${new Date().toLocaleDateString()}</p>
        
        <div style="margin-bottom: 30px;">
          <h2 style="color: #1e293b; margin-bottom: 15px;">Key Metrics</h2>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px;">
            <div style="border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px;">
              <h3 style="color: #64748b; font-size: 14px; margin: 0;">Total Reach</h3>
              <p style="font-size: 24px; font-weight: bold; color: #1e293b; margin: 5px 0;">${analytics ? (analytics.total_reach / 1000).toFixed(0) + 'K' : '0'}</p>
            </div>
            <div style="border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px;">
              <h3 style="color: #64748b; font-size: 14px; margin: 0;">Engagement Rate</h3>
              <p style="font-size: 24px; font-weight: bold; color: #1e293b; margin: 5px 0;">${analytics ? (analytics.engagement_rate * 100).toFixed(1) + '%' : '0%'}</p>
            </div>
            <div style="border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px;">
              <h3 style="color: #64748b; font-size: 14px; margin: 0;">Messages Sent</h3>
              <p style="font-size: 24px; font-weight: bold; color: #1e293b; margin: 5px 0;">${analytics ? analytics.messages_sent : '0'}</p>
            </div>
            <div style="border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px;">
              <h3 style="color: #64748b; font-size: 14px; margin: 0;">Collaborations</h3>
              <p style="font-size: 24px; font-weight: bold; color: #1e293b; margin: 5px 0;">${analytics ? analytics.confirmed_collaborations : '0'}</p>
            </div>
          </div>
        </div>
        
        <div style="margin-bottom: 30px;">
          <h2 style="color: #1e293b; margin-bottom: 15px;">Campaign Performance</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background-color: #f8fafc;">
                <th style="border: 1px solid #e2e8f0; padding: 10px; text-align: left;">Campaign</th>
                <th style="border: 1px solid #e2e8f0; padding: 10px; text-align: left;">Impressions</th>
                <th style="border: 1px solid #e2e8f0; padding: 10px; text-align: left;">Clicks</th>
                <th style="border: 1px solid #e2e8f0; padding: 10px; text-align: left;">Conversions</th>
              </tr>
            </thead>
            <tbody>
              ${campaignPerformance.map(campaign => `
                <tr>
                  <td style="border: 1px solid #e2e8f0; padding: 10px;">${campaign.name}</td>
                  <td style="border: 1px solid #e2e8f0; padding: 10px;">${campaign.impressions.toLocaleString()}</td>
                  <td style="border: 1px solid #e2e8f0; padding: 10px;">${campaign.clicks.toLocaleString()}</td>
                  <td style="border: 1px solid #e2e8f0; padding: 10px;">${campaign.conversions}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        
        <div>
          <h2 style="color: #1e293b; margin-bottom: 15px;">Platform Distribution</h2>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px;">
            ${platformData.map(platform => `
              <div style="display: flex; align-items: center; gap: 10px;">
                <div style="width: 20px; height: 20px; background-color: ${platform.color}; border-radius: 4px;"></div>
                <span>${platform.name}: ${platform.value}%</span>
              </div>
            `).join('')}
          </div>
        </div>
        
        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #64748b;">
          <p>Generated by InfluenceHub Analytics Platform</p>
        </div>
      </div>
    `
    
    const opt = {
      margin: 1,
      filename: `analytics-report-${new Date().toISOString().split('T')[0]}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    }
    
    // Use html2pdf library
    if (window.html2pdf) {
      window.html2pdf().set(opt).from(element).save()
      toast.success('PDF report downloaded successfully!')
    } else {
      // Fallback: create a simple text file
      const reportText = `
InfluenceHub Analytics Report
Generated: ${new Date().toLocaleDateString()}

Key Metrics:
- Total Reach: ${analytics ? (analytics.total_reach / 1000).toFixed(0) + 'K' : '0'}
- Engagement Rate: ${analytics ? (analytics.engagement_rate * 100).toFixed(1) + '%' : '0%'}
- Messages Sent: ${analytics ? analytics.messages_sent : '0'}
- Collaborations: ${analytics ? analytics.confirmed_collaborations : '0'}

Campaign Performance:
${campaignPerformance.map(c => `- ${c.name}: ${c.impressions.toLocaleString()} impressions, ${c.clicks.toLocaleString()} clicks, ${c.conversions} conversions`).join('\n')}

Platform Distribution:
${platformData.map(p => `- ${p.name}: ${p.value}%`).join('\n')}
      `
      
      const blob = new Blob([reportText], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `analytics-report-${new Date().toISOString().split('T')[0]}.txt`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast.success('Analytics report downloaded!')
    }
  }

  // Use data from analytics API
  const engagementData = analytics?.engagement_trends || []
  const platformData = analytics?.platform_distribution || []
  const campaignPerformance = analytics?.campaign_performance || []

  const influencerPerformance = analytics?.top_creators || []

  const StatCard = ({ title, value, change, icon: Icon, color = 'purple' }) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02, y: -2 }}
      className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 hover:shadow-xl transition-all duration-300"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-600 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{value}</p>
          {change && (
            <div className={`flex items-center space-x-1 mt-2 ${
              change > 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              <TrendingUp className={`w-4 h-4 ${change < 0 ? 'rotate-180' : ''}`} />
              <span className="text-sm font-medium">
                {change > 0 ? '+' : ''}{change}% vs last month
              </span>
            </div>
          )}
        </div>
        <div className={`w-12 h-12 bg-gradient-to-r from-${color}-500 to-${color}-600 rounded-xl flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  )

  const ChartCard = ({ title, children, actions }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-slate-900">{title}</h3>
        {actions && <div className="flex space-x-2">{actions}</div>}
      </div>
      {children}
    </motion.div>
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-slate-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-slate-200 rounded-2xl"></div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {[...Array(4)].map((_, i) => (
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
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-1 sm:mb-2">Analytics Dashboard</h1>
            <p className="text-base sm:text-xl text-slate-600">Track your campaign performance and ROI</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
            <button
              onClick={fetchAnalytics}
              className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all flex items-center space-x-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh</span>
            </button>
          </div>
        </motion.div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Reach"
            value={analytics ? `${(analytics.total_reach / 1000).toFixed(0)}K` : '0'}
            change={12.5}
            icon={Eye}
            color="blue"
          />
          <StatCard
            title="Engagement Rate"
            value={analytics ? `${(analytics.engagement_rate * 100).toFixed(1)}%` : '0%'}
            change={8.3}
            icon={TrendingUp}
            color="green"
          />
          <StatCard
            title="Messages Sent"
            value={analytics ? analytics.messages_sent.toString() : '0'}
            change={-2.1}
            icon={MessageSquare}
            color="purple"
          />
          <StatCard
            title="Collaborations"
            value={analytics ? analytics.confirmed_collaborations.toString() : '0'}
            change={15.7}
            icon={Users}
            color="pink"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <ChartCard 
            title="Engagement Trends"
            actions={
              <select
                value={selectedMetric}
                onChange={(e) => setSelectedMetric(e.target.value)}
                className="px-3 py-1 border border-slate-300 rounded text-sm"
              >
                <option value="engagement">Engagement</option>
                <option value="reach">Reach</option>
                <option value="impressions">Impressions</option>
              </select>
            }
          >
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={engagementData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={selectedMetric}
                  stroke="#8b5cf6"
                  fill="url(#colorGradient)"
                  strokeWidth={2}
                />
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Platform Distribution">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={platformData}
                  cx="50%"
                  cy="45%"
                  outerRadius={88}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ value }) => `${value}%`}
                >
                  {platformData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${v}%`} />
                <Legend verticalAlign="bottom" height={32} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Campaign Performance">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={campaignPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="impressions" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="clicks" fill="#ec4899" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Top Influencers ROI">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={influencerPerformance} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" stroke="#64748b" />
                <YAxis dataKey="name" type="category" stroke="#64748b" width={80} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="roi" fill="#10b981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Detailed Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <ChartCard 
            title="Recent Campaigns"
            actions={
              <Link to="/company-dashboard" className="text-purple-600 hover:text-purple-700 text-sm font-medium">
                View All
              </Link>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 text-sm font-semibold text-slate-600">Campaign</th>
                    <th className="text-left py-3 text-sm font-semibold text-slate-600">Status</th>
                    <th className="text-left py-3 text-sm font-semibold text-slate-600">ROI</th>
                  </tr>
                </thead>
                <tbody>
                  {campaignPerformance.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-6 text-center text-sm text-slate-500">
                        No campaigns recorded yet.
                      </td>
                    </tr>
                  ) : (
                    campaignPerformance.map((campaign, index) => (
                      <tr key={index} className="border-b border-slate-100">
                        <td className="py-3 pr-3 text-sm text-slate-900 font-medium">{campaign.name}</td>
                        <td className="py-3">
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                            Active
                          </span>
                        </td>
                        <td className="py-3 text-sm font-semibold text-slate-900">
                          {campaign.impressions ? ((campaign.conversions / campaign.impressions) * 100).toFixed(2) : '0.00'}%
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </ChartCard>

          <ChartCard 
            title="Top Performing Influencers"
            actions={
              <Link to="/search" className="text-purple-600 hover:text-purple-700 text-sm font-medium">
                View All
              </Link>
            }
          >
            <div className="space-y-4">
              {influencerPerformance.map((influencer, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
                      {influencer.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{influencer.name}</p>
                      <p className="text-sm text-slate-600">
                        {influencer.followers >= 1000000
                          ? `${(influencer.followers / 1000000).toFixed(1)}M`
                          : influencer.followers >= 1000
                          ? `${(influencer.followers / 1000).toFixed(0)}K`
                          : influencer.followers.toLocaleString('en-IN')}{' '}
                        followers
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">{influencer.engagement}%</p>
                    <p className="text-sm text-slate-600">Engagement</p>
                  </div>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>

        {/* Export Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 bg-white rounded-2xl p-6 shadow-lg border border-slate-200"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900 mb-1">Export Analytics</h3>
              <p className="text-slate-600 text-sm sm:text-base">Download detailed reports for your campaigns</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button 
                onClick={downloadCSV}
                className="bg-slate-100 text-slate-700 px-4 py-2 rounded-lg font-semibold hover:bg-slate-200 transition-colors flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </button>
              <button 
                onClick={downloadPDF}
                className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Export PDF</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default Analytics