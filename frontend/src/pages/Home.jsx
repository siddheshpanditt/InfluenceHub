import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Rocket, Users, TrendingUp, Star, BarChart3, MessageSquare, Plus, Eye, Instagram, Youtube } from 'lucide-react'
import { useCampaign } from '../contexts/CampaignContext'
import { useAuth } from '../contexts/AuthContext'
import { apiCall, formatNumber } from '../utils/api'
import FeatureShowcase from '../components/UI/FeatureShowcase'
import DemoSection from '../components/UI/DemoSection'
import Footer from '../components/Layout/Footer'

const Home = () => {
  const { isAuthenticated } = useAuth()
  const { campaigns, fetchAnalytics, loading } = useCampaign()
  const [dashboardStats, setDashboardStats] = useState(null)
  const [liveInfluencers, setLiveInfluencers] = useState([])
  const [loadingInfluencers, setLoadingInfluencers] = useState(false)

  useEffect(() => {
    if (isAuthenticated && campaigns && campaigns.length > 0) {
      const loadDashboardData = async () => {
        try {
          const stats = await fetchAnalytics(campaigns[0].id)
          setDashboardStats(stats)
        } catch (error) {
          console.error('Error loading dashboard stats:', error)
        }
      }
      loadDashboardData()
    }
  }, [campaigns, isAuthenticated])

  useEffect(() => {
    if (isAuthenticated) {
      setLoadingInfluencers(true)
      apiCall('/influencers')
        .then((res) => {
          if (res?.data) {
            setLiveInfluencers(res.data.slice(0, 3))
          }
        })
        .catch(() => {})
        .finally(() => setLoadingInfluencers(false))
    }
  }, [isAuthenticated])

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen theme-gradient overflow-x-hidden">
        <header className="sticky top-0 z-40 bg-slate-950/30 backdrop-blur-md border-b border-white/10">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-2.5">
              <div className="w-9 h-9 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md">
                <Rocket className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">InfluenceHub</span>
            </Link>
            <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
              <Link to="/login" className="text-white/90 hover:text-white text-xs sm:text-sm font-medium px-2.5 sm:px-3 py-2 rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap">
                Sign In
              </Link>
              <Link to="/register" className="bg-white text-purple-700 hover:bg-purple-50 text-xs sm:text-sm font-semibold px-3 sm:px-4 py-2 rounded-lg shadow-sm transition-colors whitespace-nowrap">
                Get Started
              </Link>
            </div>
          </div>
        </header>
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
              className="flex items-center justify-center w-20 h-20 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl mx-auto mb-8 shadow-2xl animate-pulse-glow"
            >
              <Rocket className="w-10 h-10 text-white" />
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-4xl sm:text-5xl md:text-7xl font-bold text-white mb-6 text-glow break-words"
            >
              InfluenceHub
            </motion.h1>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-lg sm:text-2xl font-semibold text-purple-200 mb-4"
            >
              AI-Powered Influencer Marketing Platform
            </motion.div>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="text-base sm:text-xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed"
            >
              Transform your influencer marketing with AI-powered discovery, fraud detection, and personalized outreach. 
              Find authentic influencers, analyze brand fit with 94% accuracy, and automate campaigns that drive real results.
            </motion.p>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="flex flex-wrap justify-center gap-4 mb-12 text-white/80"
            >
              <div className="flex items-center space-x-2 bg-white/10 px-4 py-2 rounded-full">
                <span className="text-green-400">✓</span>
                <span>Live Instagram Data</span>
              </div>
              <div className="flex items-center space-x-2 bg-white/10 px-4 py-2 rounded-full">
                <span className="text-green-400">✓</span>
                <span>9 AI Tools Suite</span>
              </div>
              <div className="flex items-center space-x-2 bg-white/10 px-4 py-2 rounded-full">
                <span className="text-green-400">✓</span>
                <span>95% Fraud Detection</span>
              </div>
              <div className="flex items-center space-x-2 bg-white/10 px-4 py-2 rounded-full">
                <span className="text-green-400">✓</span>
                <span>32% Higher Response Rates</span>
              </div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="flex flex-col sm:flex-row gap-6 justify-center"
            >
              <Link to="/login" className="btn-primary hover-lift">Get Started</Link>
              <Link to="/register" className="btn-secondary hover-lift">Sign Up Free</Link>
            </motion.div>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {[
              { 
                icon: Users, 
                title: "AI-Powered Discovery", 
                desc: "Find perfect influencers across Instagram, YouTube & TikTok with advanced AI matching",
                stats: "50K+ Influencers",
                delay: 0.2 
              },
              { 
                icon: TrendingUp, 
                title: "Fraud Detection", 
                desc: "Real-time authenticity analysis with 95% accuracy using live Instagram data",
                stats: "95% Accuracy",
                delay: 0.4 
              },
              { 
                icon: Star, 
                title: "Smart Automation", 
                desc: "Personalized outreach messages with AI optimization for 32% higher response rates",
                stats: "32% Higher Response",
                delay: 0.6 
              }
            ].map((feature, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: feature.delay, duration: 0.6 }}
                className="modern-card p-8 text-center hover-lift card-hover-effect group"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="mb-6"
                >
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:shadow-lg transition-all">
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                </motion.div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 mb-4 leading-relaxed">{feature.desc}</p>
                <div className="text-sm font-semibold text-purple-600 bg-purple-50 px-3 py-1 rounded-full inline-block">
                  {feature.stats}
                </div>
              </motion.div>
            ))}
          </div>
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="modern-card p-12 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-100"
          >
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-slate-900 mb-4">Trusted by Marketing Teams Worldwide</h2>
              <p className="text-slate-600 text-lg">Join thousands of brands using InfluenceHub to scale their influencer marketing</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
              <motion.div whileHover={{ scale: 1.05 }} className="p-4">
                <div className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">50K+</div>
                <div className="text-slate-700 font-medium">Influencers Analyzed</div>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} className="p-4">
                <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">32%</div>
                <div className="text-slate-700 font-medium">Higher Response Rate</div>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} className="p-4">
                <div className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">94%</div>
                <div className="text-slate-700 font-medium">Brand Fit Accuracy</div>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} className="p-4">
                <div className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-2">95%</div>
                <div className="text-slate-700 font-medium">Fraud Detection</div>
              </motion.div>
            </div>
          </motion.div>
          
          <FeatureShowcase />
          <DemoSection />

          {/* Use Cases Section */}
          <section className="mt-20">
            <div className="text-center mb-10">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">Built for Every Growth Team</h2>
              <p className="text-white/80 text-base sm:text-lg max-w-2xl mx-auto">
                Dedicated workspaces for D2C brands, creator talent, and full-service agencies.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: 'D2C Brands & Startups',
                  points: ['AI campaign-fit creator discovery', '11-stage campaign workflow & approvals', 'ROI, CPE & CPA budget intelligence']
                },
                {
                  title: 'Creators & Influencers',
                  points: ['Professional media kits & portfolios', 'Brand briefs, contracts & milestone tracking', 'Multi-platform audience analytics']
                },
                {
                  title: 'Marketing Agencies',
                  points: ['Multi-brand client retainer workspace', 'Creator shortlists & bulk outreach', 'White-label reporting & GST invoicing']
                }
              ].map((uc, idx) => (
                <div key={idx} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 text-white">
                  <h3 className="text-xl font-bold mb-3">{uc.title}</h3>
                  <ul className="space-y-2 text-sm text-white/85">
                    {uc.points.map((pt, i) => (
                      <li key={i}>✓ {pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Transparent Pricing */}
          <section className="mt-20">
            <div className="text-center mb-10">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">Transparent SaaS Pricing</h2>
              <p className="text-white/80 text-base sm:text-lg">Start free. Scale when your creator program grows.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  tier: 'Starter',
                  price: '₹0',
                  period: '/month',
                  desc: 'For early-stage founders & solo creators',
                  features: ['Up to 3 active campaigns', 'AI Discovery & Fraud Checks', 'Creator Marketplace access', 'Sandbox Contract Templates']
                },
                {
                  tier: 'Growth',
                  price: '₹4,999',
                  period: '/month',
                  highlight: true,
                  desc: 'For scaling D2C brands & marketing teams',
                  features: ['Unlimited campaigns & 11-stage studio', 'AI Campaign Copilot with DB actions', 'Content approval workflows', 'CSV/PDF analytics & GST invoices']
                },
                {
                  tier: 'Agency Pro',
                  price: '₹14,999',
                  period: '/month',
                  desc: 'For agencies managing multiple brands',
                  features: ['Multi-brand Client Command Center', 'Role-based team permissions', 'Priority API & WebSocket alerts', 'Dedicated audit trail & SLA']
                }
              ].map((plan, idx) => (
                <div
                  key={idx}
                  className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-between ${
                    plan.highlight
                      ? 'bg-white text-slate-900 shadow-2xl ring-2 ring-purple-300'
                      : 'bg-white/10 backdrop-blur-md border border-white/20 text-white'
                  }`}
                >
                  <div>
                    <h3 className="text-xl font-bold mb-1">{plan.tier}</h3>
                    <p className={`text-sm mb-4 ${plan.highlight ? 'text-slate-600' : 'text-white/75'}`}>{plan.desc}</p>
                    <div className="mb-6">
                      <span className="text-3xl sm:text-4xl font-extrabold">{plan.price}</span>
                      <span className={`text-sm ${plan.highlight ? 'text-slate-500' : 'text-white/70'}`}>{plan.period}</span>
                    </div>
                    <ul className="space-y-2.5 text-sm mb-6">
                      {plan.features.map((f, i) => (
                        <li key={i}>• {f}</li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    to="/register"
                    className={`block text-center py-3 rounded-xl font-semibold transition-all ${
                      plan.highlight
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:opacity-95'
                        : 'bg-white text-purple-700 hover:bg-purple-50'
                    }`}
                  >
                    Get Started
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section className="mt-20 mb-12">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">Frequently Asked Questions</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl mx-auto">
              {[
                {
                  q: 'Are creator metrics verified or demo data?',
                  a: 'Every profile clearly displays its data source. Sample dataset profiles are labeled Demo Dataset, while connected OAuth profiles show live authorized metrics.'
                },
                {
                  q: 'How does the AI Campaign Copilot work?',
                  a: 'Copilot queries your live MongoDB campaigns, creators, and budgets, and asks explicit confirmation before creating or modifying records.'
                },
                {
                  q: 'Are Razorpay / Stripe payments live?',
                  a: 'Billing runs in Sandbox Mode by default until you configure production Razorpay or Stripe keys in backend/.env.'
                },
                {
                  q: 'Does InfluenceHub support agencies?',
                  a: 'Yes! Agencies get a dedicated Client Command Center to manage multiple brand retainers, campaigns, and creator contracts.'
                }
              ].map((item, idx) => (
                <div key={idx} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-5 text-white">
                  <h4 className="font-semibold mb-1.5">{item.q}</h4>
                  <p className="text-sm text-white/80 leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
        <Footer />
      </div>
    )
  }

  const stats = dashboardStats ? [
    { title: 'Active Campaigns', value: (campaigns?.length || 0).toString(), icon: <Rocket className="w-6 h-6 text-purple-600" /> },
    { title: 'Messages Sent', value: dashboardStats.messages_sent.toString(), icon: <MessageSquare className="w-6 h-6 text-purple-600" /> },
    { title: 'Total Reach', value: formatNumber(dashboardStats.estimated_reach), icon: <TrendingUp className="w-6 h-6 text-purple-600" /> },
    { title: 'Response Rate', value: `${(dashboardStats.response_rate * 100).toFixed(1)}%`, icon: <BarChart3 className="w-6 h-6 text-purple-600" /> }
  ] : [
    { title: 'Active Campaigns', value: (campaigns?.length || 0).toString(), icon: <Rocket className="w-6 h-6 text-purple-600" /> },
    { title: 'Total Creators', value: '0', icon: <Users className="w-6 h-6 text-purple-600" /> },
    { title: 'Total Reach', value: '0', icon: <TrendingUp className="w-6 h-6 text-purple-600" /> },
    { title: 'Response Rate', value: '0%', icon: <BarChart3 className="w-6 h-6 text-purple-600" /> }
  ]

  return (
    <div className="min-h-screen py-8 px-4 bg-slate-50">
      <div className="container mx-auto max-w-7xl">
        <div className="modern-card p-8 mb-8">
          <div className="flex items-center justify-between">
            <div><h1 className="text-3xl font-bold text-slate-900 mb-2">Dashboard</h1><p className="text-slate-600">Manage your campaigns and track performance</p></div>
            <Link to="/setup" className="btn-primary flex items-center space-x-2"><Plus className="w-5 h-5" /><span>New Campaign</span></Link>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ scale: 1.05 }}
              className="modern-card p-6 hover-lift stats-card"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm">{stat.title}</p>
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className="text-2xl font-bold text-slate-900"
                  >
                    {loading && index > 0 ? <div className="animate-pulse bg-slate-200 h-8 w-16 rounded"></div> : stat.value}
                  </motion.p>
                </div>
                <motion.div
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  {stat.icon}
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="modern-card p-8 mb-8">
          <div className="flex items-center justify-between mb-6"><h2 className="text-2xl font-bold text-slate-900">Live Influencer Feed</h2><Link to="/search" className="text-purple-600 hover:text-purple-700 font-medium">View All</Link></div>
          {loadingInfluencers ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="animate-pulse bg-slate-200 h-32 rounded-xl"></div>)}</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {liveInfluencers.map((influencer, index) => (
                <div key={index} className="bg-gradient-to-r from-white to-slate-50 border border-slate-200 rounded-xl p-4 hover:shadow-lg transition-all duration-300">
                  <div className="flex items-center space-x-3 mb-3">{influencer.platform === 'instagram' ? <Instagram className="w-5 h-5 text-pink-600" /> : <Youtube className="w-5 h-5 text-red-600" />}<span className="font-semibold text-slate-900">{influencer.name || influencer.handle || influencer.username}</span></div>
                  <div className="space-y-2 text-sm text-slate-600"><div className="flex justify-between"><span>Followers:</span><span className="font-medium">{formatNumber(influencer.followers)}</span></div><div className="flex justify-between"><span>Engagement:</span><span className="font-medium">{influencer.engagement_rate}%</span></div><div className="flex justify-between"><span>Brand Fit:</span><span className="font-medium text-green-600">{influencer.brand_fit_score}%</span></div></div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="modern-card p-8">
          <div className="flex items-center justify-between mb-6"><h2 className="text-2xl font-bold text-slate-900">Your Campaigns</h2></div>
          <div className="space-y-4">
            {campaigns && campaigns.length > 0 ? campaigns.map((campaign) => (
              <div key={campaign.id} className="bg-gradient-to-r from-white to-slate-50 border border-slate-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                <div className="flex items-center justify-between"><div className="flex items-center space-x-4"><div className="w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center"><Rocket className="w-6 h-6 text-white" /></div><div><h3 className="text-lg font-semibold text-slate-900">{campaign.brand_setup?.brand_name || 'Campaign'}</h3><div className="flex items-center space-x-4 text-sm text-slate-600"><span>Created {new Date(campaign.created_at).toLocaleDateString()}</span><span>•</span><span>{campaign.brand_setup?.target_audience?.split(' ').slice(0, 3).join(' ') || 'General audience'}</span></div></div></div><div className="flex items-center space-x-3"><span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">Active</span></div></div>
              </div>
            )) : (
              <div className="text-center py-12"><Rocket className="w-16 h-16 text-slate-300 mx-auto mb-4" /><h3 className="text-xl font-semibold text-slate-900 mb-2">No campaigns yet</h3><p className="text-slate-600 mb-6">Create your first campaign to get started</p><Link to="/setup" className="btn-primary">Create Campaign</Link></div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home