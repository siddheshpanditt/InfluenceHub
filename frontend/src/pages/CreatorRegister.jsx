import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, Camera, Instagram, Youtube, ArrowRight } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import AuthHeader from '../components/Layout/AuthHeader'

const CreatorRegister = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    platform: 'youtube',
    handle: '',
    followers: ''
  })
  const { register, loading } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    const user = await register({ ...formData, userType: 'influencer' })
    if (user) navigate('/influencer-dashboard', { replace: true })
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      <AuthHeader rightLinkTo="/creator-login" rightLinkLabel="Creator Sign In" />

      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-indigo-600 text-white rounded-xl flex items-center justify-center mx-auto mb-4">
              <Camera className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-semibold text-zinc-950 mb-1.5">Join as Creator</h1>
            <p className="text-sm text-zinc-600">Connect your official channel and collaborate with brands</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-zinc-700 font-medium text-xs mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  className="input-field pl-10"
                  placeholder="Your full name"
                />
              </div>
            </div>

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
              <label className="block text-zinc-700 font-medium text-xs mb-1.5">Password (6+ chars)</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                  className="input-field pl-10"
                  placeholder="Create password"
                />
              </div>
            </div>

            <div>
              <label className="block text-zinc-700 font-medium text-xs mb-1.5">Primary Platform</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, platform: 'youtube' }))}
                  className={`p-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-all ${
                    formData.platform === 'youtube'
                      ? 'border-zinc-950 bg-zinc-950 text-white'
                      : 'border-zinc-200 hover:bg-zinc-50 text-zinc-700'
                  }`}
                >
                  <Youtube className="w-4 h-4" />
                  <span>YouTube</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, platform: 'instagram' }))}
                  className={`p-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-all ${
                    formData.platform === 'instagram'
                      ? 'border-zinc-950 bg-zinc-950 text-white'
                      : 'border-zinc-200 hover:bg-zinc-50 text-zinc-700'
                  }`}
                >
                  <Instagram className="w-4 h-4" />
                  <span>Instagram</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-zinc-700 font-medium text-xs mb-1.5">Official Handle / Channel ID</label>
              <input
                type="text"
                required
                value={formData.handle}
                onChange={(e) => setFormData((prev) => ({ ...prev, handle: e.target.value }))}
                className="input-field"
                placeholder="@yourhandle"
              />
            </div>

            <div>
              <label className="block text-zinc-700 font-medium text-xs mb-1.5">Subscribers / Followers</label>
              <input
                type="text"
                required
                value={formData.followers}
                onChange={(e) => setFormData((prev) => ({ ...prev, followers: e.target.value }))}
                className="input-field"
                placeholder="e.g., 50000"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-2.5 gap-2"
            >
              <span>{loading ? 'Creating Account...' : 'Create Creator Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-zinc-200/80 text-center space-y-2 text-xs text-zinc-600">
            <p>
              Already registered?{' '}
              <Link to="/creator-login" className="text-indigo-600 font-semibold hover:underline">
                Sign In
              </Link>
            </p>
            <p>
              Hiring creators for a brand or agency?{' '}
              <Link to="/register" className="text-zinc-950 font-semibold hover:underline">
                Brand / Agency Signup
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreatorRegister
