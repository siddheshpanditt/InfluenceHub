import React from 'react'
import { Link } from 'react-router-dom'
import { Github, Instagram, Linkedin, Code2, Sparkles, Compass, FileText } from 'lucide-react'

const XIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
)

const FOUNDER_SOCIALS = [
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/in/siddheshpanditt/',
    icon: Linkedin,
    hoverClass: 'hover:bg-[#0A66C2] hover:border-[#0A66C2] hover:text-white'
  },
  {
    name: 'GitHub',
    href: 'https://github.com/siddheshpanditt',
    icon: Github,
    hoverClass: 'hover:bg-[#111214] hover:border-[#111214] hover:text-white'
  },
  {
    name: 'X (Twitter)',
    href: 'https://x.com/siddheshpanditt',
    icon: XIcon,
    hoverClass: 'hover:bg-black hover:border-black hover:text-white'
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/siddheshpanditt/',
    icon: Instagram,
    hoverClass: 'hover:bg-[#E1306C] hover:border-[#E1306C] hover:text-white'
  },
  {
    name: 'LeetCode',
    href: 'https://leetcode.com/u/siddheshpanditt/',
    icon: Code2,
    hoverClass: 'hover:bg-[#EA580C] hover:border-[#EA580C] hover:text-white'
  }
]

const Footer = () => {
  return (
    <footer className="bg-white border-t border-[#E5E0D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#111214] text-[#F7F6F2] flex items-center justify-center font-mono font-bold text-xs">
                IH
              </div>
              <span className="text-lg font-bold tracking-tight text-[#111214]">InfluenceHub</span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#F7F6F2] border border-[#E5E0D8] text-zinc-600">
                INDIA // ₹ INR
              </span>
            </div>
            <p className="text-sm text-zinc-600 max-w-md leading-relaxed">
              AI-Powered Creator Intelligence &amp; Influencer Marketing Platform built for modern D2C brands, creators, and agencies.
            </p>

            {/* Founder & Builder Social Profiles */}
            <div className="pt-1">
              <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-2.5">
                Built by <span className="text-[#111214] font-semibold">Siddhesh Pandit</span> (@siddheshpanditt)
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {FOUNDER_SOCIALS.map((item) => {
                  const Icon = item.icon
                  return (
                    <a
                      key={item.name}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${item.name} - @siddheshpanditt`}
                      title={`${item.name} (@siddheshpanditt)`}
                      className={`w-9 h-9 rounded-xl border border-[#E5E0D8] bg-[#F7F6F2] text-zinc-700 inline-flex items-center justify-center transition-all ${item.hoverClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </a>
                  )
                })}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111214] mb-3">Platform</h3>
            <div className="space-y-2 text-sm text-zinc-600">
              <Link to="/login" className="block hover:text-[#111214]">Sign in</Link>
              <Link to="/register" className="block hover:text-[#111214]">Start Free</Link>
              <Link to="/search" className="block hover:text-[#111214]">Discover Creators</Link>
              <Link to="/billing" className="block hover:text-[#111214]">Contracts &amp; Billing</Link>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111214] mb-3">Resources</h3>
            <div className="space-y-2 text-sm text-zinc-600">
              <a
                href="https://github.com/siddheshpanditt/InfluenceHub"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 hover:text-[#111214]"
              >
                <Github className="w-4 h-4" />
                <span>GitHub Repository</span>
              </a>
              <Link to="/creator-register" className="flex items-center space-x-2 hover:text-[#111214]">
                <Sparkles className="w-4 h-4" />
                <span>Creator Onboarding</span>
              </Link>
              <Link to="/portfolios" className="flex items-center space-x-2 hover:text-[#111214]">
                <Compass className="w-4 h-4" />
                <span>Verified Media Kits</span>
              </Link>
              <Link to="/reports" className="flex items-center space-x-2 hover:text-[#111214]">
                <FileText className="w-4 h-4" />
                <span>Executive Reports</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-[#E5E0D8] mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-zinc-500">
          <p>© 2026 InfluenceHub. Built by Siddhesh Pandit.</p>
          <div className="flex flex-wrap gap-4 font-mono text-[11px]">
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
