import {useLocale} from './i18n/Locale'
import { lazy, Suspense, useEffect, useRef } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/layout/Header'
import { AttractionProvider } from './components/attractions/AttractionPanel'
import Page from './pages/Page'
const Journeys = lazy(()=>import('./pages/Journeys'))
const Home = lazy(() => import('./pages/Home'))
const Directory = lazy(() => import('./pages/Directory'))
const Destination = lazy(() => import('./pages/Destination'))
const Explorer = lazy(() => import('./pages/Explorer'))

export default function App() {
  const {t:tr}=useLocale()
  const location = useLocation()
  const main = useRef(null)
  const previous = useRef(location.pathname)
  useEffect(() => {
    if (previous.current !== location.pathname) {
      main.current.focus()
      window.scrollTo(0, 0)
      previous.current = location.pathname
    }
  }, [location.pathname])

  return <AttractionProvider key={location.pathname}>
    <a href="#main" className="skip">{tr("Skip to content")}</a>
    <Header home={location.pathname === '/'} />
    <main id="main" ref={main} tabIndex={-1}>
      <Routes>
        <Route path="/" element={<Suspense fallback={null}><Home /></Suspense>} />
        <Route path="/explore" element={<Suspense fallback={<p role="status">{tr("Loading Egypt…")}</p>}><Explorer /></Suspense>} />
        <Route path="/destinations" element={<Suspense fallback={null}><Directory /></Suspense>} />
        <Route path="/destinations/:slug" element={<Suspense fallback={null}><Destination /></Suspense>} />
        <Route path="/journeys" element={<Suspense fallback={null}><Journeys /></Suspense>} />
        <Route path="/journeys/:slug" element={<Suspense fallback={null}><Journeys /></Suspense>} />
        <Route path="*" element={<Page kind="missing" />} />
      </Routes>
    </main>
  </AttractionProvider>
}
