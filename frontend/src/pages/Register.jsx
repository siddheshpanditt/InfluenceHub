import React, { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Mail, Lock, User, Building2, Phone, MapPin, Briefcase, Camera, ArrowRight } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import AuthHeader from '../components/Layout/AuthHeader'

const Register = () => {
  const [searchParams] = useSearchParams()
  const rawType = (searchParams.get('type') || 'company').toLowerCase()
  const initialRole =
    rawType === 'influencer' || rawType === 'creator'
      ? 'influencer'
      : rawType === 'agency'
      ? 'agency'
      : 'company'

  const [role, setRole] = useState(initialRole)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    city: '',
    password: '',
    handle: '',
    followers: '',
    niche: ''
  })

  const { register, loading } = useAuth()
  const navigate = useNavigate()

  const cities = [
    'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad',
    'Jaipur', 'Gurugram', 'Noida', 'Surat'
  ]

  const niches = [
    'Technology & Gadgets', 'Beauty & Skincare', 'Fashion & Style', 'Food & Cooking',
    'Fitness & Nutrition', 'Finance & Startups', 'Travel & Lifestyle', 'Entertainment & Comedy'
  ]

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password,
      userType: role,
      phone: formData.phone.trim() || undefined,
      city: formData.city || undefined,
      company: role !== 'influencer' ? (formData.company.trim() || formData.name.trim()) : undefined,
      handle: role === 'influencer' ? formData.handle.trim() || undefined : undefined,
      followers: role === 'influencer' ? formData.followers || undefined : undefined,
      niche: role === 'influencer' ? formData.niche || undefined : undefined
    }

    const user = await register(payload)
    if (user) {
      if (user.userType === 'influencer') navigate('/influencer-dashboard', { replace: true })
      else if (user.userType === 'agency') navigate('/agency-dashboard', { replace: true })
      else navigate('/company-dashboard', { replace: true })
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      <AuthHeader rightLinkTo="/login" rightLinkLabel="Sign In" />

      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="text-center mb-6">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 mb-1.5">
              Create your InfluenceHub account
            </h1>
            <p className="text-sm text-zinc-600">
              Select your role and connect directly to live workspace intelligence
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 mb-6">
            {[
              { id: 'company', label: 'Brand / D2C', icon: Building2 },
              { id: 'influencer', label: 'Creator', icon: Camera },
              { id: 'agency', label: 'Agency', icon: Briefcase }
            ].map((item) => {
              const Icon = item.icon
              const active = role === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRole(item.id)}
                  className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                    active
                      ? 'border-zinc-950 bg-zinc-950 text-white'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-xs font-medium">{item.label}</span>
                </button>
              )
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-700 font-medium text-xs mb-1.5">
                  {role === 'influencer' ? 'Full Name' : 'Your Name'}
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                    className="input-field pl-10"
                    placeholder="Full name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-700 font-medium text-xs mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                    className="input-field pl-10"
                    placeholder="you@domain.com"
                  />
                </div>
              </div>
            </div>

            {role !== 'influencer' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-zinc-700 font-medium text-xs mb-1.5">
                    {role === 'agency' ? 'Agency Name' : 'Brand / Company Name'}
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
                    <input
                      type="text"
                      required
                      value={formData.company}
                      onChange={(e) => setFormData((p) => ({ ...p, company: e.target.value }))}
                      className="input-field pl-10"
                      placeholder={role === 'agency' ? 'Agency Name' : 'Company Name'}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-zinc-700 font-medium text-xs mb-1.5">City</label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
                    <select
                      value={formData.city}
                      onChange={(e) => setFormData((p) => ({ ...p, city: e.target.value }))}
                      className="input-field pl-10"
                    >
                      <option value="">Select city (optional)</option>
                      {cities.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-zinc-700 font-medium text-xs mb-1.5">Primary @Handle</label>
                  <input
                    type="text"
                    required
                    value={formData.handle}
                    onChange={(e) => setFormData((p) => ({ ...p, handle: e.target.value }))}
                    className="input-field"
                    placeholder="@yourhandle"
                  />
                </div>
                <div>
                  <label className="block text-zinc-700 font-medium text-xs mb-1.5">Category / Niche</label>
                  <select
                    value={formData.niche}
                    onChange={(e) => setFormData((p) => ({ ...p, niche: e.target.value }))}
                    className="input-field"
                    required
                  >
                    <option value="">Select niche</option>
                    {niches.map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-700 font-medium text-xs mb-1.5">Followers / Subs</label>
                  <input
                    type="text"
                    value={formData.followers}
                    onChange={(e) => setFormData((p) => ({ ...p, followers: e.target.value }))}
                    className="input-field"
                    placeholder="e.g., 45000"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-700 font-medium text-xs mb-1.5">Phone (optional)</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                    className="input-field pl-10"
                    placeholder="+91 98XXX XXXXX"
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
                    onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
                    className="input-field pl-10"
                    placeholder="Create a strong password"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-2.5 gap-2 mt-2"
            >
              <span>
                {loading
                  ? 'Creating workspace...'
                  : `Create ${role === 'company' ? 'Brand' : role === 'agency' ? 'Agency' : 'Creator'} Account`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-zinc-200/80 text-center text-xs text-zinc-600">
            Already have an account?{' '}
            <Link to="/login" className="text-zinc-950 font-semibold hover:underline">
              Sign in to InfluenceHub
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register
