export type Alg = 'AARR' | 'FCFS' | 'SJF' | 'SRTF' | 'Priority' | 'RR'
export interface Process { id: string; arrival: number; burst: number; priority: number }
export interface EventBlock { pid: string; start: number; end: number }
export interface Row extends Process { completion: number; turnaround: number; waiting: number; response: number }
export interface SimResult {
  events: EventBlock[]; rows: Row[]; total: number
  avgWait: number; avgTat: number; avgResponse: number; util: number
}
interface Sim extends Process {
  remaining: number; first: number | null; completion: number | null
  waiting: number; seq: number; inq?: boolean
}

export const sample = (): Process[] =>
  Array.from({ length: 8 }, (_, i) => ({
    id: `P${i}`,
    arrival: i === 0 ? 0 : Math.floor(Math.random() * 12),
    burst: 1 + Math.floor(Math.random() * 9),
    priority: 1 + Math.floor(Math.random() * 5),
  }))

export function simulate(input: Process[], alg: Alg, q = 3, age = 5): SimResult {
  const ps: Sim[] = input.map(p => ({ ...p, remaining: p.burst, first: null, completion: null, waiting: 0, seq: 0 }))
  const events: EventBlock[] = []
  let t = 0, done = 0, cur: Sim | null = null, slice = 0, seq = 0
  const ready: Sim[] = []
  const add = (pid: string) => {
    const e = events.at(-1)
    if (e && e.pid === pid && e.end === t) e.end++
    else events.push({ pid, start: t, end: t + 1 })
  }
  const eff = (p: Sim) => p.priority - Math.floor(p.waiting / age)
  const enqueue = () =>
    ps.filter(p => p.arrival <= t && p.remaining > 0 && !p.inq)
      .sort((a, b) => a.arrival - b.arrival)
      .forEach(p => { p.inq = true; p.seq = seq++; ready.push(p) })
  const score = (p: Sim) =>
    alg === 'FCFS' ? 0 : alg === 'SRTF' ? p.remaining : alg === 'SJF' ? p.burst : alg === 'AARR' ? eff(p) : p.priority
  const pick = () => { ready.sort((a, b) => score(a) - score(b) || a.seq - b.seq); return ready.shift() || null }

  while (done < ps.length && t < 100000) {
    enqueue()
    if (cur && ['SRTF', 'Priority', 'AARR'].includes(alg) && ready.length &&
        score(ready.slice().sort((a, b) => score(a) - score(b) || a.seq - b.seq)[0]) < score(cur)) {
      cur.seq = seq++; ready.push(cur); cur = null; slice = 0
    }
    if (!cur) { cur = pick(); slice = 0; if (cur && cur.first === null) cur.first = t }
    if (!cur) { add('IDLE'); t++; continue }
    ready.forEach(p => p.waiting++)
    add(cur.id); cur.remaining--; slice++; t++
    if (cur.remaining === 0) { cur.completion = t; done++; cur = null; slice = 0 }
    else if (['RR', 'AARR'].includes(alg) && slice >= q) { cur.seq = seq++; ready.push(cur); cur = null; slice = 0 }
  }

  const rows: Row[] = ps
    .map(p => ({
      id: p.id, arrival: p.arrival, burst: p.burst, priority: p.priority,
      completion: p.completion!, turnaround: p.completion! - p.arrival,
      waiting: p.completion! - p.arrival - p.burst, response: p.first! - p.arrival,
    }))
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))
  const total = events.at(-1)?.end || 0
  const busy = events.filter(e => e.pid !== 'IDLE').length
  const sum = (f: (r: Row) => number) => rows.reduce((s, r) => s + f(r), 0)
  return {
    events, rows, total,
    avgWait: sum(r => r.waiting) / rows.length,
    avgTat: sum(r => r.turnaround) / rows.length,
    avgResponse: sum(r => r.response) / rows.length,
    util: total ? (100 * busy) / total : 0,
  }
}
