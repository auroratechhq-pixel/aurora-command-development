'use client'

import { useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowDownRight, ArrowRight, ArrowUpRight, BriefcaseBusiness, CalendarDays, Check, Clock3, Headset, Plus, Radio, ShieldCheck, Sparkles, Users, Wrench, X } from 'lucide-react'
import { JobRow, Panel, PriorityTag, RelativeTime, StatusPill } from './shared'
import { CURRENT_BUSINESS_ID, useCommandStore, type Job } from './store'

export function OwnerDashboard({ onNavigate, searchQuery = '' }: { onNavigate: (view: 'intake' | 'technician' | 'admin' | 'pricing') => void; searchQuery?: string }) {
  const jobs = useCommandStore((state) => state.jobs)
  const businesses = useCommandStore((state) => state.businesses)
  const technicians = useCommandStore((state) => state.technicians)
  const addLiveCall = useCommandStore((state) => state.addLiveCall)
  const dispatchJob = useCommandStore((state) => state.dispatchJob)
  const [reviewJobId, setReviewJobId] = useState<string | null>(null)
  const [liveCallNotice, setLiveCallNotice] = useState('')
  const reduceMotion = useReducedMotion()
  const business = businesses.find((item) => item.id === CURRENT_BUSINESS_ID)
  const currentJobs = jobs.filter((job) => job.businessId === CURRENT_BUSINESS_ID)
  const incoming = currentJobs.filter((job) => job.status === 'incoming').length
  const onDuty = technicians.filter((tech) => tech.businessId === CURRENT_BUSINESS_ID && tech.status === 'on_duty').length
  const teamSize = technicians.filter((tech) => tech.businessId === CURRENT_BUSINESS_ID).length
  const providers = technicians.filter((tech) => tech.businessId === CURRENT_BUSINESS_ID)
  const visibleJobs = currentJobs.filter((job) => [job.customer, job.issue, job.trade, job.address, job.id].some((value) => value.toLowerCase().includes(searchQuery.trim().toLowerCase())))
  const reviewJob = jobs.find((job) => job.id === reviewJobId)
  const assignedProvider = reviewJob && reviewJob.technician !== 'Unassigned' ? technicians.find((tech) => tech.name === reviewJob.technician) : undefined
  const matchingProvider = reviewJob && technicians.find((tech) => tech.businessId === reviewJob.businessId && tech.trade === reviewJob.trade && tech.status === 'on_duty')

  function simulateLiveCall() {
    const job = addLiveCall()
    setLiveCallNotice(`${job.issue} · ${job.customer}`)
    window.setTimeout(() => setLiveCallNotice(''), 5000)
  }

  return <>
    <section className="welcome-banner">
      <div className="banner-copy"><p className="eyebrow">LIVE DESK · 24/7 RESPONSE NETWORK</p><h1>Welcome back, {business?.name ?? 'your business'}</h1><p>Your network is ready. Here&apos;s what&apos;s happening across the desk.</p>{liveCallNotice && <p className="live-call-notice" role="status"><span className="availability" />New call logged: <strong>{liveCallNotice}</strong> · Just now</p>}</div>
      <div className="banner-actions"><button className="button-secondary" onClick={() => onNavigate('technician')}><Users size={14} />View team</button><button className="button-secondary simulate-call-button" onClick={simulateLiveCall}><Radio size={14} />Simulate Call</button><button className="button-primary" onClick={() => onNavigate('intake')}><Plus size={14} />Log a job</button></div>
    </section>

    <section className="metric-grid" aria-label="Business performance">
      <Metric icon={<BriefcaseBusiness size={15} />} label="Incoming jobs" value={String(incoming).padStart(2, '0')} trend="Live queue" foot="Needs a matching technician" />
      <Metric icon={<Users size={15} />} label="Technicians on duty" value={String(onDuty).padStart(2, '0')} trend={`${onDuty} available`} foot={`${teamSize} technicians in your team`} />
      <Metric icon={<Clock3 size={15} />} label="Avg. response time" value="18m" trend="−4 min" foot="Last 30 days · target 25m" />
    </section>

    <section className="action-row" aria-label="Quick actions">
      <ActionCard icon={<Headset size={17} />} title="Customer intake" detail="Capture an after-hours call" onClick={() => onNavigate('intake')} />
      <ActionCard icon={<Wrench size={17} />} title="Technician view" detail="Open the mobile job board" onClick={() => onNavigate('technician')} />
      <ActionCard icon={<ShieldCheck size={17} />} title="Jarvis command" detail="Review network intelligence" onClick={() => onNavigate('admin')} />
    </section>

    <section className="dashboard-grid">
      <Panel>
        <div className="panel-head"><div className="panel-title"><h2>Live job feed</h2><span className="live-indicator">Live</span></div><button className="button-quiet" onClick={() => onNavigate('intake')}><Plus size={13} />New job</button></div>
        <div className="job-list">{visibleJobs.length ? <AnimatePresence initial={false}>{visibleJobs.slice(0, 5).map((job) => <motion.div key={job.id} className="job-entry" layout initial={reduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -10 }} transition={{ duration: reduceMotion ? 0 : .28, ease: 'easeOut' }}><JobRow job={job} onReview={(selectedJob) => setReviewJobId(selectedJob.id)} /></motion.div>)}</AnimatePresence> : <p className="empty-search">No jobs match “{searchQuery}”. Try a customer, issue, trade or job ID.</p>}</div>
        <div className="panel-footer"><button onClick={() => onNavigate('technician')}>View all jobs <ArrowRight size={13} /></button></div>
      </Panel>
      <Panel className="network-panel">
        <div className="panel-head"><div className="panel-title"><h2>Network availability</h2></div><button className="icon-button" aria-label="Schedule"><CalendarDays size={14} /></button></div>
        <div className="network-summary"><span>On duty right now</span><strong>{String(onDuty).padStart(2, '0')} <small>/ {teamSize} technicians</small></strong><small><span className="availability" /> Network health: strong</small></div>
        <div className="provider-list">{providers.map((provider) => <Provider key={provider.id} initials={initials(provider.name)} name={provider.name} trade={`${provider.trade} · Cape Town`} color={provider.trade === 'HVAC' ? 'purple' : provider.trade === 'Locksmith' ? 'orange' : ''} status={provider.status} />)}</div>
        <div className="panel-footer"><button onClick={() => onNavigate('technician')}>Manage technicians <ArrowRight size={13} /></button></div>
      </Panel>
    </section>
    <section className="insight-strip"><span className="insight-icon"><ArrowDownRight size={14} /></span><span><strong>After-hours response is improving.</strong> Jobs accepted in under 20 minutes are up 18% this month.</span><button onClick={() => onNavigate('admin')}>See insights <ArrowUpRight size={13} /></button></section>

    <AnimatePresence>{reviewJob && <motion.div className="review-overlay" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduceMotion ? undefined : { opacity: 0 }} transition={{ duration: reduceMotion ? 0 : .2 }}><button className="review-backdrop" aria-label="Close job review" onClick={() => setReviewJobId(null)} /><motion.aside className="review-drawer" role="dialog" aria-modal="true" aria-labelledby="review-title" initial={reduceMotion ? false : { x: '100%' }} animate={{ x: 0 }} exit={reduceMotion ? undefined : { x: '100%' }} transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 280, damping: 30 }}>
      <div className="review-drawer-head"><div><p className="eyebrow">AI triage · {reviewJob.id}</p><h2 id="review-title">{reviewJob.issue}</h2></div><button className="icon-button" aria-label="Close review" onClick={() => setReviewJobId(null)}><X size={15} /></button></div>
      <div className="review-job-tags"><PriorityTag priority={reviewJob.priority} /><StatusPill status={reviewJob.status} /><RelativeTime timestamp={reviewJob.createdAt} /></div>
      <div className="review-customer"><span className="review-avatar">{initials(reviewJob.customer)}</span><div><strong>{reviewJob.customer}</strong><a href={`tel:${reviewJob.phone}`}>{reviewJob.phone}</a></div></div>
      <div className="review-detail"><small>Service location</small><p>{reviewJob.address}</p></div>
      <div className="review-detail"><small>Trade specialty</small><p>{reviewJob.trade}</p></div>
      <div className="review-detail"><small>Customer description</small><p>{reviewJob.description}</p></div>
      <div className="diagnosis-card"><span className="diagnosis-heading"><Sparkles size={14} />AI diagnosis <strong>{reviewJob.score}/10</strong></span><p>{reviewJob.assessment}</p></div>
      {reviewJob.photoUrl && <div className="review-evidence"><Image src={reviewJob.photoUrl} alt={`Evidence for ${reviewJob.issue}`} width={800} height={400} unoptimized /><span>Photo evidence attached</span></div>}
      <div className="dispatch-match"><span className={`availability ${assignedProvider ? 'busy' : matchingProvider ? '' : 'offline'}`} /><span>{assignedProvider ? `${assignedProvider.name} · ${assignedProvider.trade} · assigned` : matchingProvider ? `${matchingProvider.name} · ${matchingProvider.trade} · available` : `No ${reviewJob.trade} technician is available right now`}</span></div>
      {reviewJob.status === 'incoming' ? <button className="button-primary dispatch-button" disabled={!matchingProvider} onClick={() => { if (dispatchJob(reviewJob.id)) setReviewJobId(null) }}><Check size={14} />Dispatch Technician</button> : <button className="button-secondary dispatch-button" disabled>{reviewJob.technician === 'Unassigned' ? 'Already in progress' : `Assigned to ${reviewJob.technician}`}</button>}
    </motion.aside></motion.div>}</AnimatePresence>
  </>
}

function initials(name: string) {
  return name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function Metric({ icon, label, value, trend, foot }: { icon: React.ReactNode; label: string; value: string; trend: string; foot: string }) {
  return <article className="metric-card"><div className="metric-top"><span>{label}</span><span className="metric-icon">{icon}</span></div><div className="metric-value"><strong>{value}</strong><span className="metric-change">{trend}</span></div><div className="metric-foot">{foot}</div></article>
}

function ActionCard({ icon, title, detail, onClick }: { icon: React.ReactNode; title: string; detail: string; onClick: () => void }) {
  return <button className="action-card" onClick={onClick}><span className="action-icon">{icon}</span><span><strong>{title}</strong><small>{detail}</small></span><ArrowUpRight className="action-arrow" size={14} /></button>
}

function Provider({ initials: providerInitials, name, trade, color = '', status }: { initials: string; name: string; trade: string; color?: string; status: 'on_duty' | 'on_job' | 'off_duty' }) {
  const label = status === 'on_duty' ? 'Available' : status === 'on_job' ? 'On a job' : 'Off duty'
  return <div className="provider-row"><span className={`provider-avatar ${color}`}>{providerInitials}</span><span className="provider-info"><strong>{name}</strong><small>{trade}</small></span><span className={`availability ${status === 'on_job' ? 'busy' : status === 'off_duty' ? 'offline' : ''}`} title={label} /></div>
}
