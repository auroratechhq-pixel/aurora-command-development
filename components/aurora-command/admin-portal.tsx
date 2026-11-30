'use client'

import { useState, type FormEvent } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Bot, Building2, Check, CircleDollarSign, Clock3, Send, ShieldCheck, Sparkles, Users } from 'lucide-react'
import { JobRow, Panel } from './shared'
import { useCommandStore, type Business } from './store'

type Message = { id: number; role: 'jarvis' | 'user'; text: string }

export function AdminPortal() {
  const jobs = useCommandStore((state) => state.jobs)
  const businesses = useCommandStore((state) => state.businesses)
  const technicians = useCommandStore((state) => state.technicians)
  const invoices = useCommandStore((state) => state.invoices)
  const dispatchJob = useCommandStore((state) => state.dispatchJob)
  const [prompt, setPrompt] = useState('')
  const [approvalJobId, setApprovalJobId] = useState<string | null>(null)
  const reduceMotion = useReducedMotion()
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: 'jarvis', text: `Morning, Alex. I’m watching ${businesses.length} pilot businesses tonight. Ask me about dispatch volume, response times, or revenue.` },
  ])
  const criticalCount = jobs.filter((job) => job.priority === 'critical' && job.status !== 'resolved').length
  const activeCount = jobs.filter((job) => job.status !== 'resolved').length
  const activeBusinesses = businesses.filter((business) => business.status === 'active')
  const dayStart = new Date(Date.now())
  dayStart.setHours(0, 0, 0, 0)
  const jobsToday = jobs.filter((job) => job.createdAt >= dayStart.getTime()).length
  const monthlyPrice: Record<Business['plan'], number> = { Blueprint: 499, Sentinel: 1499, Command: 2499 }
  const monthlyRevenue = activeBusinesses.reduce((total, business) => total + monthlyPrice[business.plan], 0)
  const totalAssessments = businesses.reduce((total, business) => total + business.assessmentCount, 0)

  function answerFor(text: string) {
    const lowered = text.toLowerCase()
    if (lowered.includes('today')) return `${jobsToday} emergency jobs have been logged today across the pilot network. ${activeCount} remain open, including ${criticalCount} critical.`
    if (lowered.includes('jobs') || lowered.includes('emergency')) return `Across the pilot, ${activeCount} active emergency jobs are on the board. ${criticalCount} are critical and need close attention.`
    if (lowered.includes('business') || lowered.includes('client')) return `There are ${businesses.length} pilot businesses across ${new Set(businesses.flatMap((business) => business.tradeSpecialties)).size} service trades: ${businesses.map((business) => business.name).join(', ')}.`
    if (lowered.includes('revenue') || lowered.includes('mrr')) return `Pilot MRR is R${monthlyRevenue.toLocaleString('en-ZA')} across active subscriptions. The Command tier contributes the largest share.`
    return 'I can summarize the pilot jobs, businesses, and subscription metrics. I will always ask before initiating a dispatch.'
  }

  function sendMessage(event?: FormEvent<HTMLFormElement>, text = prompt) {
    event?.preventDefault()
    if (!text.trim()) return
    const request = text.trim()
    const needsApproval = /dispatch|send.*technician|assign.*technician/i.test(request)
    const wantsCritical = /critical|urgent/i.test(request)
    const candidate = needsApproval ? jobs.find((job) => job.status === 'incoming' && (!wantsCritical || job.priority === 'critical') && technicians.some((tech) => tech.businessId === job.businessId && tech.trade === job.trade && tech.status === 'on_duty')) : undefined
    const reply = needsApproval
      ? candidate
        ? `I can prepare a dispatch for ${candidate.issue} (${candidate.id}, ${candidate.priority}). I’ll wait for your approval before assigning a technician.`
        : wantsCritical
          ? 'There are no unassigned critical jobs with a matching technician available right now. I have not dispatched anyone.'
          : 'There are no unassigned jobs with a matching technician available right now. I have not dispatched anyone.'
      : answerFor(request)
    setMessages((current) => [...current, { id: Date.now(), role: 'user', text: request }, { id: Date.now() + 1, role: 'jarvis', text: reply }])
    setApprovalJobId(candidate?.id ?? null)
    setPrompt('')
  }

  function approveDispatch() {
    const candidate = jobs.find((job) => job.id === approvalJobId && job.status === 'incoming')
    const dispatched = candidate ? dispatchJob(candidate.id) : false
    setApprovalJobId(null)
    setMessages((current) => [...current, { id: Date.now(), role: 'jarvis', text: dispatched && candidate ? `Dispatch approved. ${candidate.issue} (${candidate.id}) has been assigned to a matching technician.` : 'That job is no longer available with a matching technician. No dispatch was made.' }])
  }

  return <>
    <div className="content-header"><div><p className="eyebrow">Founder workspace · Cross-business view</p><h1>Super Admin</h1><p>A live pulse on the Aurora pilot network.</p></div><span className="secure-label"><ShieldCheck size={14} />Platform operations</span></div>
    <div className="admin-grid"><div>
      <section className="admin-metrics" aria-label="Platform metrics">
        <AdminMetric icon={<CircleDollarSign size={15} />} label="Pilot MRR" value={`R${monthlyRevenue.toLocaleString('en-ZA')}`} foot="From active subscriptions" />
        <AdminMetric icon={<Sparkles size={15} />} label="AI assessments" value={totalAssessments.toLocaleString('en-ZA')} foot="Across the pilot network" />
        <AdminMetric icon={<Building2 size={15} />} label="Client businesses" value={String(businesses.length).padStart(2, '0')} foot={`${activeBusinesses.length} active · ${businesses.length - activeBusinesses.length} trial`} />
        <AdminMetric icon={<Clock3 size={15} />} label="Avg. response" value="18 min" foot="7 min faster this month" />
      </section>
      <Panel>
        <div className="panel-head"><div className="panel-title"><h2>Network pulse</h2><span className="live-indicator">Live</span></div><button className="button-quiet">Last 24 hours <ArrowRight size={12} /></button></div>
        <div className="network-table"><div className="network-table-head"><span>Business</span><span>Plan</span><span>Live jobs</span><span>AI assessments</span></div>
          {businesses.map((business) => <BusinessRow key={business.id} initials={business.name.split(' ').map((word) => word[0]).slice(0, 2).join('')} name={business.name} trade={business.tradeSpecialties.join(' · ')} plan={business.plan} jobs={String(jobs.filter((job) => job.businessId === business.id && job.status !== 'resolved').length).padStart(2, '0')} assessments={business.assessmentCount.toLocaleString('en-ZA')} />)}
        </div>
      </Panel>
      <Panel className="global-jobs"><div className="panel-head"><div className="panel-title"><span><h2>Latest network activity</h2><small className="network-invoice-count">{invoices.length} pilot invoices</small></span></div><span className="subtle-count">{activeCount} open</span></div><div className="job-list">{jobs.slice(0, 3).map((job) => <JobRow key={job.id} job={job} compact />)}</div><div className="panel-footer"><button>View network activity <ArrowRight size={13} /></button></div></Panel>
    </div>
    <Panel className="jarvis-panel"><div className="jarvis-header"><span className="jarvis-orb"><Bot size={17} /></span><span><strong>Jarvis</strong><small>Network intelligence · Human approval enabled</small></span><span className="availability" /></div>
      <div className="jarvis-body" aria-live="polite">{messages.map((message) => <div key={message.id} className={`jarvis-message ${message.role === 'user' ? 'user-message' : ''}`}>{message.role === 'jarvis' && <strong>JARVIS · </strong>}{message.text}</div>)}
        {approvalJobId && <div className="approval-card"><p><strong>Approval required</strong><br />Assign {jobs.find((job) => job.id === approvalJobId)?.issue} to an available matching technician?</p><div className="approval-actions"><motion.button className="authorize-button" onClick={approveDispatch} animate={reduceMotion ? undefined : { scale: [1, 1.025, 1] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}><Check size={13} />AUTHORIZE DISPATCH</motion.button><button className="deny-button" onClick={() => setApprovalJobId(null)}>Not now</button></div></div>}
        <div className="jarvis-suggestions"><button onClick={() => sendMessage(undefined, 'How many emergency jobs happened today?')}>Jobs today</button><button onClick={() => sendMessage(undefined, 'Summarize the businesses')}>Pilot businesses</button><button onClick={() => sendMessage(undefined, 'What is the MRR?')}>MRR summary</button></div>
      </div>
      <form className="jarvis-input" onSubmit={(event) => sendMessage(event)}><input aria-label="Ask Jarvis" placeholder="Ask about the pilot network..." value={prompt} onChange={(event) => setPrompt(event.target.value)} /><button type="submit" aria-label="Send message"><Send size={14} /></button></form>
      <div className="jarvis-footnote"><ShieldCheck size={11} />Jarvis never dispatches without your approval.</div>
    </Panel></div>
  </>
}

function AdminMetric({ icon, label, value, foot }: { icon: React.ReactNode; label: string; value: string; foot: string }) {
  return <article className="admin-metric"><div className="metric-top"><small>{label}</small><span className="metric-icon">{icon}</span></div><strong>{value}</strong><span>{foot}</span></article>
}

function BusinessRow({ initials, name, trade, plan, jobs, assessments }: { initials: string; name: string; trade: string; plan: string; jobs: string; assessments: string }) {
  return <div className="network-table-row"><div className="business-cell"><span className="workspace-avatar">{initials}</span><span><strong>{name}</strong><small>{trade}</small></span></div><span className={`tier-badge tier-${plan.toLowerCase()}`}>{plan}</span><strong className="table-number">{jobs}</strong><span className="assessment-number"><Users size={12} />{assessments}</span><button className="icon-button" aria-label={`Open ${name}`}><ArrowUpRight size={14} /></button></div>
}
