'use client'

import { useState, type FormEvent } from 'react'
import { ArrowRight, ArrowUpRight, Bot, Building2, Check, CircleDollarSign, Clock3, Send, ShieldCheck, Sparkles, Users } from 'lucide-react'
import { JobRow, Panel } from './shared'
import { useCommandStore } from './store'

type Message = { id: number; role: 'jarvis' | 'user'; text: string }

export function AdminPortal() {
  const jobs = useCommandStore((state) => state.jobs)
  const setJobStatus = useCommandStore((state) => state.setJobStatus)
  const [prompt, setPrompt] = useState('')
  const [approvalJobId, setApprovalJobId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: 'jarvis', text: 'Morning, Alex. I’m watching 3 pilot businesses tonight. Ask me about dispatch volume, response times, or revenue.' },
  ])
  const criticalCount = jobs.filter((job) => job.priority === 'critical' && job.status !== 'resolved').length
  const activeCount = jobs.filter((job) => job.status !== 'resolved').length

  function answerFor(text: string) {
    const lowered = text.toLowerCase()
    if (lowered.includes('today') || lowered.includes('jobs') || lowered.includes('emergency')) return `Across the pilot, ${activeCount} active emergency jobs are on the board. ${criticalCount} are critical and need close attention.`
    if (lowered.includes('business') || lowered.includes('client')) return 'There are 3 pilot businesses across 4 service trades. Cape Town Nightworks is on Command; Northline Electrical is on Sentinel.'
    if (lowered.includes('revenue') || lowered.includes('mrr')) return 'Pilot MRR is R4,497 across active subscriptions. The Command tier contributes the largest share.'
    return 'I can summarize the pilot jobs, businesses, and subscription metrics. I will always ask before initiating a dispatch.'
  }

  function sendMessage(event?: FormEvent<HTMLFormElement>, text = prompt) {
    event?.preventDefault()
    if (!text.trim()) return
    const request = text.trim()
    const needsApproval = /dispatch|send.*technician|assign.*technician/i.test(request)
    const wantsCritical = /critical|urgent/i.test(request)
    const candidate = needsApproval ? jobs.find((job) => job.status === 'incoming' && (!wantsCritical || job.priority === 'critical')) : undefined
    const reply = needsApproval
      ? candidate
        ? `I can prepare a dispatch for ${candidate.issue} (${candidate.id}, ${candidate.priority}). I’ll wait for your approval before assigning a technician.`
        : wantsCritical
          ? 'There are no unassigned critical jobs in the queue right now. I have not dispatched anyone.'
          : 'There are no unassigned jobs in the queue right now. I have not dispatched anyone.'
      : answerFor(request)
    setMessages((current) => [...current, { id: Date.now(), role: 'user', text: request }, { id: Date.now() + 1, role: 'jarvis', text: reply }])
    setApprovalJobId(candidate?.id ?? null)
    setPrompt('')
  }

  function approveDispatch() {
    const candidate = jobs.find((job) => job.id === approvalJobId && job.status === 'incoming')
    if (candidate) setJobStatus(candidate.id, 'accepted')
    setApprovalJobId(null)
    setMessages((current) => [...current, { id: Date.now(), role: 'jarvis', text: candidate ? `Dispatch approved. ${candidate.issue} (${candidate.id}) is now assigned for follow-up.` : 'That job is no longer unassigned. No dispatch was made.' }])
  }

  return <>
    <div className="content-header"><div><p className="eyebrow">Founder workspace · Cross-business view</p><h1>Super Admin</h1><p>A live pulse on the Aurora pilot network.</p></div><span className="secure-label"><ShieldCheck size={14} />Platform operations</span></div>
    <div className="admin-grid"><div>
      <section className="admin-metrics" aria-label="Platform metrics">
        <AdminMetric icon={<CircleDollarSign size={15} />} label="Pilot MRR" value="R4,497" foot="+14.2% this month" />
        <AdminMetric icon={<Sparkles size={15} />} label="AI assessments" value="2,841" foot="+326 this week" />
        <AdminMetric icon={<Building2 size={15} />} label="Client businesses" value="03" foot="Across 4 service trades" />
        <AdminMetric icon={<Clock3 size={15} />} label="Avg. response" value="18 min" foot="7 min faster this month" />
      </section>
      <Panel>
        <div className="panel-head"><div className="panel-title"><h2>Network pulse</h2><span className="live-indicator">Live</span></div><button className="button-quiet">Last 24 hours <ArrowRight size={12} /></button></div>
        <div className="network-table"><div className="network-table-head"><span>Business</span><span>Plan</span><span>Live jobs</span><span>AI assessments</span></div>
          <BusinessRow initials="CN" name="Cape Town Nightworks" trade="Plumbing · HVAC · Electrical · Locksmith" plan="Command" jobs="04" assessments="1,284" />
          <BusinessRow initials="NE" name="Northline Electrical" trade="Electrical" plan="Sentinel" jobs="01" assessments="936" />
          <BusinessRow initials="JL" name="Joburg Lock & Key" trade="Locksmith" plan="Blueprint" jobs="02" assessments="621" />
        </div>
      </Panel>
      <Panel className="global-jobs"><div className="panel-head"><div className="panel-title"><h2>Latest network activity</h2></div><span className="subtle-count">{activeCount} open</span></div><div className="job-list">{jobs.slice(0, 3).map((job) => <JobRow key={job.id} job={job} compact />)}</div><div className="panel-footer"><button>View network activity <ArrowRight size={13} /></button></div></Panel>
    </div>
    <Panel className="jarvis-panel"><div className="jarvis-header"><span className="jarvis-orb"><Bot size={17} /></span><span><strong>Jarvis</strong><small>Network intelligence · Human approval enabled</small></span><span className="availability" /></div>
      <div className="jarvis-body" aria-live="polite">{messages.map((message) => <div key={message.id} className={`jarvis-message ${message.role === 'user' ? 'user-message' : ''}`}>{message.role === 'jarvis' && <strong>JARVIS · </strong>}{message.text}</div>)}
        {approvalJobId && <div className="approval-card"><p><strong>Approval required</strong><br />Assign {jobs.find((job) => job.id === approvalJobId)?.issue} to an available matching technician?</p><div className="approval-actions"><button className="approve-button" onClick={approveDispatch}><Check size={12} />Approve dispatch</button><button className="deny-button" onClick={() => setApprovalJobId(null)}>Not now</button></div></div>}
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
