import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, Building2, User } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [userType, setUserType] = useState('company')
  const { login, loading } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    const success = await login(formData.email, formData.password, userType)
    if (success) {
      if (userType === 'company') {
        navigate('/company-dashboard')
      } else {
        navigate('/influencer-dashboard')
      }
    }
  }

  const handleDemoLogin = async (type) => {
    setUserType(type)
    const email = type === 'company' ? 'demo@company.com' : 'demo@influencer.com'
    const password = 'password123'
    setFormData({ email, password })
    const success = await login(email, password, type)
    if (success) {
      navigate(type === 'company' ? '/company-dashboard' : '/influencer-dashboard')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="modern-card p-10 shadow-2xl">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 animate-pulse-glow shadow-lg">
              <Building2 className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-3">Welcome Back</h1>
            <p className="text-slate-600 text-lg">Sign in to your InfluenceHub account</p>
          </div>

          {/* User Type Selection */}
          <div className="mb-8">
            <p className="text-slate-700 font-medium mb-4">I am a:</p>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setUserType('company')}
                className={`p-6 rounded-2xl border-2 text-center transition-all duration-300 ${
                  userType === 'company'
                    ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 shadow-lg'
                    : 'border-slate-300 hover:border-purple-300 hover:shadow-md'
                }`}
              >
                <Building2 className="w-8 h-8 mx-auto mb-3 text-purple-600" />
                <span className="font-semibold text-lg">Company</span>
                <p className="text-xs text-slate-500 mt-1">Find influencers</p>
              </button>
              <button
                type="button"
                onClick={() => setUserType('influencer')}
                className={`p-6 rounded-2xl border-2 text-center transition-all duration-300 ${
                  userType === 'influencer'
                    ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 shadow-lg'
                    : 'border-slate-300 hover:border-purple-300 hover:shadow-md'
                }`}
              >
                <User className="w-8 h-8 mx-auto mb-3 text-purple-600" />
                <span className="font-semibold text-lg">Influencer</span>
                <p className="text-xs text-slate-500 mt-1">Find brands</p>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-slate-700 font-medium mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500 w-5 h-5" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="input-field pl-10"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500 w-5 h-5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  className="input-field pl-10 pr-10"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Signing in...</span>
                </div>
              ) : (
                `Sign In as ${userType === 'company' ? 'Company' : 'Influencer'}`
              )}
            </button>
          </form>

          <div className="text-center mt-8">
            <p className="text-slate-600 mb-4">
              Don't have an account?{' '}
              <Link to="/register" className="text-purple-600 hover:text-purple-700 font-semibold">
                Sign up for free
              </Link>
            </p>
            <div className="pt-6 border-t border-slate-200">
              <p className="text-sm text-slate-500 mb-3">Quick Demo Accounts (Seeded in MongoDB):</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleDemoLogin('company')}
                  disabled={loading}
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors"
                >
                  Demo Company
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('influencer')}
                  disabled={loading}
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-pink-200 bg-pink-50 text-pink-700 hover:bg-pink-100 transition-colors"
                >
                  Demo Influencer
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                demo@company.com / demo@influencer.com • password123
              </p>
            </div>
          </div>


        </div>
      </div>
    </div>
  )
}

export default Login