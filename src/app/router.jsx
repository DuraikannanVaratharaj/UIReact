import { createBrowserRouter, Navigate } from 'react-router-dom'
import AppShell from '../components/AppShell'
import ProtectedRoute from '../features/auth/components/ProtectedRoute'
import LoginPage from '../features/auth/pages/LoginPage'
import DashboardPage from '../features/dashboard/pages/DashboardPage'
import RolesPage from '../features/roles/pages/RolesPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/login" replace />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          {
            path: '/dashboard',
            element: <DashboardPage />,
          },
          {
            element: <ProtectedRoute allowedRoles={['Admin']} />,
            children: [
              {
                path: '/roles',
                element: <RolesPage />,
              },
            ],
          },
          {
            path: '/',
            element: <Navigate to="/dashboard" replace />,
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/login" replace />,
  },
])
