import { create } from 'zustand'

export type Portal = 'owner' | 'intake' | 'technician' | 'admin' | 'pricing'

export type Job = {
  id: string
  customer: string
  phone: string
  address: string
  trade: string
  issue: string
  priority: 'critical' | 'high' | 'medium'
  status: 'incoming' | 'accepted' | 'en_route' | 'resolved'
  assessment: string
  score: number
  technician: string
  elapsed: string
  photoUrl?: string
}

const seedJobs: Job[] = [
  { id: 'AC-1042', customer: 'Mia Petersen', phone: '+27 82 111 2301', address: '14 Kloof Street, Gardens, Cape Town', trade: 'Plumbing', issue: 'Burst geyser', priority: 'critical', status: 'en_route', assessment: 'Active water pooling. Isolate mains and geyser supply before arrival.', score: 9, technician: 'Sipho Mbeki', elapsed: '08 min', photoUrl: '/burst-geyser-demo.png' },
  { id: 'AC-1041', customer: 'Daniel Mokoena', phone: '+27 82 111 2302', address: '82 Main Road, Green Point', trade: 'HVAC', issue: 'AC unit not cooling', priority: 'high', status: 'accepted', assessment: 'Compressor may be frozen. Check airflow and regas requirements.', score: 7, technician: 'Nadia Jacobs', elapsed: '19 min' },
  { id: 'AC-1040', customer: 'Emily van der Merwe', phone: '+27 82 111 2303', address: '6 Bree Street, Cape Town CBD', trade: 'Locksmith', issue: 'Locked out of house', priority: 'medium', status: 'incoming', assessment: 'Standard cylinder lock. Non-destructive entry likely.', score: 4, technician: 'Unassigned', elapsed: '34 min' },
  { id: 'AC-1039', customer: 'Peter Molefe', phone: '+27 82 111 2304', address: '29 Jan Smuts Avenue, Rosebank', trade: 'Electrical', issue: 'DB board tripping', priority: 'critical', status: 'en_route', assessment: 'Possible circuit overload. Isolate the affected circuit.', score: 8, technician: 'Lebo Dlamini', elapsed: '52 min' },
]

export type IntakeSubmission = Pick<Job, 'customer' | 'phone' | 'address' | 'trade' | 'issue'> & { description: string; photoUrl?: string }

type CommandState = {
  activePortal: Portal
  jobs: Job[]
  setPortal: (portal: Portal) => void
  addJob: (input: IntakeSubmission) => Job
  setJobStatus: (id: string, status: Job['status']) => void
}

export const useCommandStore = create<CommandState>((set, get) => ({
  activePortal: 'owner',
  jobs: seedJobs,
  setPortal: (activePortal) => set({ activePortal }),
  addJob: (input) => {
    const score = Math.min(10, Math.max(1, input.description.toLowerCase().match(/water|flood|fire|smoke|sparks|structural|burst/) ? 9 : input.description.toLowerCase().match(/locked|cooling|geyser|power|leak/) ? 7 : 5))
    const job: Job = {
      ...input,
      id: `AC-${1043 + get().jobs.length - seedJobs.length}`,
      priority: score >= 8 ? 'critical' : score >= 6 ? 'high' : 'medium',
      status: 'incoming',
      assessment: score >= 8 ? 'Urgent damage indicators detected. Dispatch a specialist immediately.' : score >= 6 ? 'Service disruption identified. Technician assessment recommended.' : 'Routine service request. Schedule the next available specialist.',
      score,
      technician: 'Unassigned',
      elapsed: 'now',
    }
    set((state) => ({ jobs: [job, ...state.jobs] }))
    return job
  },
  setJobStatus: (id, status) => set((state) => ({ jobs: state.jobs.map((job) => job.id === id ? { ...job, status, technician: status === 'accepted' && job.technician === 'Unassigned' ? ({ Plumbing: 'Sipho Mbeki', HVAC: 'Nadia Jacobs', Electrical: 'Lebo Dlamini', Locksmith: 'Thabo Ndlovu' }[job.trade] ?? 'Night desk') : job.technician } : job) })),
}))
