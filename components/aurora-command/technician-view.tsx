'use client'

import Image from 'next/image'
import { ArrowUpRight, Check, Clock3, MapPin, Navigation, Phone, ShieldCheck, Sparkles, Wrench } from 'lucide-react'
import { JobRow, Panel, PriorityTag, RelativeTime, StatusPill } from './shared'
import { CURRENT_BUSINESS_ID, useCommandStore } from './store'

export function TechnicianView() {
  const jobs = useCommandStore((state) => state.jobs)
  const setJobStatus = useCommandStore((state) => state.setJobStatus)
  const visibleJobs = jobs.filter((job) => job.status !== 'resolved' && job.businessId === CURRENT_BUSINESS_ID && (job.technician === 'Sipho Mbeki' || (job.technician === 'Unassigned' && job.trade === 'Plumbing')))
  return <>
    <div className="content-header"><div><p className="eyebrow">Technician portal · Mobile-ready</p><h1>Your dispatch board</h1><p>Hi Sipho, here are the jobs assigned to your trade.</p></div><span className="duty-indicator"><span className="availability" />On duty</span></div>
    <div className="tech-overview"><Panel className="tech-summary"><span className="summary-label">Your specialty</span><div className="trade-line"><span className="trade-mark">P</span><strong>Plumbing</strong><span className="summary-separator" />Cape Town</div><div className="summary-foot"><span><Clock3 size={13} />Average arrival: 22 min</span><span><ShieldCheck size={13} />Verified network technician</span></div></Panel><Panel className="sla-summary"><span className="summary-label">Tonight&apos;s SLA</span><strong>92%</strong><span className="sla-caption">Jobs within response target</span><div className="sla-meter"><span /></div></Panel></div>
    <div className="tech-section-heading"><div><h2>Assigned jobs</h2><p>{visibleJobs.length} active {visibleJobs.length === 1 ? 'dispatch' : 'dispatches'} for your network</p></div><span className="live-indicator">Live updates</span></div>
    <div className="assigned-jobs">{visibleJobs.map((job) => <Panel key={job.id} className={`tech-job-card ${job.priority === 'critical' ? 'critical-card' : ''}`}>
      <div className="tech-card-top"><div className="tech-card-title"><span className={`trade-mark trade-${job.trade.toLowerCase()}`}>{job.trade.slice(0, 1)}</span><div><h3>{job.issue}</h3><span className="job-id">{job.id} · {job.trade}</span></div></div><div className="tech-job-tags"><PriorityTag priority={job.priority} /><StatusPill status={job.status} /><RelativeTime timestamp={job.createdAt} /></div></div>
      {job.photoUrl && <figure className="job-photo"><Image src={job.photoUrl} alt={`Customer-provided photo showing ${job.issue.toLowerCase()}`} width={800} height={450} unoptimized /><figcaption><Sparkles size={11} />Photo evidence · AI triage reference</figcaption></figure>}
      <p className="tech-customer"><strong>{job.customer}</strong><span>{job.phone}</span></p>
      <div className="tech-job-address"><MapPin size={15} /><span>{job.address}</span></div>
      <div className="tech-ai"><Sparkles size={14} /><span><strong>Aurora assessment · {job.score}/10</strong><br />{job.assessment}</span></div>
      <div className="tech-actions">{job.status === 'incoming' && <button className="button-primary" onClick={() => setJobStatus(job.id, 'accepted')}><Check size={14} />Accept job</button>}{job.status === 'accepted' && <button className="button-primary" onClick={() => setJobStatus(job.id, 'en_route')}><Navigation size={14} />Start drive</button>}<a className="button-secondary" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.address)}`} target="_blank" rel="noreferrer"><MapPin size={14} />Open maps <ArrowUpRight size={12} /></a>{job.status === 'en_route' && <button className="button-quiet" onClick={() => setJobStatus(job.id, 'resolved')}><Check size={14} />Mark resolved</button>}</div>
    </Panel>)}</div>
    <Panel className="tech-empty-note"><Wrench size={15} /><span>Only jobs matching your <strong>Plumbing</strong> specialty are highlighted for this technician.</span><button aria-label="Call dispatch"><Phone size={14} /></button></Panel>
  </>
}
