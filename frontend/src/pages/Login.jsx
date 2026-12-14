import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import AuthHeader from '../components/Layout/AuthHeader'

const redirectForRole = (role) => {
  if (role === 'influencer') return '/influencer-dashboard'
  if (role === 'agency') return '/agency-dashboard'
  if (role === 'admin') return '/admin-dashboard'
  return '/company-dashboard'
}

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const { login, loading } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    const user = await login(formData.email.trim(), formData.password)
    if (user) {
      navigate(redirectForRole(user.userType), { replace: true })
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      <AuthHeader rightLinkTo="/register" rightLinkLabel="Start Free" />

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="text-center mb-7">
            <div className="w-11 h-11 rounded-xl bg-zinc-950 text-white flex items-center justify-center font-bold text-sm mx-auto mb-4">
              IH
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 mb-1.5">
              Sign in to InfluenceHub
            </h1>
            <p className="text-sm text-zinc-600">
              Access your Brand, Creator, or Agency workspace
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-zinc-700 font-medium text-xs mb-1.5">Work Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  className="input-field pl-10"
                  placeholder="name@company.com"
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
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-2.5 gap-2 mt-2"
            >
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-zinc-200/80 text-center space-y-2.5 text-xs text-zinc-600">
            <p>
              New to InfluenceHub?{' '}
              <Link to="/register" className="text-zinc-950 font-semibold hover:underline">
                Create an account
              </Link>
            </p>
            <p>
              Joining as a content creator?{' '}
              <Link to="/creator-register" className="text-indigo-600 font-semibold hover:underline">
                Creator Onboarding
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
