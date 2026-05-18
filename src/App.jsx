import { useState } from 'react'
import { ROUTING_RULES } from './mockData'
import Dashboard from './pages/Dashboard'
import Rules from './pages/Rules'
import Simulator from './pages/Simulator'
import Anomalies from './pages/Anomalies'

const NAV_ITEMS = [
  { id: 'dashboard',  label: 'Dashboard',  icon: ChartIcon },
  { id: 'rules',      label: 'Rules',       icon: RulesIcon },
  { id: 'simulator',  label: 'Simulator',   icon: SimulatorIcon },
  { id: 'anomalies',  label: 'Anomalies',   icon: AnomaliesIcon },
]

function ChartIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  )
}

function RulesIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    </svg>
  )
}

function SimulatorIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  )
}

function AnomaliesIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  )
}

function EmptyPage({ title }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-gray-400">
      <p className="text-2xl font-semibold text-gray-300">{title}</p>
      <p className="text-sm mt-2">Coming soon</p>
    </div>
  )
}

export default function App() {
  const [activeNav, setActiveNav] = useState('dashboard')
  const [rules, setRules] = useState(ROUTING_RULES)
  const [lastSimResults, setLastSimResults] = useState(null)

  function renderPage() {
    switch (activeNav) {
      case 'dashboard': return <Dashboard rules={rules} simResults={lastSimResults} onNavigate={setActiveNav} />
      case 'rules':     return <Rules rules={rules} setRules={setRules} />
      case 'simulator': return <Simulator rules={rules} onSimulationRun={setLastSimResults} />
      case 'anomalies': return <Anomalies setRules={setRules} onNavigate={setActiveNav} />
      default:          return <EmptyPage title={NAV_ITEMS.find(n => n.id === activeNav)?.label} />
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ backgroundColor: '#635bff' }}>
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M2 5.5A3.5 3.5 0 015.5 2h13A3.5 3.5 0 0122 5.5v13a3.5 3.5 0 01-3.5 3.5h-13A3.5 3.5 0 012 18.5v-13z" opacity=".3"/>
                <path d="M9 11.5l2.5 2.5L15 10" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
              </svg>
            </div>
            <span className="text-sm font-semibold text-gray-800">Orchestration AI</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeNav === id
            return (
              <button
                key={id}
                onClick={() => setActiveNav(id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
                style={isActive ? { backgroundColor: '#635bff' } : {}}
              >
                <Icon />
                {label}
              </button>
            )
          })}
        </nav>

        <div className="px-4 py-4 border-t border-gray-100">
          <p className="text-xs text-gray-400">Stripe Orchestration AI</p>
          <p className="text-xs text-gray-300">v0.1.0 · prototype</p>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="shrink-0 px-8 py-4 flex items-center justify-between" style={{ background: 'linear-gradient(135deg, #635bff 0%, #8b5cf6 100%)' }}>
          <h1 className="text-xl font-semibold text-white">Stripe Orchestration AI</h1>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/15 text-white">
              <span className="w-1.5 h-1.5 rounded-full bg-green-300 inline-block"></span>
              All systems operational
            </span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-8">
          <div key={activeNav} className="fade-in h-full">
            {renderPage()}
          </div>
        </main>

        {/* Footer */}
        <footer className="shrink-0 border-t border-gray-100 bg-white px-8 py-2.5">
          <p className="text-xs text-gray-400 text-center">
            Stripe Orchestration AI — MGMT 276 Final Project — Fernando Covarrubias
          </p>
        </footer>
      </div>
    </div>
  )
}
