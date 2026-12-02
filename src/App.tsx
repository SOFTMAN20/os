import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Play, Pause, Plus, Trash2, Shuffle, RotateCcw, StepForward, Download, Cpu, LayoutGrid, Users, BarChart3 } from 'lucide-react'
import { sample, simulate, type Alg, type Process, type SimResult } from './scheduler'

const colors = ['#8b7cff', '#27c6a0', '#ffb45c', '#e879a7', '#55a9f5', '#a5d66d', '#c58cff']
const ALGS: Alg[] = ['AARR', 'FCFS', 'SJF', 'SRTF', 'Priority', 'RR']
const MAX = 45
const colorOf = (pid: string) => (pid === 'IDLE' ? '#364258' : colors[Number(pid.slice(1)) % 7])

const field = 'h-10 w-full rounded-lg border border-line bg-ink-950 px-3 text-sm text-white outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-40'
const btn = 'inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-ink-700 px-3.5 text-xs font-semibold text-slate-100 transition hover:border-brand/60 hover:bg-[#1b2a47] focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-40'
const card = 'rounded-2xl border border-line bg-ink-800 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.6)]'
const eyebrow = 'text-[10px] font-bold tracking-[0.16em] text-muted'

function Heading({ label, title, sub, children, id }: { label: string; title: string; sub?: string; children?: ReactNode; id?: string }) {
  return (
    <div id={id} className="mb-4 mt-12 flex scroll-mt-6 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <span className={eyebrow}>{label}</span>
        <h2 className="font-display mt-1 text-xl font-semibold text-white">{title}</h2>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  )
}

export default function App() {
  const [ps, S] = useState<Process[]>([
    { id: 'P0', arrival: 0, burst: 6, priority: 2 }, { id: 'P1', arrival: 1, burst: 4, priority: 1 },
    { id: 'P2', arrival: 2, burst: 5, priority: 3 }, { id: 'P3', arrival: 3, burst: 2, priority: 2 },
  ])
  const [alg, A] = useState<Alg>('AARR')
  const [q, Q] = useState<string | number>(3)
  const [age, G] = useState<string | number>(5)
  const [r, R] = useState<SimResult | null>(null)
  const [step, T] = useState(0)
  const [play, P] = useState(false)

  const run = () => { R(simulate(ps, alg, +q, +age)); T(0); P(false) }
  useEffect(() => {
    if (!play || !r) return
    const id = setInterval(() => T(v => { if (v >= r.events.length) { P(false); return v } return v + 1 }), 400)
    return () => clearInterval(id)
  }, [play, r])
  const edit = (id: string, k: 'arrival' | 'burst' | 'priority', v: string) => {
    S(ps.map(p => (p.id === id ? { ...p, [k]: Math.max(k === 'arrival' ? 0 : 1, Number(v) || 0) } : p))); R(null)
  }
  const add = () => { if (ps.length < MAX) S([...ps, { id: `P${ps.length}`, arrival: 0, burst: 4, priority: 3 }]) }
  const csv = () => {
    if (!r) return
    const s = ['Process,Arrival,Burst,Priority,Completion,Turnaround,Waiting,Response',
      ...r.rows.map(p => [p.id, p.arrival, p.burst, p.priority, p.completion, p.turnaround, p.waiting, p.response].join(','))].join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([s], { type: 'text/csv' })); a.download = 'scheduler-results.csv'; a.click()
  }
  const shown = r?.events.slice(0, step) || []
  const waits = useMemo(() => ALGS.map(a => simulate(ps, a, +q, +age).avgWait), [ps, q, age])
  const maxW = Math.max(...waits) || 1, minW = Math.min(...waits)
  const nav = [
    { h: '#controls', t: 'Simulator', i: LayoutGrid },
    { h: '#processes', t: 'Processes', i: Users },
    { h: '#gantt', t: 'Gantt Timeline', i: BarChart3 },
    { h: '#results', t: 'Simulation Results', i: BarChart3 },
    { h: '#analysis', t: 'Analysis', i: BarChart3 }
  ]

  return (
    <div id="top" className="min-h-screen font-sans">
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-60 flex-col border-r border-line bg-ink-900 p-5 lg:flex">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand shadow-[0_0_24px_-4px_#7568ef]"><Cpu size={20} /></span>
          <div><b className="font-display text-lg">SchedLab</b><div className="-mt-0.5 text-[10px] tracking-[0.14em] text-muted">OPERATING SYSTEMS</div></div>
        </div>
        <nav className="mt-10 grid gap-1">
          {nav.map((n, i) => (
            <a key={n.t} href={n.h} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${i === 0 ? 'bg-brand/20 text-brand-soft' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
              <n.i size={16} />{n.t}
            </a>
          ))}
        </nav>
        <p className="mt-auto border-t border-line pt-4 text-xs leading-relaxed text-muted">Interactive learning tool<br />CPU Scheduling Lab</p>
      </aside>

      <div className="flex items-center gap-3 border-b border-line bg-ink-900 px-4 py-3 lg:hidden">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand"><Cpu size={16} /></span><b className="font-display">SchedLab</b>
      </div>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:ml-60 lg:max-w-none lg:px-10 xl:px-14">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className={eyebrow}>OPERATING SYSTEMS / LAB</span>
            <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-white">CPU Scheduling Simulator</h1>
            <p className="mt-1 max-w-xl text-sm text-muted">Visualize CPU execution, explore scheduling policies and compare performance.</p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-line px-3 py-2 text-[10px] font-semibold tracking-wider text-slate-300">
            <i className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />SIMULATION ENVIRONMENT
          </span>
        </header>

        <section className="relative mt-8 overflow-hidden rounded-2xl border border-brand/40 bg-[radial-gradient(ellipse_at_85%_50%,#2d2a63,#171d36_60%,#131b2e)] p-7 sm:p-9">
          <div className="max-w-xl">
            <span className="text-[10px] font-bold tracking-[0.16em] text-brand-soft">PROPOSED ALGORITHM</span>
            <h2 className="font-display mt-3 text-3xl font-bold text-white">Aging-Aware <span className="text-brand-soft">Round Robin</span></h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">AARR combines priority aging, preemption and time slicing to improve fairness and reduce starvation.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {['Priority aging', 'Round Robin', 'Preemption'].map(x => <span key={x} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-200">{x}</span>)}
            </div>
          </div>
          <div className="pointer-events-none absolute right-10 top-1/2 hidden h-48 w-56 -translate-y-1/2 md:block" aria-hidden>
            <div className="absolute left-1/2 top-1/2 grid h-24 w-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-3xl bg-brand font-bold shadow-[0_0_60px_#7468ef99]">CPU</div>
            {[['P1', 'left-0 top-4'], ['P2', 'right-2 top-4'], ['P3', 'bottom-4 left-1/2 -translate-x-1/2']].map(([t, c]) => <span key={t} className={`absolute ${c} rounded-lg border border-slate-500/60 bg-[#263451] px-3 py-1.5 text-xs font-semibold`}>{t}</span>)}
          </div>
        </section>

        <Heading id="controls" label="CONFIGURATION" title="Simulation controls"><span className="rounded-full border border-line px-3 py-1.5 text-[10px] font-semibold tracking-wider text-slate-300">{ps.length} / {MAX} PROCESSES</span></Heading>
        <section className={`${card} grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-[1.4fr_.8fr_1fr_auto] lg:items-end`}>
          <label className="block"><span className={eyebrow}>SCHEDULING ALGORITHM</span>
            <select className={`${field} mt-2`} value={alg} onChange={e => { A(e.target.value as Alg); R(null) }}>{ALGS.map(x => <option key={x}>{x}</option>)}</select></label>
          <label className="block"><span className={eyebrow}>TIME QUANTUM</span>
            <input className={`${field} mt-2`} type="number" min="1" value={q} onChange={e => Q(e.target.value)} disabled={!['AARR', 'RR'].includes(alg)} />
            <small className="mt-1.5 block text-[11px] text-muted">CPU time slice</small></label>
          <label className="block"><span className={eyebrow}>AGING INTERVAL</span>
            <input className={`${field} mt-2`} type="number" min="1" value={age} onChange={e => G(e.target.value)} disabled={alg !== 'AARR'} />
            <small className="mt-1.5 block text-[11px] text-muted">Waiting units per boost</small></label>
          <button onClick={run} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold text-white shadow-[0_6px_20px_-6px_#7568ef] transition hover:bg-[#8579f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:col-span-2 lg:col-span-1 lg:mb-[26px]"><Play size={16} />Run simulation</button>
        </section>

        <Heading id="processes" label="INPUT DATA" title="Process queue" sub="Lower priority number means higher priority.">
          <button className={btn} onClick={() => S(sample().map((p, i) => ({ ...p, id: `P${i}` })))}><Shuffle size={15} />Random sample</button>
          <button className={btn} onClick={add} disabled={ps.length >= MAX}><Plus size={15} />Add process</button>
        </Heading>
        <section className={`${card} overflow-hidden`}>
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <span className="text-sm font-semibold">Process parameters</span>
            <span className="flex items-center gap-3 text-[10px] tracking-wider text-muted">MAXIMUM CAPACITY: {MAX}
              <i className="h-1.5 w-20 overflow-hidden rounded-full bg-line"><b className="block h-full bg-brand" style={{ width: `${(ps.length / MAX) * 100}%` }} /></i></span>
          </div>
          <div className="max-h-80 overflow-auto">
            <table className="w-full whitespace-nowrap text-sm">
              <thead className="sticky top-0 bg-ink-700 text-left text-[10px] tracking-[0.12em] text-muted"><tr>{['PROCESS', 'ARRIVAL TIME', 'BURST TIME', 'BASE PRIORITY', ''].map(h => <th key={h} className="px-5 py-3 font-semibold">{h}</th>)}</tr></thead>
              <tbody>{ps.map((p, i) => (
                <tr key={i} className="border-t border-line/70 transition hover:bg-white/[0.02]">
                  <td className="px-5 py-2 font-semibold"><i className="mr-3 inline-block h-2 w-2 rounded-full align-middle" style={{ background: colors[i % 7] }} />{p.id}</td>
                  {(['arrival', 'burst', 'priority'] as const).map(k => (
                    <td key={k} className="px-5 py-2"><input className="h-8 w-24 rounded-md border border-line bg-ink-950 px-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/40" type="number" min={k === 'arrival' ? 0 : 1} value={p[k]} onChange={e => edit(p.id, k, e.target.value)} /></td>
                  ))}
                  <td className="px-5 py-2 text-right"><button aria-label={`Delete ${p.id}`} className="rounded-md p-2 text-muted transition hover:bg-red-500/10 hover:text-red-400" onClick={() => S(ps.filter(x => x.id !== p.id))}><Trash2 size={15} /></button></td>
                </tr>))}</tbody>
            </table>
          </div>
        </section>

        <Heading id="gantt" label="EXECUTION VIEW" title="Gantt timeline" sub={r ? 'Calculated CPU execution order.' : 'Run a simulation to generate the timeline.'}>
          {r && <>
            <button className={btn} onClick={() => { T(0); P(false) }}><RotateCcw size={15} />Reset</button>
            <button className={btn} onClick={() => T(v => Math.min(r.events.length, v + 1))}><StepForward size={15} />Step</button>
            <button className={`${btn} !border-brand/60 !bg-brand/20`} onClick={() => P(!play)}>{play ? <Pause size={15} /> : <Play size={15} />}{play ? 'Pause' : 'Play'}</button>
          </>}
        </Heading>
        <section className={`${card} p-5`}>
          {r ? <>
            <div className="flex justify-between text-[10px] font-semibold tracking-wider text-muted"><span>TIME {shown.at(-1)?.end || 0} / {r.total}</span><span>{step} / {r.events.length} BLOCKS</span></div>
            <div className="my-4 flex gap-1 overflow-x-auto pb-1">
              {(shown.length ? shown : r.events.slice(0, 1)).map((e, i) => (
                <div key={i} title={`${e.pid}: ${e.start}–${e.end}`} className="flex min-h-[68px] min-w-[56px] flex-col items-center justify-center rounded-lg text-[#10182a] ring-1 ring-black/10"
                  style={{ flex: e.end - e.start, background: colorOf(e.pid), color: e.pid === 'IDLE' ? '#cbd5e1' : undefined }}>
                  <b className="text-sm">{e.pid}</b><small className="mt-0.5 text-[10px] opacity-80">{e.start}–{e.end}</small>
                </div>))}
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-line"><i className="block h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${((shown.at(-1)?.end || 0) / r.total) * 100}%` }} /></div>
          </> : (
            <div className="grid h-40 place-items-center rounded-xl border border-dashed border-line text-center">
              <div className="grid justify-items-center gap-2 text-brand-soft"><Cpu size={28} /><b className="text-sm text-slate-100">Your CPU timeline appears here</b><small className="text-xs text-muted">Configure processes and run the simulation.</small></div>
            </div>)}
        </section>

        {r && <>
          <Heading id="results" label="PERFORMANCE METRICS" title="Simulation results"><button className={btn} onClick={csv}><Download size={15} />Export CSV</button></Heading>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {([['Average waiting', r.avgWait], ['Average turnaround', r.avgTat], ['Average response', r.avgResponse], ['CPU utilization', r.util.toFixed(2) + '%']] as [string, number | string][]).map(([a, b]) => (
              <div key={a} className={`${card} min-w-0 border-t-2 !border-t-brand p-4`}><small className="text-xs text-muted">{a}</small>
                <strong className="font-display mt-2 block text-3xl font-semibold tabular-nums">{typeof b === 'number' ? b.toFixed(2) : b}</strong></div>))}
          </div>
          <section className={`${card} mt-4 overflow-hidden`}>
            <div className="border-b border-line px-5 py-3.5 text-sm font-semibold">Per-process results</div>
            <div className="max-h-80 overflow-auto"><table className="w-full whitespace-nowrap text-sm tabular-nums">
              <thead className="sticky top-0 bg-ink-700 text-left text-[10px] tracking-[0.12em] text-muted"><tr>{['PROCESS', 'COMPLETION', 'TURNAROUND', 'WAITING', 'RESPONSE'].map(h => <th key={h} className="px-5 py-3 font-semibold">{h}</th>)}</tr></thead>
              <tbody>{r.rows.map((p, i) => (
                <tr key={i} className="border-t border-line/70 even:bg-white/[0.015]">
                  <td className="px-5 py-2.5 font-semibold"><i className="mr-3 inline-block h-2 w-2 rounded-full align-middle" style={{ background: colorOf(p.id) }} />{p.id}</td>
                  <td className="px-5 py-2.5">{p.completion}</td><td className="px-5 py-2.5">{p.turnaround}</td><td className="px-5 py-2.5">{p.waiting}</td><td className="px-5 py-2.5">{p.response}</td></tr>))}</tbody>
            </table></div>
          </section>
        </>}

        <Heading id="analysis" label="ALGORITHM ANALYSIS" title="Compare scheduling policies" sub="Run the same workload through each algorithm." />
        <section className={`${card} grid gap-x-8 gap-y-5 p-5 sm:grid-cols-2 lg:grid-cols-3`}>
          {ALGS.map((a, i) => (
            <div key={a}>
              <div className="flex items-center justify-between text-sm">
                <span className={`font-semibold ${a === 'AARR' ? 'text-brand-soft' : ''}`}>{a}{waits[i] === minW && <em className="ml-2 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] not-italic text-emerald-300">lowest</em>}</span>
                <b className="tabular-nums">{waits[i].toFixed(2)}</b>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"><i className={`block h-full rounded-full ${a === 'AARR' ? 'bg-brand' : 'bg-slate-500'}`} style={{ width: `${Math.min(100, (waits[i] / maxW) * 100)}%` }} /></div>
            </div>))}
        </section>
        <p className="mt-4 text-sm leading-relaxed text-muted">AARR is a proposed policy, not a guaranteed improvement. Evaluate the results for different workloads. Lower average waiting time is generally better.</p>
        <footer className="mt-10 border-t border-line pt-5 text-xs text-muted">SchedLab · React + Vite · AARR research prototype</footer>
      </main>
    </div>
  )
}
