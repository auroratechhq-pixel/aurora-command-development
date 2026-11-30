'use client'

import { create } from 'zustand'

export type Portal = 'owner' | 'intake' | 'technician' | 'admin' | 'pricing'
export type Plan = 'Blueprint' | 'Sentinel' | 'Command'
export type JobStatus = 'incoming' | 'accepted' | 'en_route' | 'resolved'
export type JobPriority = 'critical' | 'high' | 'medium'

export const CURRENT_BUSINESS_ID = 'biz-cape-town'

export type Business = {
  id: string
  name: string
  plan: Plan
  tradeSpecialties: string[]
  status: 'active' | 'trial'
  assessmentCount: number
}

export type Technician = {
  id: string
  businessId: string
  name: string
  trade: string
  status: 'on_duty' | 'on_job' | 'off_duty'
}

export type Invoice = {
  id: string
  businessId: string
  amountZar: number
  status: 'draft' | 'sent' | 'paid' | 'overdue'
  createdAt: number
}

export type Job = {
  id: string
  businessId: string
  customer: string
  phone: string
  address: string
  trade: string
  issue: string
  description: string
  priority: JobPriority
  status: JobStatus
  assessment: string
  score: number
  technician: string
  createdAt: number
  photoUrl?: string
}

const currentTime = Date.now()

const seedBusinesses: Business[] = [
  { id: CURRENT_BUSINESS_ID, name: 'Cape Town Nightworks', plan: 'Command', tradeSpecialties: ['Plumbing', 'HVAC', 'Electrical', 'Locksmith'], status: 'active', assessmentCount: 1284 },
  { id: 'biz-alveria', name: 'Alveria Plumbing', plan: 'Sentinel', tradeSpecialties: ['Plumbing'], status: 'active', assessmentCount: 311 },
  { id: 'biz-durban', name: 'Durban HVAC', plan: 'Sentinel', tradeSpecialties: ['HVAC'], status: 'active', assessmentCount: 625 },
  { id: 'biz-joburg', name: 'Joburg Lock & Key', plan: 'Blueprint', tradeSpecialties: ['Locksmith'], status: 'trial', assessmentCount: 621 },
]

const seedTechnicians: Technician[] = [
  { id: 'tech-sipho', businessId: CURRENT_BUSINESS_ID, name: 'Sipho Mbeki', trade: 'Plumbing', status: 'on_job' },
  { id: 'tech-anele', businessId: CURRENT_BUSINESS_ID, name: 'Anele Dube', trade: 'Plumbing', status: 'on_duty' },
  { id: 'tech-nadia', businessId: CURRENT_BUSINESS_ID, name: 'Nadia Jacobs', trade: 'HVAC', status: 'on_duty' },
  { id: 'tech-thabo', businessId: CURRENT_BUSINESS_ID, name: 'Thabo Ndlovu', trade: 'Locksmith', status: 'on_duty' },
  { id: 'tech-lebo', businessId: CURRENT_BUSINESS_ID, name: 'Lebo Dlamini', trade: 'Electrical', status: 'on_duty' },
  { id: 'tech-zola', businessId: 'biz-alveria', name: 'Zola Mthembu', trade: 'Plumbing', status: 'on_duty' },
  { id: 'tech-siya', businessId: 'biz-durban', name: 'Siya Khumalo', trade: 'HVAC', status: 'on_duty' },
  { id: 'tech-omar', businessId: 'biz-durban', name: 'Omar Naidoo', trade: 'HVAC', status: 'on_duty' },
  { id: 'tech-ayesha', businessId: 'biz-joburg', name: 'Ayesha Khan', trade: 'Locksmith', status: 'off_duty' },
]

const seedJobs: Job[] = [
  { id: 'AC-1042', businessId: CURRENT_BUSINESS_ID, customer: 'Mia Petersen', phone: '+27 82 111 2301', address: '14 Kloof Street, Gardens, Cape Town', trade: 'Plumbing', issue: 'Burst geyser', description: 'Water is coming through the ceiling near the hot-water cylinder.', priority: 'critical', status: 'en_route', assessment: 'Active water pooling detected. Isolate the mains and geyser supply, protect nearby electrical points, and inspect the copper inlet and pressure valve on arrival.', score: 9, technician: 'Sipho Mbeki', createdAt: currentTime - 8 * 60_000, photoUrl: '/burst-geyser-demo.png' },
  { id: 'AC-1041', businessId: CURRENT_BUSINESS_ID, customer: 'Daniel Mokoena', phone: '+27 82 111 2302', address: '82 Main Road, Green Point, Cape Town', trade: 'HVAC', issue: 'AC unit not cooling', description: 'The unit is running but no cold air is coming through.', priority: 'high', status: 'accepted', assessment: 'Cooling failure reported while the compressor is running. Check the air filter and condenser airflow first, then inspect for evaporator icing and confirm refrigerant pressure before considering a regas.', score: 7, technician: 'Nadia Jacobs', createdAt: currentTime - 19 * 60_000 },
  { id: 'AC-1040', businessId: CURRENT_BUSINESS_ID, customer: 'Emily van der Merwe', phone: '+27 82 111 2303', address: '6 Bree Street, Cape Town CBD', trade: 'Locksmith', issue: 'Locked out of house', description: 'Keys are inside and the front door is locked.', priority: 'medium', status: 'incoming', assessment: 'Standard cylinder lock described with no visible damage or security risk. Confirm proof of occupancy on arrival, inspect the cylinder and attempt non-destructive entry before considering a drill.', score: 4, technician: 'Unassigned', createdAt: currentTime - 34 * 60_000 },
  { id: 'AC-1039', businessId: CURRENT_BUSINESS_ID, customer: 'Peter Molefe', phone: '+27 82 111 2304', address: '29 Jan Smuts Avenue, Rosebank, Johannesburg', trade: 'Electrical', issue: 'DB board tripping', description: 'Power cuts when the kitchen appliances are switched on.', priority: 'critical', status: 'en_route', assessment: 'Repeated trips under kitchen load suggest an overloaded or faulty circuit. Keep the affected circuit isolated, check for heat or damage at the breaker, and test appliances individually before restoring power.', score: 8, technician: 'Lebo Dlamini', createdAt: currentTime - 52 * 60_000 },
  { id: 'AC-1038', businessId: 'biz-alveria', customer: 'Nolwazi Cele', phone: '+27 82 215 4321', address: '48 Main Road, Claremont, Cape Town', trade: 'Plumbing', issue: 'Burst pipe under sink', description: 'A pipe has split and water is spreading across the kitchen floor.', priority: 'critical', status: 'accepted', assessment: 'Pressurized water leak under the kitchen sink. Shut off the local isolation valve, protect cabinetry, then replace the damaged flexi connector and test for pressure loss.', score: 9, technician: 'Zola Mthembu', createdAt: currentTime - 12 * 60_000 },
  { id: 'AC-1037', businessId: 'biz-durban', customer: 'Jared Pillay', phone: '+27 82 314 6022', address: '17 Florida Road, Morningside, Durban', trade: 'HVAC', issue: 'Commercial AC failure', description: 'The office unit stopped cooling during business hours.', priority: 'high', status: 'en_route', assessment: 'Commercial cooling loss may affect multiple occupants. Check the condenser feed, compressor protection and return-air temperature; confirm safe temporary ventilation while diagnosing.', score: 7, technician: 'Siya Khumalo', createdAt: currentTime - 23 * 60_000 },
  { id: 'AC-1036', businessId: 'biz-joburg', customer: 'Kabelo Dube', phone: '+27 82 653 2008', address: '9 4th Avenue, Parkhurst, Johannesburg', trade: 'Locksmith', issue: 'Gate lock jammed', description: 'The electric gate is stuck and the key will not turn.', priority: 'medium', status: 'incoming', assessment: 'Mechanical resistance at the gate cylinder may be caused by alignment or debris. Check gate load and keyway condition before applying lubricant or replacing the cylinder.', score: 5, technician: 'Unassigned', createdAt: currentTime - 41 * 60_000 },
]

const seedInvoices: Invoice[] = [
  { id: 'INV-318', businessId: CURRENT_BUSINESS_ID, amountZar: 2850, status: 'sent', createdAt: currentTime - 24 * 60 * 60_000 },
  { id: 'INV-317', businessId: CURRENT_BUSINESS_ID, amountZar: 1650, status: 'paid', createdAt: currentTime - 6 * 24 * 60 * 60_000 },
  { id: 'INV-316', businessId: 'biz-alveria', amountZar: 4200, status: 'overdue', createdAt: currentTime - 20 * 24 * 60 * 60_000 },
  { id: 'INV-315', businessId: 'biz-durban', amountZar: 3100, status: 'sent', createdAt: currentTime - 2 * 24 * 60 * 60_000 },
]

export type IntakeSubmission = Pick<Job, 'customer' | 'phone' | 'address' | 'trade' | 'issue' | 'description' | 'photoUrl'>

type CommandState = {
  activePortal: Portal
  businesses: Business[]
  technicians: Technician[]
  jobs: Job[]
  invoices: Invoice[]
  setPortal: (portal: Portal) => void
  addJob: (input: IntakeSubmission) => Job
  addLiveCall: () => Job
  setJobStatus: (id: string, status: JobStatus, technicianName?: string) => void
  dispatchJob: (id: string) => boolean
}

const randomJobId = () => `AC-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`

function scoreDescription(description: string) {
  const text = description.toLowerCase()
  return /water|flood|fire|smoke|sparks|structural|burst|electrical burning/.test(text) ? 9 : /locked|cooling|geyser|power|leak|air.?con/.test(text) ? 7 : 5
}

export const useCommandStore = create<CommandState>((set, get) => ({
  activePortal: 'owner',
  businesses: seedBusinesses,
  technicians: seedTechnicians,
  jobs: seedJobs,
  invoices: seedInvoices,
  setPortal: (activePortal) => set({ activePortal }),
  addJob: (input) => {
    const score = scoreDescription(input.description)
    const job: Job = {
      ...input,
      id: randomJobId(),
      businessId: CURRENT_BUSINESS_ID,
      priority: score >= 8 ? 'critical' : score >= 6 ? 'high' : 'medium',
      status: 'incoming',
      assessment: score >= 8 ? 'Urgent damage indicators detected. Keep the affected area safe and dispatch a matching specialist for immediate on-site assessment.' : score >= 6 ? 'Service disruption identified. Check the reported equipment and complete the recommended trade-specific safety checks.' : 'Routine service request. Confirm the reported details and schedule the next available specialist.',
      score,
      technician: 'Unassigned',
      createdAt: Date.now(),
    }
    set((state) => ({ jobs: [job, ...state.jobs] }))
    return job
  },
  addLiveCall: () => {
    const calls = [
      { customer: 'Ari Naidoo', phone: '+27 82 777 1041', address: '22 Kloof Nek Road, Cape Town', trade: 'Plumbing', issue: 'Hot-water pipe leak', description: 'Water is leaking from the hot-water connection and spreading across the floor.', score: 9, assessment: 'Active hot-water leak reported. Shut off the local supply, check the geyser isolation valve and bring copper fittings for a same-visit repair.' },
      { customer: 'Lerato Maseko', phone: '+27 82 777 1042', address: '5 Regent Road, Sea Point, Cape Town', trade: 'Electrical', issue: 'Burning smell at DB board', description: 'A burning smell is coming from the distribution board and the lights are flickering.', score: 10, assessment: 'Potential overheating at the distribution board. Keep occupants clear, isolate the main switch only if safe, and inspect for heat damage before restoring power.' },
      { customer: 'Theo Daniels', phone: '+27 82 777 1043', address: '31 Long Street, Cape Town CBD', trade: 'Locksmith', issue: 'Office door lock jammed', description: 'The office cylinder is jammed and the team cannot secure the premises.', score: 6, assessment: 'Commercial lockout with a security impact. Verify access authorization, inspect the cylinder and use non-destructive entry where practical.' },
      { customer: 'Fatima Ismail', phone: '+27 82 777 1044', address: '9 High Level Road, Green Point, Cape Town', trade: 'HVAC', issue: 'Bedroom AC stopped cooling', description: 'The bedroom air conditioner is blowing warm air and making a rattling sound.', score: 7, assessment: 'Cooling loss with an unusual mechanical noise. Check the indoor fan and filter, then inspect the condenser and compressor protection before any regas.' },
    ]
    const call = calls[Math.floor(Math.random() * calls.length)]
    const job: Job = {
      ...call,
      id: randomJobId(),
      businessId: CURRENT_BUSINESS_ID,
      priority: call.score >= 8 ? 'critical' : call.score >= 6 ? 'high' : 'medium',
      status: 'incoming',
      technician: 'Unassigned',
      createdAt: Date.now(),
    }
    set((state) => ({ jobs: [job, ...state.jobs] }))
    return job
  },
  setJobStatus: (id, status, technicianName) => {
    const job = get().jobs.find((item) => item.id === id)
    if (!job) return
    const technician = technicianName ?? (status === 'accepted' && job.technician === 'Unassigned'
      ? get().technicians.find((item) => item.businessId === job.businessId && item.trade === job.trade && item.status === 'on_duty')?.name ?? 'Unassigned'
      : job.technician)
    set((state) => ({
      jobs: state.jobs.map((item) => item.id === id ? { ...item, status, technician } : item),
      technicians: state.technicians.map((item) => item.name === technician
        ? { ...item, status: status === 'resolved' ? 'on_duty' : status === 'accepted' || status === 'en_route' ? 'on_job' : item.status }
        : item),
    }))
  },
  dispatchJob: (id) => {
    const job = get().jobs.find((item) => item.id === id && item.status === 'incoming')
    if (!job) return false
    const technician = get().technicians.find((item) => item.businessId === job.businessId && item.trade === job.trade && item.status === 'on_duty')
    if (!technician) return false
    get().setJobStatus(job.id, 'accepted', technician.name)
    return true
  },
}))
