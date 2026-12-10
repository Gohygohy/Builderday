import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import './index.css'
import { Providers } from '@/app/Providers'
import { router } from '@/app/router'
import { ConfigErrorScreen } from '@/app/ConfigErrorScreen'
import { readEnv } from '@/lib/env'

const env = readEnv()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Providers>{env.ok ? <RouterProvider router={router} /> : <ConfigErrorScreen missing={env.missing} />}</Providers>
  </StrictMode>,
)
