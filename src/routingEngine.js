// routingEngine.js — evaluates transactions against routing rules

function evalCondition(tx, { field, operator, value }) {
  const v = tx[field]
  switch (operator) {
    case 'equals':             return v === value
    case 'in':                 return (Array.isArray(value) ? value : [value]).includes(v)
    case 'greaterThan':        return v > value
    case 'greaterThanOrEqual': return v >= value
    case 'lessThan':           return v < value
    case 'lessThanOrEqual':    return v <= value
    default:                   return false
  }
}

// Returns { matchedRule, targetPsp, estimatedAuthRate }
// matchedRule is null when no rule matches (fell to default Stripe)
export function routeTransaction(transaction, rules, psps) {
  const active = [...rules]
    .filter(r => r.isActive)
    .sort((a, b) => a.priority - b.priority)

  for (const rule of active) {
    if (rule.conditions.every(c => evalCondition(transaction, c))) {
      const psp = psps.find(p => p.id === rule.targetPsp) ?? psps[0]
      return { matchedRule: rule, targetPsp: psp, estimatedAuthRate: psp.avgAuthRate }
    }
  }

  const defaultPsp = psps.find(p => p.id === 'stripe') ?? psps[0]
  return { matchedRule: null, targetPsp: defaultPsp, estimatedAuthRate: defaultPsp.avgAuthRate }
}
