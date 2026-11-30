'use client'

import { useState } from 'react'
import { Check, Sparkles } from 'lucide-react'

const plans = [
  { name: 'Blueprint', price: 'R499', description: 'A sharper night desk for solo tradespeople.', features: ['After-hours customer intake', 'Central job timeline', 'One technician seat', 'Email support'] },
  { name: 'Sentinel', price: 'R1,499', description: 'AI triage and dispatch for a growing field team.', features: ['Everything in Blueprint', 'Up to 5 technician seats', 'AI voice & photo assessment', 'Priority dispatch alerts', 'Response-time analytics'], featured: true },
  { name: 'Command', price: 'R2,499', description: 'Full operational clarity across every trade.', features: ['Everything in Sentinel', 'Unlimited technician seats', 'Multi-trade support', 'Super Admin Jarvis', 'Advanced network analytics'] },
]

export function Pricing() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
  return <>
    <div className="content-header"><div><p className="eyebrow">Plans for the night shift</p><h1>Clear pricing. Calm nights.</h1><p>One system for intake, triage and getting the right person on the road.</p></div><span className="billing-label">Billed monthly · ZAR</span></div>
    <div className="pricing-grid">{plans.map((plan) => <article key={plan.name} className={`price-card ${plan.featured ? 'featured' : ''}`}>{plan.featured && <span className="popular-label"><Sparkles size={11} />Most popular</span>}<h3>{plan.name}</h3><p className="price-desc">{plan.description}</p><div className="price"><strong>{plan.price}</strong><span>/ month</span></div><ul>{plan.features.map((feature) => <li key={feature}><Check size={13} />{feature}</li>)}</ul><button className={plan.featured ? 'button-primary' : 'button-secondary'} aria-pressed={selectedPlan === plan.name} onClick={() => setSelectedPlan(plan.name)}>{selectedPlan === plan.name ? 'Selected · ' + plan.name : plan.name === 'Command' ? 'Select Command' : 'Choose ' + plan.name}</button></article>)}</div>
    <p className="price-note">{selectedPlan ? `${selectedPlan} selected for review. This demo does not change billing or start a subscription.` : 'All plans are in South African Rand. Payment processing and automated invoicing can be connected as your business grows.'}</p>
  </>
}
