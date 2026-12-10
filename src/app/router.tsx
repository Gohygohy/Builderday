import { createBrowserRouter } from 'react-router'
import { PublicLayout } from '@/layouts/PublicLayout'
import { HomePage } from '@/pages/public/HomePage'
import { NotFoundPage } from '@/pages/public/NotFoundPage'
import { ComingSoonPage } from '@/pages/ComingSoonPage'

// Auth, customer, pharmacy and admin routes are added (with role guards) in Phases 3, 6 and 8.
export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'login', element: <ComingSoonPage title="Login" /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
