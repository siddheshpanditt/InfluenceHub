import React from 'react'
import { Link } from 'react-router-dom'
import { Github, Mail } from 'lucide-react'

const Footer = () => {
  return (
    <footer className="bg-white border-t border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-zinc-950 text-white flex items-center justify-center font-bold text-xs">
                IH
              </div>
              <span className="text-lg font-semibold text-zinc-950">InfluenceHub</span>
            </div>
            <p className="text-sm text-zinc-600 max-w-md leading-relaxed">
              AI-Powered Creator Intelligence &amp; Influencer Marketing Platform built for modern D2C brands, creators, and agencies.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 mb-3">Platform</h3>
            <div className="space-y-2 text-sm text-zinc-600">
              <Link to="/login" className="block hover:text-zinc-950">Sign in</Link>
              <Link to="/register" className="block hover:text-zinc-950">Start Free</Link>
              <Link to="/search" className="block hover:text-zinc-950">Discover Creators</Link>
              <Link to="/billing" className="block hover:text-zinc-950">Contracts &amp; Billing</Link>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 mb-3">Resources</h3>
            <div className="space-y-2 text-sm text-zinc-600">
              <a
                href="https://github.com/siddheshpanditt/InfluenceHub"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-2 hover:text-zinc-950"
              >
                <Github className="w-4 h-4" />
                <span>GitHub Repository</span>
              </a>
              <Link to="/login" className="flex items-center space-x-2 hover:text-zinc-950">
                <Mail className="w-4 h-4" />
                <span>Demo Workspaces</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-200 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-zinc-500">
          <p>© 2026 InfluenceHub. All rights reserved.</p>
          <div className="flex flex-wrap gap-4">
            <span>FastAPI</span>
            <span>MongoDB Atlas</span>
            <span>JWT RBAC</span>
            <span>Sandbox Billing</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
