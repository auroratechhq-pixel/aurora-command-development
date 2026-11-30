'use client'

import { ArrowDownRight, ArrowRight, ArrowUpRight, BriefcaseBusiness, CalendarDays, Clock3, Headset, Plus, ShieldCheck, Users, Wrench } from 'lucide-react'
import { JobRow, Panel } from './shared'
import { useCommandStore } from './store'

export function OwnerDashboard({ onNavigate, searchQuery = '' }: { onNavigate: (view: 'intake' | 'technician' | 'admin' | 'pricing') => void; searchQuery?: string }) {
  const jobs = useCommandStore((state) => state.jobs)
  const incoming = jobs.filter((job) => job.status === 'incoming').length
  const visibleJobs = jobs.filter((job) => [job.customer, job.issue, job.trade, job.address, job.id].some((value) => value.toLowerCase().includes(searchQuery.trim().toLowerCase())))
  return <>
    <section className="welcome-banner">
      <div className="banner-copy"><p className="eyebrow">Tuesday, 18 November · Night desk is live</p><h1>Welcome back, Cape Town Nightworks</h1><p>Your network is ready. Here&apos;s what&apos;s happening across the desk.</p></div>
      <div className="banner-actions"><button className="button-secondary" onClick={() => onNavigate('technician')}><Users size={14} />View team</button><button className="button-primary" onClick={() => onNavigate('intake')}><Plus size={14} />Log a job</button></div>
    </section>

    <section className="metric-grid" aria-label="Business performance">
      <Metric icon={<BriefcaseBusiness size={15} />} label="Incoming jobs" value={String(incoming).padStart(2, '0')} trend="+12.8%" foot="vs. previous 7 days" />
      <Metric icon={<Users size={15} />} label="Technicians on duty" value="08" trend="6 available" foot="Across 4 service trades" />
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
        <div className="job-list">{visibleJobs.length ? visibleJobs.slice(0, 4).map((job) => <JobRow key={job.id} job={job} />) : <p className="empty-search">No jobs match “{searchQuery}”. Try a customer, issue, trade or job ID.</p>}</div>
        <div className="panel-footer"><button onClick={() => onNavigate('technician')}>View all jobs <ArrowRight size={13} /></button></div>
      </Panel>
      <Panel className="network-panel">
        <div className="panel-head"><div className="panel-title"><h2>Network availability</h2></div><button className="icon-button" aria-label="Schedule"><CalendarDays size={14} /></button></div>
        <div className="network-summary"><span>On duty right now</span><strong>08 <small>/ 12 technicians</small></strong><small><span className="availability" /> Network health: strong</small></div>
        <div className="provider-list">
          <Provider initials="SM" name="Sipho Mbeki" trade="Plumbing · Cape Town" status="busy" />
          <Provider initials="NJ" name="Nadia Jacobs" trade="HVAC · Atlantic Seaboard" color="purple" />
          <Provider initials="TN" name="Thabo Ndlovu" trade="Locksmith · City Bowl" color="orange" />
          <Provider initials="LD" name="Lebo Dlamini" trade="Electrical · Southern Suburbs" />
        </div>
        <div className="panel-footer"><button onClick={() => onNavigate('technician')}>Manage technicians <ArrowRight size={13} /></button></div>
      </Panel>
    </section>
    <section className="insight-strip"><span className="insight-icon"><ArrowDownRight size={14} /></span><span><strong>After-hours response is improving.</strong> Jobs accepted in under 20 minutes are up 18% this month.</span><button onClick={() => onNavigate('admin')}>See insights <ArrowUpRight size={13} /></button></section>
  </>
}

function Metric({ icon, label, value, trend, foot }: { icon: React.ReactNode; label: string; value: string; trend: string; foot: string }) {
  return <article className="metric-card"><div className="metric-top"><span>{label}</span><span className="metric-icon">{icon}</span></div><div className="metric-value"><strong>{value}</strong><span className="metric-change">{trend}</span></div><div className="metric-foot">{foot}</div></article>
}

function ActionCard({ icon, title, detail, onClick }: { icon: React.ReactNode; title: string; detail: string; onClick: () => void }) {
  return <button className="action-card" onClick={onClick}><span className="action-icon">{icon}</span><span><strong>{title}</strong><small>{detail}</small></span><ArrowUpRight className="action-arrow" size={14} /></button>
}

function Provider({ initials, name, trade, color = '', status }: { initials: string; name: string; trade: string; color?: string; status?: string }) {
  return <div className="provider-row"><span className={`provider-avatar ${color}`}>{initials}</span><span className="provider-info"><strong>{name}</strong><small>{trade}</small></span><span className={`availability ${status ?? ''}`} title={status === 'busy' ? 'On a job' : 'Available'} /></div>
}
