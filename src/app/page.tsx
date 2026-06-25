'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Navbar } from '@/components/marketing/navbar'
import { Hero } from '@/components/marketing/hero'
import { TrustedBy } from '@/components/marketing/trusted-by'
import { FeaturesGrid } from '@/components/marketing/features-grid'
import { WorkflowVisualization } from '@/components/marketing/workflow-visualization'
import { InteractiveDemo } from '@/components/marketing/interactive-demo'
import { Pricing } from '@/components/marketing/pricing'
import { Testimonials } from '@/components/marketing/testimonials'
import { FAQ } from '@/components/marketing/faq'
import { Footer } from '@/components/marketing/footer'
import { Sidebar, Topbar } from '@/components/dashboard/sidebar'
import { ChatView } from '@/components/dashboard/chat-view'
import { ChatBrowseView } from '@/components/dashboard/chat-browse-view'
import { SettingsView } from '@/components/dashboard/settings-view'
import { LoginPage } from '@/components/auth/login-page'

type View = 'landing' | 'login' | 'dashboard'
type DashboardPage = 'chat' | 'chat-browse' | 'settings'

const PAGE_TITLES: Record<DashboardPage, string> = {
  chat: 'AI Chat',
  'chat-browse': 'Chats',
  settings: 'Settings',
}

export default function Home() {
  const [view, setView] = React.useState<View>('landing')
  const [activePage, setActivePage] = React.useState<DashboardPage>('chat-browse')
  const [activeThread, setActiveThread] = React.useState<string>('')
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false)
  const [selectedModelId, setSelectedModelId] = React.useState('pulse-ai')
  const [chatBrowseRefreshKey, setChatBrowseRefreshKey] = React.useState(0)

  // Sync URL hash so the user can deep-link
  React.useEffect(() => {
    const hash = window.location.hash
    if (hash === '#app') {
      // Check if user is authenticated before showing dashboard
      fetch('/api/auth/me')
        .then((r) => r.json())
        .then((data) => {
          if (data.user) {
            setView('dashboard')
          } else {
            setView('login')
            window.history.replaceState(null, '', '#login')
          }
        })
        .catch(() => setView('landing'))
    } else if (hash === '#login') {
      setView('login')
    }
  }, [])

  const launchApp = React.useCallback(() => {
    // Check if already authenticated
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (data.user) {
          setView('dashboard')
          window.history.replaceState(null, '', '#app')
        } else {
          setView('login')
          window.history.replaceState(null, '', '#login')
        }
      })
      .catch(() => {
        setView('login')
        window.history.replaceState(null, '', '#login')
      })
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [])

  const enterDashboard = React.useCallback(() => {
    setView('dashboard')
    setActivePage('chat-browse')
    setChatBrowseRefreshKey((k) => k + 1)
    window.history.replaceState(null, '', '#app')
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [])

  const exitToLanding = React.useCallback(() => {
    setView('landing')
    window.history.replaceState(null, '', '#')
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [])

  const handleLogout = React.useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch {
      // ignore — we'll go to login anyway
    }
    setView('login')
    window.history.replaceState(null, '', '#login')
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [])

  const handleNavigate = React.useCallback((id: string) => {
    if (id === 'chat') {
      // Clicking "Chat" in the workspace nav goes to the browse view
      setActivePage('chat-browse')
    } else {
      setActivePage(id as DashboardPage)
    }
  }, [])

  const handleThreadSelect = React.useCallback((threadId: string) => {
    setActiveThread(threadId)
    setActivePage('chat')
  }, [])

  const handleNewChat = React.useCallback(() => {
    // Don't create a chat in the DB yet — just open an empty conversation view.
    // The chat gets persisted only when the first message is sent (lazy create).
    setActiveThread('')
    setActivePage('chat')
  }, [])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AnimatePresence mode="wait">
        {view === 'landing' ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex min-h-screen flex-col"
          >
            <Navbar onLaunchApp={launchApp} />
            <main className="flex-1">
              <Hero onLaunchApp={launchApp} />
              <TrustedBy />
              <FeaturesGrid />
              <WorkflowVisualization />
              <InteractiveDemo />
              <Pricing />
              <Testimonials />
              <FAQ />
            </main>
            <Footer onLaunchApp={launchApp} />
          </motion.div>
        ) : view === 'login' ? (
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <LoginPage onLogin={enterDashboard} onBack={exitToLanding} />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-screen overflow-hidden"
          >
            <Sidebar
              active={activePage}
              activeThread={activeThread}
              onNavigate={handleNavigate}
              onThreadSelect={handleThreadSelect}
              onNewChat={handleNewChat}
              onExit={exitToLanding}
              onLogout={handleLogout}
              mobileOpen={mobileSidebarOpen}
              onMobileOpenChange={setMobileSidebarOpen}
              collapsed={sidebarCollapsed}
              onCollapsedChange={setSidebarCollapsed}
            />
            <div className="flex flex-1 flex-col overflow-hidden">
              <Topbar
                title={PAGE_TITLES[activePage]}
                activePage={activePage}
                selectedModelId={selectedModelId}
                onModelChange={setSelectedModelId}
                onOpenSidebar={() => setMobileSidebarOpen(true)}
                onExit={exitToLanding}
              />
              <div className="flex-1 overflow-y-auto">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePage + '-' + activeThread}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="h-full"
                  >
                    {activePage === 'chat' && (
                      <ChatView
                        activeThread={activeThread}
                        selectedModelId={selectedModelId}
                        onChatCreated={(chatId) => {
                          setActiveThread(chatId)
                          setChatBrowseRefreshKey((k) => k + 1)
                        }}
                      />
                    )}
                    {activePage === 'chat-browse' && (
                      <ChatBrowseView
                        onOpenChat={(chatId) => {
                          setActiveThread(chatId)
                          setActivePage('chat')
                        }}
                        onNewChat={handleNewChat}
                        refreshKey={chatBrowseRefreshKey}
                      />
                    )}
                    {activePage === 'settings' && <SettingsView />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
