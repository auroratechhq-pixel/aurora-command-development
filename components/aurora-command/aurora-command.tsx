'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Activity, Bell, Bot, BriefcaseBusiness, ChevronDown, CircleDollarSign, Headset, LayoutDashboard, Menu, Search, ShieldCheck, Users, Wrench, X } from 'lucide-react'
import { AdminPortal } from './admin-portal'
import { IntakePortal } from './intake-portal'
import { OwnerDashboard } from './owner-dashboard'
import { Pricing } from './pricing'
import { TechnicianView } from './technician-view'
import { useCommandStore, type Portal } from './store'

const navItems: { label: string; icon: typeof LayoutDashboard; portal: Portal }[] = [
  { label: 'Overview', icon: LayoutDashboard, portal: 'owner' },
  { label: 'Customer intake', icon: Headset, portal: 'intake' },
  { label: 'Technician view', icon: Wrench, portal: 'technician' },
  { label: 'Super admin', icon: Bot, portal: 'admin' },
  { label: 'Pricing', icon: CircleDollarSign, portal: 'pricing' },
]
const titles: Record<Portal, string> = { owner: 'Overview', intake: 'Customer intake', technician: 'Technician view', admin: 'Super admin', pricing: 'Plans & pricing' }

export function AuroraCommand() {
  const activePortal = useCommandStore((state) => state.activePortal)
  const setPortal = useCommandStore((state) => state.setPortal)
  const jobs = useCommandStore((state) => state.jobs)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [notificationOpen, setNotificationOpen] = useState(false)
  const urgentJobs = jobs.filter((job) => job.priority === 'critical' && job.status !== 'resolved').length

  function navigate(portal: Portal) {
    setPortal(portal)
    setMobileOpen(false)
  }

  return <div className="app-shell">
    {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`} aria-label="Main navigation">
      <div className="brand"><span className="brand-mark"><Image className="brand-mark-image" src="/aurora-technologies-logo.jpeg" alt="" aria-hidden="true" width={120} height={120} priority /></span><span className="brand-copy"><span className="brand-name">Aurora Command</span><small className="brand-subtitle">Aurora Technologies</small></span>{mobileOpen && <button className="mobile-close icon-button" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X size={16} /></button>}</div>
      <button className="workspace-switch" onClick={() => navigate('owner')}><span className="workspace-avatar">CN</span><span><strong>Cape Town Nightworks</strong><small>Command plan</small></span><ChevronDown size={13} /></button>
      <p className="side-label">Workspace</p><nav className="side-nav">{navItems.map(({ label, icon: Icon, portal }) => <button key={portal} className={`nav-item ${activePortal === portal ? 'active' : ''}`} onClick={() => navigate(portal)}><Icon size={16} /><span>{label}</span>{portal === 'owner' && urgentJobs > 0 && <span className="nav-count">{urgentJobs}</span>}</button>)}</nav>
      <div className="sidebar-spacer" />
      <div className="plan-card"><span className="plan-label">Command plan</span><p>All trades. Unlimited techs. One calm night desk.</p><button onClick={() => navigate('pricing')}>Manage plan <span>→</span></button></div>
      <div className="profile"><span className="profile-avatar">AM</span><span className="profile-copy"><strong>Alex Morgan</strong><span>Business owner</span></span><ChevronDown size={13} /></div>
    </aside>

    <div className="main-area">
      <header className="topbar"><button className="mobile-menu icon-button" aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMobileOpen((open) => !open)}>{mobileOpen ? <X size={16} /> : <Menu size={16} />}</button><div className="breadcrumb"><span>Workspace</span><span>/</span><b>{titles[activePortal]}</b></div>
        <div className="top-actions"><label className="search-box"><Search size={14} /><input placeholder="Search jobs..." aria-label="Search jobs and customers" value={query} onChange={(event) => { const value = event.target.value; setQuery(value); if (value) setPortal('owner') }} /><span className="key-hint">⌘ K</span></label><div className="notification-wrap"><button className="icon-button" aria-label="Notifications" onClick={() => setNotificationOpen((open) => !open)}><Bell size={15} />{urgentJobs > 0 && <span className="notification-dot" />}</button>{notificationOpen && <div className="notification-popover"><strong>Night desk alerts</strong><p>{urgentJobs ? `${urgentJobs} critical jobs need attention.` : 'You’re all caught up.'}</p><button onClick={() => { navigate('owner'); setNotificationOpen(false) }}>Review live jobs <ChevronDown size={12} /></button></div>}</div><label className="role-label"><span className="sr-only">Switch portal</span><select className="role-select" value={activePortal} onChange={(event) => navigate(event.target.value as Portal)}>{navItems.map((item) => <option key={item.portal} value={item.portal}>{item.label === 'Overview' ? 'Business owner' : item.label}</option>)}</select><Users size={13} className="role-icon" /></label></div>
      </header>
      <main className={`page-content page-${activePortal}`}>
        {activePortal === 'owner' && <OwnerDashboard onNavigate={navigate} searchQuery={query} />}
        {activePortal === 'intake' && <IntakePortal />}
        {activePortal === 'technician' && <TechnicianView />}
        {activePortal === 'admin' && <AdminPortal />}
        {activePortal === 'pricing' && <Pricing />}
      </main>
      <footer className="app-footer"><span><Activity size={12} />All systems operational</span><span>Aurora Command <i>·</i> Pilot environment</span><button onClick={() => navigate('admin')}><ShieldCheck size={12} />Platform status</button></footer>
    </div>
  </div>
}
