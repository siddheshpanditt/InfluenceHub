import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, Building2, User, Briefcase, ShieldCheck } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [userType, setUserType] = useState('company')
  const { login, loading } = useAuth()
  const navigate = useNavigate()

  const redirectForRole = (role) => {
    if (role === 'influencer') return '/influencer-dashboard'
    if (role === 'agency') return '/agency-dashboard'
    if (role === 'admin') return '/admin-dashboard'
    return '/company-dashboard'
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const success = await login(formData.email, formData.password, userType)
    if (success) {
      navigate(redirectForRole(userType))
    }
  }

  const handleDemoLogin = async (type) => {
    setUserType(type)
    const emailMap = {
      company: 'demo@company.com',
      influencer: 'demo@influencer.com',
      agency: 'demo@agency.com',
      admin: 'demo@admin.com'
    }
    const email = emailMap[type] || 'demo@company.com'
    const password = 'password123'
    setFormData({ email, password })
    const success = await login(email, password, type)
    if (success) {
      navigate(redirectForRole(type))
    }
  }

  const roles = [
    { id: 'company', label: 'Brand', sub: 'Find creators', icon: Building2 },
    { id: 'influencer', label: 'Creator', sub: 'Find brands', icon: User },
    { id: 'agency', label: 'Agency', sub: 'Multi-client', icon: Briefcase },
    { id: 'admin', label: 'Admin', sub: 'Governance', icon: ShieldCheck }
  ]

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="modern-card p-6 sm:p-10 shadow-2xl">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Welcome Back</h1>
            <p className="text-slate-600 text-sm sm:text-base">Sign in to your InfluenceHub workspace</p>
          </div>

          <div className="mb-6">
            <p className="text-slate-700 font-medium text-sm mb-3">Select Workspace Role:</p>
            <div className="grid grid-cols-2 gap-3">
              {roles.map((r) => {
                const Icon = r.icon
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setUserType(r.id)}
                    className={`p-3.5 rounded-xl border-2 text-left transition-all flex items-center space-x-3 ${
                      userType === r.id
                        ? 'border-purple-500 bg-purple-50 text-purple-800 shadow-sm'
                        : 'border-slate-200 hover:border-purple-300'
                    }`}
                  >
                    <Icon className="w-5 h-5 text-purple-600 shrink-0" />
                    <div>
                      <span className="font-semibold text-sm block">{r.label}</span>
                      <span className="text-[11px] text-slate-500">{r.sub}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-slate-700 font-medium text-sm mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  className="input-field pl-10"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-medium text-sm mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                  className="input-field pl-10 pr-10"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3.5 disabled:opacity-50"
            >
              {loading ? 'Signing in...' : `Sign In as ${roles.find((x) => x.id === userType)?.label || 'User'}`}
            </button>
          </form>

          <div className="text-center mt-6">
            <p className="text-slate-600 text-sm mb-4">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="text-purple-600 hover:text-purple-700 font-semibold">
                Sign up for free
              </Link>
            </p>
            <div className="pt-5 border-t border-slate-200">
              <p className="text-xs font-medium text-slate-500 mb-2.5">1-Click Demo Workspaces (MongoDB Seeded):</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoLogin('company')}
                  disabled={loading}
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100"
                >
                  Demo Company
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('influencer')}
                  disabled={loading}
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-pink-200 bg-pink-50 text-pink-700 hover:bg-pink-100"
                >
                  Demo Influencer
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('agency')}
                  disabled={loading}
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                >
                  Demo Agency
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('admin')}
                  disabled={loading}
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200"
                >
                  Demo Admin
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-2">Password for all demo accounts: password123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
