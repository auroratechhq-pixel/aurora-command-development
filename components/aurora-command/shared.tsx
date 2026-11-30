'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { ArrowUpRight, Check, Clock3, MapPin, Sparkles } from 'lucide-react'
import type { Job } from './store'

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}>{children}</section>
}

export function SectionHeading({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: ReactNode }) {
  return <div className="section-heading"><div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2>{title}</h2></div>{action}</div>
}

export function RelativeTime({ timestamp }: { timestamp: number }) {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    const update = () => setNow(Date.now())
    update()
    const timer = window.setInterval(update, 15_000)
    return () => window.clearInterval(timer)
  }, [])

  const seconds = now === null ? 0 : Math.max(0, Math.floor((now - timestamp) / 1000))
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(seconds / 3600)
  const days = Math.floor(seconds / 86_400)
  const label = now === null || seconds < 60 ? 'Just now' : seconds < 3600 ? `${minutes} ${minutes === 1 ? 'min' : 'mins'} ago` : seconds < 86_400 ? `${hours} ${hours === 1 ? 'hr' : 'hrs'} ago` : `${days} ${days === 1 ? 'day' : 'days'} ago`
  return <time className="elapsed" dateTime={now === null ? undefined : new Date(timestamp).toISOString()} aria-label={label} title="Relative to now"><Clock3 size={12} />{label}</time>
}

export function StatusPill({ status }: { status: Job['status'] }) {
  const label = status.replace('_', ' ')
  return <span className={`status-pill status-${status}`}><span className="status-dot" />{label}</span>
}

export function PriorityTag({ priority }: { priority: Job['priority'] }) {
  return <span className={`priority-tag priority-${priority}`}>{priority}</span>
}

export function JobRow({ job, compact = false, onReview }: { job: Job; compact?: boolean; onReview?: (job: Job) => void }) {
  return <article className={`job-row ${compact ? 'job-row-compact' : ''}`}>
    <div className={`trade-mark trade-${job.trade.toLowerCase()}`}>{job.trade.slice(0, 1)}</div>
    <div className="job-main">
      <div className="job-title-line"><h3>{job.issue}</h3><PriorityTag priority={job.priority} /></div>
      <p className="job-customer">{job.customer} <span>·</span> {job.trade}</p>
      <p className="job-address"><MapPin size={12} />{job.address}</p>
      {!compact && <div className="ai-note"><Sparkles size={13} /><span>{job.assessment}</span></div>}
    </div>
    <div className="job-meta"><StatusPill status={job.status} /><RelativeTime timestamp={job.createdAt} />{!compact && <span className="assigned">{job.technician}</span>}</div>
    {!compact && (onReview ? <button className="review-button" onClick={() => onReview(job)} aria-label={`Review ${job.issue} job`}><span>Review</span><ArrowUpRight size={14} /></button> : <button className="icon-button row-open" aria-label={`Open ${job.id}`}><ArrowUpRight size={16} /></button>)}
  </article>
}

export function MiniAvatar({ initials, color = 'cyan' }: { initials: string; color?: string }) {
  return <span className={`mini-avatar avatar-${color}`}>{initials}</span>
}

export function CheckMark() {
  return <span className="check-mark"><Check size={12} /></span>
}
