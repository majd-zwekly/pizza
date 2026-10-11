
import { lazy, Suspense } from 'react'
import Header from './src/layout/Header.jsx'
import Footer from './src/layout/Footer.jsx'
import Home from './src/pages/Home.jsx'
import ProtectedRoute from './src/components/ProtectedRoute.jsx'
import AdminRoute from './src/components/AdminRoute.jsx'
import Spinner from './src/components/spinnner.jsx'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './src/hooks/useAuth.js'
import ThemeProvider from './src/hooks/ThemeProvider.jsx'

const About = lazy(() => import('./src/pages/About.jsx'))
const Menu = lazy(() => import('./src/pages/Menu.jsx'))
const Contact = lazy(() => import('./src/pages/Contact.jsx'))
const Cart = lazy(() => import('./src/pages/Cart.jsx'))
const Checkout = lazy(() => import('./src/pages/Checkout.jsx'))
const Login = lazy(() => import('./src/pages/Login.jsx'))
const SignUp = lazy(() => import('./src/pages/SignUp.jsx'))
const Profile = lazy(() => import('./src/pages/Profile.jsx'))
const NotFound = lazy(() => import('./src/pages/NotFound.jsx'))
const AdminLayout = lazy(() => import('./src/pages/AdminLayout.jsx'))
const AdminDashboard = lazy(() => import('./src/pages/AdminDashboard.jsx'))
const AdminMeals = lazy(() => import('./src/pages/AdminMeals.jsx'))
const AdminOrders = lazy(() => import('./src/pages/AdminOrders.jsx'))
const AdminSales = lazy(() => import('./src/pages/AdminSales.jsx'))

function App() {
  const { session, isAuthLoading } = useAuth()

  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppLayout session={session} isAuthLoading={isAuthLoading} />
      </BrowserRouter>
    </ThemeProvider>
  )
}

function AppLayout({ session, isAuthLoading }) {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')

  const routes = (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/menu" element={<Menu />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/auth" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/profile" element={<ProtectedRoute session={session} isAuthLoading={isAuthLoading}><Profile session={session} /></ProtectedRoute>} />
      <Route path="/checkout" element={<ProtectedRoute session={session} isAuthLoading={isAuthLoading}><Checkout /></ProtectedRoute>} />
      <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="meals" element={<AdminMeals />} />
        <Route path="sales" element={<AdminSales />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )

  if (isAdminRoute) return <Suspense fallback={<PageLoading />}>{routes}</Suspense>

  return (
    <div className="flex min-h-screen flex-col bg-stone-50">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<PageLoading />}>{routes}</Suspense>
      </main>
      <Footer />
    </div>
  )
}

function PageLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-live="polite">
      <Spinner size="lg" />
      <span className="sr-only">Loading page</span>
    </div>
  )
}

export default App
