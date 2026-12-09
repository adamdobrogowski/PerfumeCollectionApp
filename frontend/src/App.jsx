import { Route, Routes } from 'react-router'
import { RequireAdmin, RequireAuth, RequireGuest, RequireOnboardingDone, RequireOnboardingPending } from './auth/guards.jsx'
import AppLayout from './layout/AppLayout.jsx'
import OnboardingLayout from './layout/OnboardingLayout.jsx'
import CatalogPage from './pages/CatalogPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import OnboardingPage from './pages/OnboardingPage.jsx'
import PerfumePage from './pages/PerfumePage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ShelfPage from './pages/ShelfPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import WelcomePage from './pages/WelcomePage.jsx'
import DiscoverPage from './pages/DiscoverPage.jsx'
import MatchesPage from './pages/MatchesPage.jsx'
import ComparePage from './pages/ComparePage.jsx'
import GuestLayout from './layout/GuestLayout.jsx'
import { useFontScale } from './shared/useFontScale.js'
import FeedPage from './pages/FeedPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import PostPage from './pages/PostPage.jsx'

function App() {
  useFontScale()
  return (
    <Routes>
      <Route element={<RequireGuest />}>
        <Route element={<GuestLayout />}>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Route>
      <Route element={<RequireAuth />}>
        <Route element={<RequireOnboardingDone />}>
          <Route element={<AppLayout />}>
            <Route path="/discover" element={<DiscoverPage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/perfumes/:id" element={<PerfumePage />} />
            <Route path="/perfumes/:id/matches" element={<MatchesPage />} />
            <Route path="/perfumes/:id/compare/:otherId" element={<ComparePage />} />
            <Route path="/shelf" element={<ShelfPage />} />
            <Route path="/feed" element={<FeedPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profiles/:userId" element={<ProfilePage />} />    
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route element={<RequireAdmin />}>
            <Route path="/posts/:postId" element={<PostPage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Route>
          </Route>
        </Route>
        <Route element={<RequireOnboardingPending />}>
          <Route element={<OnboardingLayout />}>
            <Route path="/onboarding" element={<OnboardingPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App