'use client'

import { useState, type FormEvent } from 'react'
import { ArrowRight, Check, ImagePlus, ShieldCheck, Sparkles } from 'lucide-react'
import { Panel } from './shared'
import { useCommandStore } from './store'

export function IntakePortal() {
  const addJob = useCommandStore((state) => state.addJob)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ issue: string; score: number; trade: string; recommendation: string } | null>(null)
  const [photoName, setPhotoName] = useState('')
  const [photoUrl, setPhotoUrl] = useState<string | undefined>()
  const [form, setForm] = useState({ customer: '', phone: '', address: '', trade: 'Plumbing', issue: '', description: '' })

  function update(field: keyof typeof form, value: string) { setForm((current) => ({ ...current, [field]: value })) }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setResult(null)
    window.setTimeout(() => {
      const job = addJob({ ...form, photoUrl })
      const recommendation = job.trade === 'Plumbing' ? (/geyser/i.test(job.issue) ? 'Geyser · copper piping · isolation valve' : 'Plumbing tools · leak detection kit') : job.trade === 'HVAC' ? 'HVAC technician · regas equipment · compressor diagnostics' : job.trade === 'Electrical' ? 'Electrician · circuit tester · breaker kit' : job.trade === 'Locksmith' ? 'Locksmith · cylinder pick set · non-destructive entry' : `${job.trade} specialist · on-site assessment`
      setResult({ issue: job.issue, score: job.score, trade: job.trade, recommendation })
      setLoading(false)
    }, 2000)
  }

  return <>
    <div className="content-header"><div><p className="eyebrow">Public portal · Cape Town Nightworks</p><h1>Customer intake</h1><p>Capture the essentials. Aurora will assess urgency and prepare the right trade response.</p></div><span className="secure-label"><ShieldCheck size={14} />Secure intake</span></div>
    <div className="intake-layout">
      <Panel className="form-panel">
        <div className="form-intro"><span className="step-number">01</span><div><h2>Tell us what happened</h2><p>Our night desk is here to help, 24/7.</p></div></div>
        {loading ? <div className="loading-state" role="status"><span className="spinner" /><span>AI is analyzing damage...</span></div> : <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <Field label="Your name" required id="customer-name"><input id="customer-name" autoComplete="name" required placeholder="e.g. Mia Petersen" value={form.customer} onChange={(event) => update('customer', event.target.value)} /></Field>
            <Field label="Phone number" required id="customer-phone"><input id="customer-phone" autoComplete="tel" type="tel" required placeholder="+27 82 000 0000" value={form.phone} onChange={(event) => update('phone', event.target.value)} /></Field>
            <Field label="Service needed" required id="service-needed"><select id="service-needed" value={form.trade} onChange={(event) => update('trade', event.target.value)}><option>Plumbing</option><option>Electrical</option><option>HVAC</option><option>Locksmith</option><option>General</option><option>Roofing</option><option>Appliance repair</option></select></Field>
            <Field label="Issue type" required id="issue-type"><input id="issue-type" required placeholder="e.g. Burst geyser" value={form.issue} onChange={(event) => update('issue', event.target.value)} /></Field>
            <Field label="Service address" required full id="service-address"><input id="service-address" autoComplete="street-address" required placeholder="Street address, suburb, city" value={form.address} onChange={(event) => update('address', event.target.value)} /></Field>
            <Field label="Describe the issue" required full id="issue-description"><textarea id="issue-description" required placeholder="What happened? Is anyone at immediate risk?" value={form.description} onChange={(event) => update('description', event.target.value)} /></Field>
            <Field label="Add a photo (optional)" full><label className="upload-box"><ImagePlus size={17} /><span>{photoName || 'Choose a photo of the issue'}</span><input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; setPhotoName(file?.name ?? ''); setPhotoUrl(file ? URL.createObjectURL(file) : undefined) }} /></label></Field>
          </div>
          <div className="form-actions"><span className="form-hint">Your details are shared only with your assigned service team.</span><button className="button-primary" type="submit">Assess and log job <ArrowRight size={14} /></button></div>
        </form>}
      </Panel>
      <aside className="intake-aside"><Panel className="reassurance-card"><span className="reassurance-icon"><ShieldCheck size={19} /></span><h3>Help is on the way</h3><p>A real person is monitoring every request. Urgent issues are prioritized for the next available specialist.</p><div className="reassurance-hours"><span className="availability" />Night desk online · 24/7</div></Panel>
        {result && <Panel className="result-card" aria-live="polite"><div className="result-head"><span className="result-spark"><Sparkles size={16} /></span><div><h3>Assessment complete</h3><p>Initial AI triage · simulated result</p></div><span className="score-circle">{result.score}<small>/10</small></span></div><div className="result-details"><div><small>Identified issue</small><p>{result.issue}</p></div><div><small>Recommended parts / skills</small><p>{result.recommendation}</p></div></div><div className="success-banner"><Check size={15} />Your emergency has been logged. A technician will be assigned shortly.</div></Panel>}
      </aside>
    </div>
  </>
}

function Field({ label, required, full, id, children }: { label: string; required?: boolean; full?: boolean; id?: string; children: React.ReactNode }) {
  return <div className={`form-field ${full ? 'full' : ''}`}><label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>{children}</div>
}
