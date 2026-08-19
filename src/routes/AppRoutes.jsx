import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'
import RoleGate from './RoleGate'
import DashboardLayout from '../layouts/DashboardLayout'
import FullPageLoader from '../components/FullPageLoader'

const Login = lazy(() => import('../pages/Login'))
const ResetPassword = lazy(() => import('../pages/ResetPassword'))
const Dashboard = lazy(() => import('../pages/Dashboard'))
const QuoteRequests = lazy(() => import('../pages/QuoteRequests'))
const QuoteDetails = lazy(() => import('../pages/QuoteDetails'))
const Users = lazy(() => import('../pages/Users'))
const Settings = lazy(() => import('../pages/Settings'))
const MyQuotes = lazy(() => import('../pages/MyQuotes'))
const MyQuoteDetails = lazy(() => import('../pages/MyQuoteDetails'))
const NotFound = lazy(() => import('../pages/NotFound'))

function PageFallback() {
  return <FullPageLoader />
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <Suspense fallback={<PageFallback />}>
            <Login />
          </Suspense>
        }
      />
      <Route
        path="/reset-password"
        element={
          <Suspense fallback={<PageFallback />}>
            <ResetPassword />
          </Suspense>
        }
      />
      <Route
        path="/dashboard/reset-password"
        element={
          <Suspense fallback={<PageFallback />}>
            <ResetPassword />
          </Suspense>
        }
      />
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />
          <Route
            path="/dashboard"
            element={
              <Suspense fallback={<PageFallback />}>
                <Dashboard />
              </Suspense>
            }
          />
          <Route
            path="/my-quotes"
            element={
              <Suspense fallback={<PageFallback />}>
                <MyQuotes />
              </Suspense>
            }
          />
          <Route
            path="/my-quotes/:id"
            element={
              <Suspense fallback={<PageFallback />}>
                <MyQuoteDetails />
              </Suspense>
            }
          />
          {/* Admin-only routes - standard users are redirected to their portal */}
          <Route
            path="/quotes"
            element={
              <RoleGate>
                <Suspense fallback={<PageFallback />}>
                  <QuoteRequests />
                </Suspense>
              </RoleGate>
            }
          />
          <Route
            path="/quotes/:id"
            element={
              <RoleGate>
                <Suspense fallback={<PageFallback />}>
                  <QuoteDetails />
                </Suspense>
              </RoleGate>
            }
          />
          <Route
            path="/users"
            element={
              <RoleGate>
                <Suspense fallback={<PageFallback />}>
                  <Users />
                </Suspense>
              </RoleGate>
            }
          />
          <Route
            path="/settings"
            element={
              <RoleGate>
                <Suspense fallback={<PageFallback />}>
                  <Settings />
                </Suspense>
              </RoleGate>
            }
          />
        </Route>
      </Route>
      <Route
        path="*"
        element={
          <Suspense fallback={<PageFallback />}>
            <NotFound />
          </Suspense>
        }
      />
    </Routes>
  )
}
