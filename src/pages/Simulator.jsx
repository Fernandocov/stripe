import { useMemo, useState } from 'react'
import { PSPS, TRANSACTIONS } from '../mockData'
import { routeTransaction } from '../routingEngine'

const PSP_COLORS = {
  stripe:    'bg-violet-100 text-violet-700',
  adyen:     'bg-blue-100 text-blue-700',
  checkout:  'bg-teal-100 text-teal-700',
  braintree: 'bg-orange-100 text-orange-700',
  worldpay:  'bg-gray-100 text-gray-600',
}

const CARD_COLORS = {
  visa:       'bg-blue-50 text-blue-600',
  mastercard: 'bg-red-50 text-red-600',
  amex:       'bg-indigo-50 text-indigo-600',
  discover:   'bg-orange-50 text-orange-600',
}

const EMPTY_SINGLE = { amount: 1000, currency: 'USD', cardType: 'visa', geography: 'US', riskScore: 20 }

function authStyle(rate) {
  if (rate > 0.9)  return { dot: 'bg-green-500',  text: 'text-green-700' }
  if (rate >= 0.8) return { dot: 'bg-yellow-400', text: 'text-yellow-700' }
  return               { dot: 'bg-red-500',    text: 'text-red-700' }
}

function StatCard({ label, value, sub }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 px-5 py-4">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )
}

function PspBadge({ pspId }) {
  const psp = PSPS.find(p => p.id === pspId)
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${PSP_COLORS[pspId] ?? 'bg-gray-100 text-gray-600'}`}>
      {psp?.name ?? pspId}
    </span>
  )
}

// ─── Single Transaction Tester ────────────────────────────────────────────────

function SingleTester({ rules }) {
  const [tx, setTx] = useState(EMPTY_SINGLE)

  const result = useMemo(() => {
    return routeTransaction({ ...tx, riskScore: tx.riskScore / 100 }, rules, PSPS)
  }, [tx, rules])

  const style = authStyle(result.estimatedAuthRate)

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-900">Test a Transaction</h2>
        <p className="text-xs text-gray-400 mt-0.5">See which rule fires for any transaction — updates instantly</p>
      </div>

      <div className="px-6 py-4 space-y-4">
        {/* Inputs row */}
        <div className="flex flex-wrap gap-3">
          <div className="flex gap-1.5">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Amount</label>
              <input type="number" min={0} value={tx.amount}
                onChange={e => setTx(t => ({ ...t, amount: Number(e.target.value) }))}
                className="w-28 px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#635bff]/30 focus:border-[#635bff]" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Currency</label>
              <select value={tx.currency} onChange={e => setTx(t => ({ ...t, currency: e.target.value }))}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#635bff]/30 focus:border-[#635bff] bg-white">
                {['USD','EUR','GBP','AUD','CAD'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Card Type</label>
            <select value={tx.cardType} onChange={e => setTx(t => ({ ...t, cardType: e.target.value }))}
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#635bff]/30 focus:border-[#635bff] bg-white">
              {['visa','mastercard','amex','discover'].map(c => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Geography</label>
            <select value={tx.geography} onChange={e => setTx(t => ({ ...t, geography: e.target.value }))}
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#635bff]/30 focus:border-[#635bff] bg-white">
              {['US','EU','UK','LATAM','APAC','CA','AU'].map(g => <option key={g}>{g}</option>)}
            </select>
          </div>

          <div className="min-w-[140px]">
            <label className="block text-xs text-gray-400 mb-1">
              Risk Score <span className="font-semibold text-gray-600">{tx.riskScore}</span>
            </label>
            <input type="range" min={0} max={100} value={tx.riskScore}
              onChange={e => setTx(t => ({ ...t, riskScore: Number(e.target.value) }))}
              className="w-full accent-[#635bff] mt-1" />
          </div>
        </div>

        {/* Instant result */}
        <div className="flex items-center gap-3 py-3 px-4 bg-gray-50 rounded-lg border border-gray-100">
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${style.dot}`} />
          <span className="text-sm text-gray-500">Routed to</span>
          <PspBadge pspId={result.targetPsp.id} />
          <span className="text-sm text-gray-400">via</span>
          <span className="text-sm font-medium text-gray-700">
            {result.matchedRule ? `"${result.matchedRule.name}"` : 'Default (no rule matched)'}
          </span>
          <span className="ml-auto text-sm font-semibold text-gray-500">
            Est. auth: <span className={style.text}>{(result.estimatedAuthRate * 100).toFixed(1)}%</span>
          </span>
        </div>
      </div>
    </div>
  )
}

// ─── Simulation Results Table ─────────────────────────────────────────────────

function ResultsTable({ results }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-900">Simulation Results</h2>
        <p className="text-xs text-gray-400 mt-0.5">{results.length} transactions processed</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-gray-400 uppercase tracking-wide border-b border-gray-100">
              <th className="px-5 py-3 text-left font-medium">TXN ID</th>
              <th className="px-4 py-3 text-left font-medium">Amount</th>
              <th className="px-4 py-3 text-left font-medium">Card</th>
              <th className="px-4 py-3 text-left font-medium">Geo</th>
              <th className="px-4 py-3 text-left font-medium">Risk</th>
              <th className="px-4 py-3 text-left font-medium">Matched Rule</th>
              <th className="px-4 py-3 text-left font-medium">Routed To</th>
              <th className="px-4 py-3 text-left font-medium">Auth Rate</th>
              <th className="px-4 py-3 text-center font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {results.map(({ tx, matchedRule, targetPsp, estimatedAuthRate }) => {
              const style = authStyle(estimatedAuthRate)
              return (
                <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs text-gray-400">{tx.id}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {tx.currency} {tx.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${CARD_COLORS[tx.cardType] ?? 'bg-gray-100 text-gray-600'}`}>
                      {tx.cardType.charAt(0).toUpperCase() + tx.cardType.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{tx.geography}</td>
                  <td className="px-4 py-3 text-gray-600">{Math.round(tx.riskScore * 100)}</td>
                  <td className="px-4 py-3 max-w-[180px]">
                    {matchedRule
                      ? <span className="text-gray-900 truncate block" title={matchedRule.name}>{matchedRule.name}</span>
                      : <span className="text-gray-400 italic">No match — Default</span>
                    }
                  </td>
                  <td className="px-4 py-3"><PspBadge pspId={targetPsp.id} /></td>
                  <td className={`px-4 py-3 font-semibold ${style.text}`}>
                    {(estimatedAuthRate * 100).toFixed(1)}%
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-block w-2.5 h-2.5 rounded-full ${style.dot}`} title={`${(estimatedAuthRate*100).toFixed(1)}%`} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Simulator({ rules, onSimulationRun }) {
  const [results, setResults] = useState(null)

  function runSimulation() {
    const out = TRANSACTIONS.map(tx => ({
      tx,
      ...routeTransaction(tx, rules, PSPS),
    }))
    setResults(out)
    onSimulationRun?.(out)
  }

  const stats = useMemo(() => {
    if (!results) return null
    const total    = results.length
    const routed   = results.filter(r => r.matchedRule !== null).length
    const avgAuth  = results.reduce((s, r) => s + r.estimatedAuthRate, 0) / total
    return { total, routed, defaulted: total - routed, avgAuth }
  }, [results])

  return (
    <div className="space-y-5">
      <SingleTester rules={rules} />

      {/* Stats + Run button */}
      <div key={stats ? 'has-stats' : 'no-stats'} className="fade-in flex items-center gap-4">
        {stats ? (
          <>
            <StatCard label="Total" value={stats.total} />
            <StatCard label="Via Rules" value={stats.routed} sub={`${Math.round(stats.routed/stats.total*100)}% of traffic`} />
            <StatCard label="Default" value={stats.defaulted} sub="fell through to Stripe" />
            <StatCard label="Avg Auth Rate" value={`${(stats.avgAuth * 100).toFixed(1)}%`} />
            <button onClick={runSimulation}
              className="ml-auto shrink-0 px-5 py-2 text-sm font-medium text-[#635bff] border border-[#635bff] rounded-lg hover:bg-[#635bff]/5 transition-colors">
              Re-run
            </button>
          </>
        ) : (
          <button onClick={runSimulation}
            className="px-6 py-2.5 bg-[#635bff] hover:bg-[#4f46e5] text-white text-sm font-medium rounded-lg transition-colors">
            Run Simulation
          </button>
        )}
      </div>

      {results && <div className="fade-in"><ResultsTable results={results} /></div>}
    </div>
  )
}
