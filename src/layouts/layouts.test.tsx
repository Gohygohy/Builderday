import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { Home, Package } from 'lucide-react'
import { I18nProvider } from '@/i18n/I18nProvider'
import { PublicLayout } from './PublicLayout'
import { DashboardLayout } from './DashboardLayout'
import { HomePage } from '@/pages/public/HomePage'
import { NotFoundPage } from '@/pages/public/NotFoundPage'

function renderAt(path: string, routes: Parameters<typeof createMemoryRouter>[0]) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return render(<I18nProvider defaultLang="fr"><RouterProvider router={router} /></I18nProvider>)
}

const publicRoutes = [
  { element: <PublicLayout />, children: [{ index: true, element: <HomePage /> }, { path: '*', element: <NotFoundPage /> }] },
]

describe('layouts and routing', () => {
  it('renders the home page with a labelled search field', () => {
    renderAt('/', publicRoutes)
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: /rechercher un médicament/i })).toBeInTheDocument()
  })

  it('renders the not-found page for unknown routes', () => {
    renderAt('/nope', publicRoutes)
    expect(screen.getByText('Page introuvable')).toBeInTheDocument()
  })

  it('dashboard layout highlights the active item and opens the mobile drawer', async () => {
    const items = [
      { to: '/d', label: 'Tableau', icon: Home, end: true },
      { to: '/d/inv', label: 'Stock', icon: Package },
    ]
    renderAt('/d/inv', [{ path: '/d/*', element: <DashboardLayout items={items}><p>content</p></DashboardLayout> }])
    const active = screen.getAllByRole('link', { name: 'Stock' })[0]
    expect(active).toHaveAttribute('aria-current', 'page')
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
    expect(screen.getAllByRole('link', { name: 'Stock' })).toHaveLength(2)
  })
})
