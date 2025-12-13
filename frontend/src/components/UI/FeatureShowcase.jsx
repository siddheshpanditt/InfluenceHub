import React from 'react'
import { motion } from 'framer-motion'
import { Shield, MessageSquare, BarChart3, Users, Zap, Target } from 'lucide-react'

const FeatureShowcase = () => {
  const features = [
    {
      icon: Shield,
      title: "Advanced Fraud Detection",
      description: "AI-powered authenticity analysis with 95% accuracy using live Instagram data scraping",
      color: "from-red-500 to-pink-500"
    },
    {
      icon: MessageSquare,
      title: "Personalized Outreach",
      description: "Generate custom messages that increase response rates by 32% with AI optimization",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: BarChart3,
      title: "Real-time Analytics",
      description: "Track campaign performance, ROI, and engagement with comprehensive dashboards",
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: Users,
      title: "Smart Discovery",
      description: "Find perfect influencers across platforms with 94% brand fit accuracy",
      color: "from-purple-500 to-indigo-500"
    },
    {
      icon: Zap,
      title: "Automation Suite",
      description: "Streamline workflows with bulk operations and intelligent scheduling",
      color: "from-yellow-500 to-orange-500"
    },
    {
      icon: Target,
      title: "Audience Insights",
      description: "Deep demographic analysis and engagement pattern recognition",
      color: "from-teal-500 to-blue-500"
    }
  ]

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.4, duration: 0.8 }}
      className="mt-20 mb-16"
    >
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-white mb-4">Powerful Features</h2>
        <p className="text-xl text-white/80 max-w-2xl mx-auto">
          Everything you need to run successful influencer marketing campaigns
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {features.map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.6 + index * 0.1, duration: 0.6 }}
            whileHover={{ scale: 1.05, y: -5 }}
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-all duration-300"
          >
            <div className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-xl flex items-center justify-center mb-4`}>
              <feature.icon className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
            <p className="text-white/80 leading-relaxed">{feature.description}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}

export default FeatureShowcase