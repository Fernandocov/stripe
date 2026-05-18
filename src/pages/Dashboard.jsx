import { ANOMALY_SCENARIOS, PSPS } from '../mockData'

const PSP_COLORS = {
  stripe:    'bg-violet-100 text-violet-700',
  adyen:     'bg-blue-100 text-blue-700',
  checkout:  'bg-teal-100 text-teal-700',
  braintree: 'bg-orange-100 text-orange-700',
  worldpay:  'bg-gray-100 text-gray-600',
}

const SEVERITY_STYLES = {
  critical: { dot: 'bg-red-500',   text: 'text-red-600',   label: 'Critical' },
  warning:  { dot: 'bg-amber-400', text: 'text-amber-600', label: 'Warning'  },
  info:     { dot: 'bg-blue-400',  text: 'text-blue-600',  label: 'Info'     },
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({ icon, label, value, sub, accent }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 px-5 py-4 flex items-start gap-4">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${accent}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900 leading-none">{value}</p>
        <p className="text-xs font-medium text-gray-500 mt-1">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

// ─── Quick Action Card ────────────────────────────────────────────────────────

function ActionCard({ icon, title, description, onClick }) {
  return (
    <button onClick={onClick}
      className="w-full bg-white border border-gray-200 rounded-xl px-5 py-4 text-left hover:border-[#635bff]/40 hover:bg-[#635bff]/5 hover:shadow-sm transition-all group">
      <div className="flex items-center justify-between">
        <div className="w-8 h-8 rounded-lg bg-[#635bff]/10 flex items-center justify-center">
          {icon}
        </div>
        <svg className="w-4 h-4 text-gray-300 group-hover:text-[#635bff] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
      <p className="text-sm font-semibold text-gray-900 mt-3">{title}</p>
      <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{description}</p>
    </button>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Dashboard({ rules, simResults, onNavigate }) {
  const activeRules  = rules.filter(r => r.isActive).length
  const txSimulated  = simResults?.length ?? 0
  const avgAuth      = simResults
    ? (simResults.reduce((s, r) => s + r.estimatedAuthRate, 0) / simResults.length * 100).toFixed(1) + '%'
    : '—'

  // Last 3 added (highest IDs sort last for user-created rule_${Date.now()} IDs)
  const recentRules = [...rules]
    .sort((a, b) => String(b.id).localeCompare(String(a.id)))
    .slice(0, 3)

  // Anomaly counts by severity
  const anomalyCounts = ANOMALY_SCENARIOS.reduce((acc, s) => {
    acc[s.severity] = (acc[s.severity] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Stats row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          accent="bg-[#635bff]/10"
          label="Active Rules"
          value={activeRules}
          sub={`${rules.length} total`}
          icon={
            <svg className="w-5 h-5 text-[#635bff]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        <StatCard
          accent="bg-green-50"
          label="PSPs Connected"
          value={PSPS.length}
          sub="Stripe, Adyen, +3"
          icon={
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          }
        />
        <StatCard
          accent="bg-amber-50"
          label="Transactions Simulated"
          value={txSimulated}
          sub={txSimulated === 0 ? 'Run the simulator' : 'last run'}
          icon={
            <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          }
        />
        <StatCard
          accent="bg-blue-50"
          label="Avg Auth Rate"
          value={avgAuth}
          sub={simResults ? `across ${PSPS.length} PSPs` : 'simulate to calculate'}
          icon={
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        />
      </div>

      {/* Quick Actions */}
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Quick Actions</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <ActionCard
            onClick={() => onNavigate('rules')}
            title="Create Rule with AI"
            description="Describe a routing rule in plain English and let AI build it instantly."
            icon={
              <svg className="w-4 h-4 text-[#635bff]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            }
          />
          <ActionCard
            onClick={() => onNavigate('simulator')}
            title="Run Simulation"
            description="Test all 20 sample transactions against your current routing rules."
            icon={
              <svg className="w-4 h-4 text-[#635bff]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            }
          />
          <ActionCard
            onClick={() => onNavigate('anomalies')}
            title="View Anomalies"
            description="Review AI-detected routing issues and apply suggested fixes."
            icon={
              <svg className="w-4 h-4 text-[#635bff]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            }
          />
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Recent Rules */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-900">Recent Rules</p>
            <button onClick={() => onNavigate('rules')}
              className="text-xs text-[#635bff] hover:underline">View all</button>
          </div>
          {recentRules.length === 0 ? (
            <div className="px-5 py-8 text-center text-gray-400 text-sm">No rules yet</div>
          ) : (
            <ul className="divide-y divide-gray-50">
              {recentRules.map(rule => (
                <li key={rule.id} className="px-5 py-3 flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-gray-100 text-xs font-semibold text-gray-500 flex items-center justify-center shrink-0">
                    {rule.priority}
                  </span>
                  <span className="flex-1 text-sm text-gray-700 truncate">{rule.name}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${PSP_COLORS[rule.targetPsp] ?? 'bg-gray-100 text-gray-600'}`}>
                    {PSPS.find(p => p.id === rule.targetPsp)?.name ?? rule.targetPsp}
                  </span>
                  {!rule.isActive && (
                    <span className="text-xs text-gray-300 italic">off</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Active Anomalies */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-900">Active Anomalies</p>
            <button onClick={() => onNavigate('anomalies')}
              className="text-xs text-[#635bff] hover:underline">Investigate</button>
          </div>
          <div className="px-5 py-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-3xl font-bold text-gray-900">{ANOMALY_SCENARIOS.length}</p>
              <span className="text-xs text-gray-400">unresolved</span>
            </div>
            <div className="space-y-2">
              {['critical', 'warning', 'info'].map(sev => {
                const count = anomalyCounts[sev] ?? 0
                if (!count) return null
                const s = SEVERITY_STYLES[sev]
                return (
                  <div key={sev} className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${s.dot}`} />
                    <span className={`text-sm font-medium ${s.text}`}>{count} {s.label}</span>
                    <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${s.dot}`}
                        style={{ width: `${(count / ANOMALY_SCENARIOS.length) * 100}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
