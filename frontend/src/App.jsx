import React, { Suspense, lazy } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { CampaignProvider } from './contexts/CampaignContext'
import ErrorBoundary from './components/ErrorBoundary'
import AppShell from './components/Layout/AppShell'
import Chatbot from './components/AI/ChatBot'

const Home = lazy(() => import('./pages/Home'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const RegisterChoice = lazy(() => import('./pages/RegisterChoice'))
const CreatorLogin = lazy(() => import('./pages/CreatorLogin'))
const CreatorRegister = lazy(() => import('./pages/CreatorRegister'))
const CampaignSetup = lazy(() => import('./pages/CampaignSetup'))
const InfluencerSearch = lazy(() => import('./pages/InfluencerSearch'))
const InfluencerDashboard = lazy(() => import('./pages/InfluencerDashboard'))
const CompanyDashboard = lazy(() => import('./pages/CompanyDashboard'))
const AgencyDashboard = lazy(() => import('./pages/AgencyDashboard'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const UnifiedDashboard = lazy(() => import('./pages/UnifiedDashboard'))
const DashboardSelector = lazy(() => import('./components/UI/DashboardSelector'))
const Marketplace = lazy(() => import('./pages/Marketplace'))
const AITools = lazy(() => import('./pages/AITools'))
const Calendar = lazy(() => import('./pages/Calendar'))
const Analytics = lazy(() => import('./pages/Analytics'))
const MessageCenter = lazy(() => import('./pages/MessageCenter'))
const Portfolios = lazy(() => import('./pages/Portfolios'))
const PortfolioDetail = lazy(() => import('./pages/PortfolioDetail'))
const ProfileSettings = lazy(() => import('./pages/ProfileSettings'))
const BillingContracts = lazy(() => import('./pages/BillingContracts'))
const CopilotPage = lazy(() => import('./pages/CopilotPage'))
const ContentStudio = lazy(() => import('./pages/ContentStudio'))
const ReportsPage = lazy(() => import('./pages/ReportsPage'))

const PageLoader = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <div className="flex items-center space-x-2 text-sm text-zinc-500">
      <div className="w-4 h-4 border-2 border-zinc-300 border-t-zinc-900 rounded-full animate-spin" />
      <span>Loading workspace...</span>
    </div>
  </div>
)

export const getRoleHome = (userType) => {
  if (userType === 'influencer') return '/influencer-dashboard'
  if (userType === 'agency') return '/agency-dashboard'
  if (userType === 'admin') return '/admin-dashboard'
  return '/company-dashboard'
}

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="w-5 h-5 border-2 border-zinc-300 border-t-zinc-900 rounded-full animate-spin" />
      </div>
    )
  }

  return isAuthenticated ? <AppShell>{children}</AppShell> : <Navigate to="/login" replace />
}

const PublicRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="w-5 h-5 border-2 border-zinc-300 border-t-zinc-900 rounded-full animate-spin" />
      </div>
    )
  }
  return isAuthenticated ? <Navigate to={getRoleHome(user?.userType)} replace /> : children
}

const AppContent = () => {
  const { isAuthenticated } = useAuth()

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950">
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/register-choice" element={<PublicRoute><RegisterChoice /></PublicRoute>} />
          <Route path="/creator-login" element={<PublicRoute><CreatorLogin /></PublicRoute>} />
          <Route path="/creator-register" element={<PublicRoute><CreatorRegister /></PublicRoute>} />

          <Route path="/dashboard" element={<ProtectedRoute><UnifiedDashboard /></ProtectedRoute>} />
          <Route path="/dashboard-selector" element={<ProtectedRoute><DashboardSelector /></ProtectedRoute>} />
          <Route path="/setup" element={<ProtectedRoute><CampaignSetup /></ProtectedRoute>} />
          <Route path="/campaign-setup" element={<ProtectedRoute><CampaignSetup /></ProtectedRoute>} />
          <Route path="/search" element={<ProtectedRoute><InfluencerSearch /></ProtectedRoute>} />
          <Route path="/influencer-dashboard" element={<ProtectedRoute><InfluencerDashboard /></ProtectedRoute>} />
          <Route path="/company-dashboard" element={<ProtectedRoute><CompanyDashboard /></ProtectedRoute>} />
          <Route path="/agency-dashboard" element={<ProtectedRoute><AgencyDashboard /></ProtectedRoute>} />
          <Route path="/admin-dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
          <Route path="/marketplace" element={<ProtectedRoute><Marketplace /></ProtectedRoute>} />
          <Route path="/ai-tools" element={<ProtectedRoute><AITools /></ProtectedRoute>} />
          <Route path="/copilot" element={<ProtectedRoute><CopilotPage /></ProtectedRoute>} />
          <Route path="/content-studio" element={<ProtectedRoute><ContentStudio /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
          <Route path="/calendar" element={<ProtectedRoute><Calendar /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
          <Route path="/messages" element={<ProtectedRoute><MessageCenter /></ProtectedRoute>} />
          <Route path="/portfolios" element={<ProtectedRoute><Portfolios /></ProtectedRoute>} />
          <Route path="/portfolio/:id" element={<ProtectedRoute><PortfolioDetail /></ProtectedRoute>} />
          <Route path="/billing" element={<ProtectedRoute><BillingContracts /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><ProfileSettings /></ProtectedRoute>} />
        </Routes>
      </Suspense>
      {isAuthenticated && <Chatbot />}
      <Toaster position="top-right" />
    </div>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CampaignProvider>
          <Router>
            <AppContent />
          </Router>
        </CampaignProvider>
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App
