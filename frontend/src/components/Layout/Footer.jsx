import React from 'react'
import { Link } from 'react-router-dom'
import { Rocket, Github, Mail } from 'lucide-react'

const Footer = () => {
  return (
    <footer className="glass-card border-t border-white/20 mt-20">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl">
                <Rocket className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">InfluenceHub</h2>
                <p className="text-white/70 text-xs sm:text-sm">
                  AI-First Influencer Marketing & Creator Intelligence Platform
                </p>
              </div>
            </div>
            <p className="text-white/75 text-sm max-w-md leading-relaxed">
              Unified workspace for D2C brands, creators, and agencies — combining AI discovery,
              evidence-based authenticity checks, campaign workflows, and contract billing.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Platform</h3>
            <div className="space-y-2 text-sm">
              <Link to="/login" className="block text-white/75 hover:text-white transition-colors">
                Sign In
              </Link>
              <Link to="/register" className="block text-white/75 hover:text-white transition-colors">
                Create Workspace
              </Link>
              <Link to="/search" className="block text-white/75 hover:text-white transition-colors">
                AI Creator Discovery
              </Link>
              <Link to="/billing" className="block text-white/75 hover:text-white transition-colors">
                Contracts & Billing
              </Link>
            </div>
          </div>

          {/* Connect */}
          <div>
            <h3 className="text-white font-semibold mb-4">Connect</h3>
            <div className="flex space-x-4">
              <a
                href="https://github.com/siddheshpanditt/InfluenceHub"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub Repository"
                className="text-white/75 hover:text-white transition-colors"
              >
                <Github className="w-5 h-5" />
              </a>
              <Link
                to="/login"
                aria-label="Contact & Demo"
                className="text-white/75 hover:text-white transition-colors"
              >
                <Mail className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-white/10 mt-8 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-white/70 text-sm">
            © 2026 InfluenceHub. Built for modern creator-led brands and agencies.
          </p>
          <div className="flex flex-wrap gap-4 text-white/70 text-xs sm:text-sm">
            <span>MongoDB Atlas</span>
            <span>•</span>
            <span>JWT RBAC</span>
            <span>•</span>
            <span>AI Copilot</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
