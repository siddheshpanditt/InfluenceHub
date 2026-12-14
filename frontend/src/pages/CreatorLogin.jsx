import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, Camera, ArrowRight } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import AuthHeader from '../components/Layout/AuthHeader'

const CreatorLogin = () => {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const { login, loading } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    const user = await login(formData.email.trim(), formData.password, 'influencer')
    if (user) {
      navigate(user.userType === 'company' ? '/company-dashboard' : '/influencer-dashboard', { replace: true })
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      <AuthHeader rightLinkTo="/creator-register" rightLinkLabel="Join as Creator" />

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-indigo-600 text-white rounded-xl flex items-center justify-center mx-auto mb-4">
              <Camera className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-semibold text-zinc-950 mb-1.5">Creator Portal Login</h1>
            <p className="text-sm text-zinc-600">Sign in to manage brand briefs, deliverables, and payouts</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-zinc-700 font-medium text-xs mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  className="input-field pl-10"
                  placeholder="creator@domain.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-zinc-700 font-medium text-xs mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-2.5 gap-2"
            >
              <span>{loading ? 'Signing In...' : 'Sign In as Creator'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-zinc-200/80 text-center space-y-2 text-xs text-zinc-600">
            <p>
              New creator?{' '}
              <Link to="/creator-register" className="text-indigo-600 font-semibold hover:underline">
                Create Creator Account
              </Link>
            </p>
            <p>
              Looking for Brand / Agency login?{' '}
              <Link to="/login" className="text-zinc-950 font-semibold hover:underline">
                Workspace Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreatorLogin
