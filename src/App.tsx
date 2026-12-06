import { useEffect, useRef } from 'react'
import './App.css'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import SeoManager from './components/SeoManager'
import HomePage from './pages/HomePage'
import ShowcasePage from './pages/ShowcasePage'
import BlogsPage from './pages/BlogsPage'
import BlogDetailPage from './pages/BlogDetailPage'
import ProjectDetailPage from './pages/ProjectDetailPage'

function ScrollToHash() {
    const location = useLocation()
    const isFirstRender = useRef(true)

    // Client-side navigation resets nothing for screen readers: move focus to the new view.
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false
            return
        }
        if (!location.hash) {
            document.getElementById('main')?.focus({ preventScroll: true })
        }
    }, [location.pathname, location.hash])

    useEffect(() => {
        if (!location.hash) {
            window.scrollTo({ top: 0, behavior: 'auto' })
            return
        }

        const id = location.hash.slice(1)

        window.requestAnimationFrame(() => {
            const element = document.getElementById(id)
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
        })
    }, [location.hash, location.pathname])

    return null
}

function App() {
    return (
        <BrowserRouter>
            <ScrollToHash />
            <SeoManager />
            <a className="skip-link" href="#main">
                Skip to content
            </a>
            <div className="layout">
                <Header />
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/showcase" element={<ShowcasePage />} />
                    <Route path="/blogs" element={<BlogsPage />} />
                    <Route path="/blogs/:slug" element={<BlogDetailPage />} />
                    <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                </Routes>
                <Footer />
            </div>
        </BrowserRouter>
    )
}
export default App
