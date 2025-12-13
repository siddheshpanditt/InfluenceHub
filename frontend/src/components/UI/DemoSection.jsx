import React from 'react'
import { motion } from 'framer-motion'
import { Play, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const DemoSection = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 2.0, duration: 0.8 }}
      className="mt-20 text-center"
    >
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-12">
        <h2 className="text-4xl font-bold text-white mb-6">See InfluenceHub in Action</h2>
        <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
          Watch how brands are transforming their influencer marketing with AI-powered automation
        </p>
        
        <div className="relative mb-8">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 text-white">
            <div className="flex items-center justify-center mb-6">
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center cursor-pointer hover:bg-white/30 transition-all"
              >
                <Play className="w-8 h-8 ml-1" />
              </motion.div>
            </div>
            <h3 className="text-2xl font-bold mb-4">Interactive Demo</h3>
            <p className="text-white/90 mb-6">
              Explore our platform with sample data and see how easy it is to find, analyze, and connect with influencers
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/login" className="bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-white/90 transition-colors flex items-center justify-center space-x-2">
                <span>Try Demo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/register" className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors">
                Start Free Trial
              </Link>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="bg-white/5 rounded-xl p-6">
            <div className="text-3xl font-bold text-white mb-2">1</div>
            <h4 className="text-lg font-semibold text-white mb-2">Discover</h4>
            <p className="text-white/70">Find perfect influencers with AI-powered search and brand fit analysis</p>
          </div>
          <div className="bg-white/5 rounded-xl p-6">
            <div className="text-3xl font-bold text-white mb-2">2</div>
            <h4 className="text-lg font-semibold text-white mb-2">Analyze</h4>
            <p className="text-white/70">Verify authenticity with fraud detection and audience insights</p>
          </div>
          <div className="bg-white/5 rounded-xl p-6">
            <div className="text-3xl font-bold text-white mb-2">3</div>
            <h4 className="text-lg font-semibold text-white mb-2">Connect</h4>
            <p className="text-white/70">Send personalized messages and track campaign performance</p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default DemoSection