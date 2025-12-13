import React from 'react'
import { motion } from 'framer-motion'
import { Building2, User, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const DashboardSelector = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Choose Your Dashboard</h1>
          <p className="text-slate-600 text-lg">Select the dashboard that matches your role</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Company Dashboard */}
          <motion.div
            whileHover={{ scale: 1.02, y: -5 }}
            className="modern-card p-8 text-center cursor-pointer group"
          >
            <Link to="/company-dashboard" className="block">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:shadow-lg transition-shadow">
                <Building2 className="w-10 h-10 text-white" />
              </div>
              
              <h2 className="text-2xl font-bold text-slate-900 mb-4">Company Dashboard</h2>
              <p className="text-slate-600 mb-6">
                Manage campaigns, track performance, compare results, and analyze ROI across all your influencer marketing efforts.
              </p>
              
              <div className="space-y-2 mb-6">
                <div className="flex items-center justify-center space-x-2 text-sm text-slate-600">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>Active campaign monitoring</span>
                </div>
                <div className="flex items-center justify-center space-x-2 text-sm text-slate-600">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span>Campaign comparison tools</span>
                </div>
                <div className="flex items-center justify-center space-x-2 text-sm text-slate-600">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>ROI and performance analytics</span>
                </div>
              </div>
              
              <div className="flex items-center justify-center space-x-2 text-blue-600 font-medium group-hover:text-blue-700">
                <span>Access Company Dashboard</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </motion.div>

          {/* Influencer Dashboard */}
          <motion.div
            whileHover={{ scale: 1.02, y: -5 }}
            className="modern-card p-8 text-center cursor-pointer group"
          >
            <Link to="/influencer-dashboard" className="block">
              <div className="w-20 h-20 bg-gradient-to-r from-pink-500 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:shadow-lg transition-shadow">
                <User className="w-10 h-10 text-white" />
              </div>
              
              <h2 className="text-2xl font-bold text-slate-900 mb-4">Influencer Dashboard</h2>
              <p className="text-slate-600 mb-6">
                Track your collaborations, monitor earnings, view performance metrics, and manage your brand partnerships.
              </p>
              
              <div className="space-y-2 mb-6">
                <div className="flex items-center justify-center space-x-2 text-sm text-slate-600">
                  <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
                  <span>Active collaboration tracking</span>
                </div>
                <div className="flex items-center justify-center space-x-2 text-sm text-slate-600">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span>Earnings and payment monitoring</span>
                </div>
                <div className="flex items-center justify-center space-x-2 text-sm text-slate-600">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <span>Performance analytics</span>
                </div>
              </div>
              
              <div className="flex items-center justify-center space-x-2 text-pink-600 font-medium group-hover:text-pink-700">
                <span>Access Influencer Dashboard</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </motion.div>
        </div>

        <div className="text-center mt-12">
          <p className="text-slate-500 text-sm">
            You can switch between dashboards anytime using the navigation menu
          </p>
        </div>
      </div>
    </div>
  )
}

export default DashboardSelector