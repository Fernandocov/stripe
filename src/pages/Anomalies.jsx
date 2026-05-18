import { useState } from 'react'
import { ANOMALY_SCENARIOS, PSPS } from '../mockData'
import { analyzeAnomaly } from '../aiEngine'

const SEVERITY = {
  critical: { label: 'Critical', bg: 'bg-red-100',    text: 'text-red-700',    dot: 'bg-red-500',    border: 'border-red-200' },
  warning:  { label: 'Warning',  bg: 'bg-amber-100',  text: 'text-amber-700',  dot: 'bg-amber-400',  border: 'border-amber-200' },
  info:     { label: 'Info',     bg: 'bg-blue-100',   text: 'text-blue-700',   dot: 'bg-blue-400',   border: 'border-blue-200' },
}

const PSP_COLORS = {
  stripe:    'bg-violet-100 text-violet-700',
  adyen:     'bg-blue-100 text-blue-700',
  checkout:  'bg-teal-100 text-teal-700',
  braintree: 'bg-orange-100 text-orange-700',
  worldpay:  'bg-gray-100 text-gray-600',
}

function pspName(id) {
  return PSPS.find(p => p.id === id)?.name ?? id
}

function timeAgo(iso) {
  const ms = Date.now() - new Date(iso).getTime()
  const h  = Math.round(ms / 36e5)
  if (h < 24) return `${h}h ago`
  return `${Math.round(h / 24)}d ago`
}

function summarizeConditions(conditions) {
  const parts = []
  for (const c of conditions) {
    if (c.field === 'geography') {
      const v = Array.isArray(c.value) ? c.value : [c.value]
      parts.push(v.join('/'))
    }
    if (c.field === 'cardType') {
      const v = Array.isArray(c.value) ? c.value : [c.value]
      parts.push(v.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join('/'))
    }
    if (c.field === 'amount') {
      const prefix = c.operator.startsWith('greater') ? '>' : '<'
      parts.push(`${prefix}$${c.value.toLocaleString()}`)
    }
    if (c.field === 'riskScore') {
      const prefix = c.operator.startsWith('greater') ? '>' : '≤'
      parts.push(`risk ${prefix}${Math.round(c.value * 100)}`)
    }
  }
  return parts.length ? parts.join(' · ') : 'All transactions'
}

// ─── Suggestion Card ──────────────────────────────────────────────────────────

function SuggestionCard({ suggestion, onApply }) {
  const [applied, setApplied] = useState(false)

  function handleApply() {
    onApply(suggestion.rule)
    setApplied(true)
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-2">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-gray-900">{suggestion.title}</p>
          <p className="text-xs text-gray-500 leading-relaxed">{suggestion.description}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 pt-1">
        <span className="text-xs text-gray-400">Creates rule:</span>
        <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
          {suggestion.rule.name}
        </span>
        <span className="text-xs text-gray-400">→</span>
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${PSP_COLORS[suggestion.rule.targetPsp] ?? 'bg-gray-100 text-gray-600'}`}>
          {pspName(suggestion.rule.targetPsp)}
        </span>
        <span className="text-xs text-gray-400 ml-1">({summarizeConditions(suggestion.rule.conditions)})</span>
      </div>
      <div className="pt-1">
        {applied ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
            Applied — check the Rules page
          </span>
        ) : (
          <button onClick={handleApply}
            className="px-3 py-1.5 bg-[#635bff] hover:bg-[#4f46e5] text-white text-xs font-medium rounded-lg transition-colors">
            Apply Suggestion
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Anomaly Card ─────────────────────────────────────────────────────────────

function AnomalyCard({ scenario, onApplySuggestion }) {
  const [state, setState] = useState('idle') // idle | loading | done
  const [analysis, setAnalysis] = useState(null)
  const sev = SEVERITY[scenario.severity]

  async function handleAnalyze() {
    setState('loading')
    const result = await analyzeAnomaly(scenario)
    setAnalysis(result)
    setState('done')
  }

  return (
    <div className={`bg-white rounded-xl border ${state === 'done' ? 'border-gray-200' : 'border-gray-200'} overflow-hidden`}>
      {/* Header */}
      <div className="px-6 py-4 flex items-start gap-4">
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${sev.bg} ${sev.text}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${sev.dot}`} />
              {sev.label}
            </span>
            <span className="text-xs text-gray-400">{timeAgo(scenario.detectedAt)}</span>
          </div>
          <p className="text-base font-semibold text-gray-900">{scenario.title}</p>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className={`px-2 py-0.5 rounded-full font-medium ${PSP_COLORS[scenario.psp] ?? 'bg-gray-100 text-gray-600'}`}>
              {pspName(scenario.psp)}
            </span>
            <span>·</span>
            <span>{scenario.region}</span>
            <span>·</span>
            <span className="italic">{scenario.summary}</span>
          </div>
        </div>

        {state === 'idle' && (
          <button onClick={handleAnalyze}
            className="shrink-0 px-4 py-2 bg-[#635bff] hover:bg-[#4f46e5] text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap">
            Get AI Analysis
          </button>
        )}
        {state === 'loading' && (
          <div className="shrink-0 flex items-center gap-2 px-4 py-2 text-xs text-gray-400">
            <svg className="animate-spin h-4 w-4 text-[#635bff]" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Analyzing…
          </div>
        )}
      </div>

      {/* Expanded analysis */}
      {state === 'done' && analysis && (
        <div className="fade-in border-t border-gray-100">
          {/* Explanation */}
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">What Happened</p>
            <p className="text-sm text-gray-700 leading-relaxed">{analysis.explanation}</p>
          </div>

          {/* Impact */}
          <div className="px-6 py-4 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Impact</p>
            <div className="flex gap-6 flex-wrap">
              <div>
                <p className="text-xs text-gray-400">Revenue at Risk</p>
                <p className="text-lg font-bold text-gray-900 mt-0.5">{analysis.impact.revenueAtRisk}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Affected Volume</p>
                <p className="text-lg font-bold text-gray-900 mt-0.5">{analysis.impact.affectedVolume}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Timeframe</p>
                <p className="text-lg font-bold text-gray-900 mt-0.5">{analysis.impact.timeframe}</p>
              </div>
            </div>
          </div>

          {/* Suggestions */}
          <div className="px-6 py-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Suggested Actions</p>
            <div className="space-y-3">
              {analysis.suggestions.map(sug => (
                <SuggestionCard key={sug.id} suggestion={sug} onApply={onApplySuggestion} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Anomalies({ setRules, onNavigate }) {
  function handleApplySuggestion(ruleTemplate) {
    const rule = { ...ruleTemplate, id: `rule_${Date.now()}` }
    setRules(prev => [...prev, rule].sort((a, b) => a.priority - b.priority))
    onNavigate('rules')
  }

  return (
    <div className="space-y-4 max-w-4xl">
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-gray-900">Routing Anomalies</h2>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium text-[#635bff] border border-[#635bff]/25" style={{ background: 'linear-gradient(to right, rgba(99,91,255,0.07), rgba(139,92,246,0.07))' }}>
              ✦ Powered by AI
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">AI-powered analysis of payment performance issues</p>
        </div>
        <span className="text-xs font-medium text-gray-400">{ANOMALY_SCENARIOS.length} detected</span>
      </div>

      {ANOMALY_SCENARIOS.map(scenario => (
        <AnomalyCard key={scenario.id} scenario={scenario} onApplySuggestion={handleApplySuggestion} />
      ))}
    </div>
  )
}
