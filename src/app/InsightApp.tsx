import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  Activity, ArrowRight, ArrowUpRight, AudioLines, CalendarDays, ChevronDown, ChevronsUpDown, CircleDollarSign, Clock3, Code2, Database, Hash, History, LayoutDashboard, Link2, ListOrdered, LoaderCircle, Menu, Plus, Search, Settings, Sparkles, Table2, Terminal, TrendingUp, Users, Wallet, X,
} from 'lucide-react'
import { API_URL, knownTables, metricKeys, normalizeResult, normalizeSchema, prompts, request, type Entry, type MetricKey, type SchemaTable } from './insightApi'
import { card, Empty, input, primary, secondary, WorkspaceResult } from './InsightResults'

const navigation = [
  { title: 'Dashboard', icon: LayoutDashboard },
  { title: 'Query Workspace', icon: Terminal },
  { title: 'Query History', icon: History },
  { title: 'Database Schema', icon: Database },
  { title: 'Settings', icon: Settings },
] as const
type Page = typeof navigation[number]['title']
type Health = 'checking' | 'reachable' | 'offline'
const promptIcons = [CircleDollarSign, TrendingUp, Activity, Users, CalendarDays]
const stats = [
  { key: 'total_transactions', label: 'Total Transactions', icon: Hash, tone: 'bg-[#eeedff] text-[#4d42d9]' },
  { key: 'total_spending', label: 'Total Spending', icon: Wallet, tone: 'bg-[#e5f5f2] text-[#147768]' },
  { key: 'average_transaction_amount', label: 'Average Transaction Amount', icon: AudioLines, tone: 'bg-[#edf0ff] text-[#4455bb]' },
  { key: 'total_customers', label: 'Total Customers', icon: Users, tone: 'bg-[#fff0e6] text-[#a54f23]' },
] as const
const stamp = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })
const numbers = new Intl.NumberFormat(undefined, { maximumFractionDigits: 4 })
const storageKey = 'sql-insight-session-v1'
const readHistory = (): Entry[] => {
  try {
    const value = JSON.parse(sessionStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(value) ? value.filter(entry => entry && typeof entry.id === 'string' && typeof entry.question === 'string' && Number.isFinite(entry.time)).slice(0, 30) : []
  } catch { return [] }
}

function Brand() {
  return <div className="flex items-center gap-3">
    <span className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-[#5148eb] text-white shadow-[0_3px_12px_#5148eb44]"><Database size={21} strokeWidth={1.8} /></span>
    <div><p className="text-[15px] leading-tight font-bold tracking-[-.025em] text-white">SQL Insight Agent</p><p className="mt-1 text-sm leading-tight text-[#aebad3]">Analytics workspace</p></div>
  </div>
}

function Avatar({ dark = false }: { dark?: boolean }) {
  return <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold ${dark ? 'bg-[#3b385e] text-[#e4deff]' : 'bg-[#eae7ff] text-[#4338a5]'}`}>GU</span>
}

function HeroArt() {
  return <svg aria-hidden="true" viewBox="0 0 480 270" className="pointer-events-none absolute top-0 right-0 h-full w-[47%] min-w-[360px] max-w-[545px] opacity-75 max-md:opacity-30 lg:opacity-100" fill="none">
    <defs>
      <pattern id="insight-grid" width="25" height="25" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#7884c9" opacity=".32" /></pattern>
      <linearGradient id="insight-mask"><stop offset="0" stopColor="#000" /><stop offset=".38" stopColor="#fff" /></linearGradient>
      <mask id="insight-fade"><rect width="480" height="270" fill="url(#insight-mask)" /></mask>
      <linearGradient id="insight-tile" x1="187" x2="382" y1="39" y2="174" gradientUnits="userSpaceOnUse"><stop stopColor="#383e80" /><stop offset="1" stopColor="#222851" /></linearGradient>
      <radialGradient id="insight-glow"><stop stopColor="#5550c7" stopOpacity=".4" /><stop offset="1" stopColor="#5550c7" stopOpacity="0" /></radialGradient>
    </defs>
    <g mask="url(#insight-fade)">
      <rect width="480" height="270" fill="url(#insight-grid)" />
      <ellipse cx="285" cy="128" rx="192" ry="122" fill="url(#insight-glow)" />
      <g stroke="#777de4" strokeOpacity=".25" strokeWidth="1">
        <path d="M55 144 279 19l194 109-222 124z" /><path d="M81 160 279 51l169 96-195 110z" /><path d="m111 174 167-91 143 81-165 92z" />
        <path d="m106 91 27 16h44m174-71h46l33 20v29m-49 107h38l44-26m-270 36h-45l-35 20H68" />
        <path d="M274 22v213M173 40l196 113m-231 64L408 65" strokeDasharray="4 6" />
      </g>
      <g fill="#abaaff"><circle cx="106" cy="91" r="2.5" /><circle cx="430" cy="85" r="2.5" /><circle cx="463" cy="166" r="2.5" /><circle cx="119" cy="221" r="2.5" /><circle cx="399" cy="37" r="2" /></g>
      <path d="M172 144 275 87l110 61-103 59z" fill="#252b5b" stroke="#525cb0" />
      <path d="M172 132 275 75l110 61v12l-103 60-110-62z" fill="#232850" stroke="#5861b6" />
      <path d="M172 132 275 75l110 61-103 60z" fill="#30376f" stroke="#7176d7" />
      <path d="m189 123 87-48 92 51-87 51z" fill="#393e83" stroke="#696dd1" />
      <path d="M188 114 275 66l94 52v9l-88 51-93-53z" fill="#262d5e" stroke="#777ee9" />
      <path d="M188 114 275 66l94 52-88 50z" fill="url(#insight-tile)" stroke="#9696ff" strokeWidth="1.2" />
      <path d="m208 114 68-37 72 41-67 38z" stroke="#8f91fb" strokeOpacity=".63" strokeDasharray="3 4" />
      <g stroke="#aaa6ff" strokeWidth="1.65" fill="#383d81">
        <path d="M250 88c0-5.5 12-10 27-10s27 4.5 27 10v28c0 5.5-12 10-27 10s-27-4.5-27-10z" />
        <ellipse cx="277" cy="88" rx="27" ry="10" fill="#5556a5" /><path d="M250 98c0 5.5 12 10 27 10s27-4.5 27-10m-54 9c0 5.5 12 10 27 10s27-4.5 27-10" />
      </g>
      <g stroke="#a3a4fa" strokeWidth="1.4" strokeLinecap="round"><path d="M147 65v14m-7-7h14m218-10v10m-5-5h10m35 130v12m-6-6h12m-195 22v10m-5-5h10" /><path d="m328 206 18-10m-18 16 25-14" opacity=".55" /></g>
    </g>
  </svg>
}

function SectionTitle({ title, detail, action }: { title: string; detail?: string; action?: ReactNode }) {
  return <div className="mb-3.5 flex flex-wrap items-end justify-between gap-x-3 gap-y-1"><div><h2 className="text-[17px] font-bold tracking-[-.025em]">{title}</h2>{detail && <p className="mt-1 text-sm leading-5 text-[#596780]">{detail}</p>}</div>{action}</div>
}

function HistoryRows({ entries, onOpen, filtered = false }: { entries: Entry[]; onOpen: (entry: Entry) => void; filtered?: boolean }) {
  if (!entries.length) return <div className={card}><Empty icon={History} title={filtered ? 'No matching queries' : 'No queries yet'} description={filtered ? 'Try another search or change the status filter.' : 'Run your first question to see it here. History is saved for this browser tab.'} /></div>
  return <div className={`${card} overflow-hidden`}>
    <div className="hidden grid-cols-[minmax(0,1fr)_110px_180px_65px_20px] gap-3 border-b border-[#e8ecf4] bg-[#f8f9fd] px-4 py-2.5 text-sm font-semibold text-[#52617b] sm:grid"><span>Question</span><span>Status</span><span>Run time</span><span>Rows</span><span /></div>
    {entries.map(entry => {
      const failed = Boolean(entry.error ?? entry.result?.error)
      return <button key={entry.id} onClick={() => onOpen(entry)} className="grid min-h-14 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-b border-[#edf0f6] px-4 py-2.5 text-left text-sm last:border-0 hover:bg-[#f5f6ff] sm:grid-cols-[minmax(0,1fr)_110px_180px_65px_20px]">
        <span className="min-w-0 font-semibold break-words">{entry.question}</span>
        <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${failed ? 'bg-red-50 text-red-800' : 'bg-emerald-50 text-emerald-800'}`}>{failed ? 'Failed' : 'Completed'}</span>
        <time className="text-[#596780]" dateTime={new Date(entry.time).toISOString()}>{stamp.format(entry.time)}</time>
        <span className="text-right text-[#596780] sm:text-left">{entry.result?.count ?? '—'}<span className="sm:hidden"> rows</span></span>
        <ArrowUpRight size={16} className="hidden text-[#5e6d8a] sm:block" />
      </button>
    })}
  </div>
}

function QueryHistory({ entries, onOpen }: { entries: Entry[]; onOpen: (entry: Entry) => void }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const filtered = entries.filter(entry => entry.question.toLowerCase().includes(search.trim().toLowerCase()) && (filter === 'all' || filter === (entry.error ?? entry.result?.error ? 'failed' : 'completed')))
  return <section>
    <PageIntro title="Query History" description="Find and reopen questions from this browser tab." icon={History} />
    <div className="mb-4 flex flex-wrap gap-3">
      <label className="relative block w-full sm:max-w-sm"><Search size={17} className="absolute top-3.5 left-3 text-[#596780]" /><input className={`${input} w-full pl-9`} aria-label="Search query history" placeholder="Search questions…" value={search} onChange={event => setSearch(event.target.value)} /></label>
      <select className={input} aria-label="Filter queries by status" value={filter} onChange={event => setFilter(event.target.value)}><option value="all">All statuses</option><option value="completed">Completed</option><option value="failed">Failed</option></select>
    </div>
    <HistoryRows entries={filtered} onOpen={onOpen} filtered={Boolean(search.trim()) || filter !== 'all'} />
  </section>
}

function PageIntro({ title, description, icon: Icon }: { title: string; description: string; icon: typeof Database }) {
  return <div className="mb-6">
    <span className="mb-3 grid size-10 place-items-center rounded-lg border border-[#e2e2fa] bg-[#efeeff] text-indigo-700"><Icon size={20} /></span>
    <h1 className="text-[28px] leading-tight font-bold tracking-[-.045em] sm:text-[34px]">{title}</h1>
    <p className="mt-2 text-sm leading-6 text-[#596780]">{description}</p>
  </div>
}

function SchemaExplorer({ schema, loading, error, refresh }: { schema?: SchemaTable[]; loading: boolean; error: string; refresh: () => void }) {
  const tables = schema ?? knownTables
  return <section>
    <PageIntro title="Database Schema" description="Explore the tables, columns, and relationships in TRANSACTION1." icon={Database} />
    <div className={`${card} mb-4 flex flex-wrap items-center justify-between gap-3 px-4 py-3`}>
      <div className="flex items-center gap-3"><Database size={20} className="text-indigo-700" /><div><p className="font-semibold">TRANSACTION1</p><p className="text-sm text-[#596780]">{schema ? `${schema.length} ${schema.length === 1 ? 'table' : 'tables'} from FastAPI` : 'Configured database'}</p></div></div>
      <button className={secondary} onClick={refresh} disabled={loading}>{loading && <LoaderCircle size={16} className="motion-safe:animate-spin" />}{loading ? 'Loading schema…' : 'Refresh schema'}</button>
    </div>
    {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm break-words text-red-800">{error}</p>}
    {!schema && <p className="mb-3 text-sm text-[#596780]" role="status">{loading ? 'Fetching table definitions from FastAPI.' : 'Known table names are shown below. Column and relationship details require a live response.'}</p>}
    {tables.length ? <div className="space-y-3">{tables.map((table, i) => <details key={`${table.name}-${i}`} className={`${card} group overflow-hidden`}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 text-sm font-semibold hover:bg-[#f6f7ff]"><Table2 size={18} className="shrink-0 text-indigo-700" /><span className="min-w-0 flex-1 break-words">{table.name}</span>{schema && <span className="text-[#596780]">{table.columns.length ? `${table.columns.length} columns` : 'No columns returned'}</span>}<ChevronDown size={17} className="shrink-0 group-open:rotate-180" /></summary>
      <div className="border-t border-[#e8ecf4] px-4 py-3 text-sm">
        {table.columns.length ? <div className="overflow-x-auto" role="region" aria-label={`${table.name} columns`} tabIndex={0}><table className="w-full text-left">
          <thead><tr className="text-[#596780]"><th className="py-2 pr-5">Column</th><th className="pr-5">Data type</th><th>Relationship</th></tr></thead>
          <tbody>{table.columns.map((column, index) => <tr key={`${column.name}-${index}`} className="border-t border-[#edf0f6]"><td className="py-2.5 pr-5 font-mono">{column.name}</td><td className="pr-5">{column.type ?? '—'}</td><td>{column.reference ? <span className="inline-flex items-center gap-2"><Link2 size={15} className="shrink-0 text-indigo-700" />{column.reference}</span> : '—'}</td></tr>)}</tbody>
        </table></div> : <p className="text-[#596780]">No column metadata is available for this table.</p>}
        {table.relationships.length > 0 && <ul className="mt-3 space-y-2 border-t border-[#e8ecf4] pt-3">{table.relationships.map((relation, j) => <li key={j} className="flex items-start gap-2 break-all"><Link2 size={16} className="mt-0.5 shrink-0 text-indigo-700" />{relation}</li>)}</ul>}
      </div>
    </details>)}</div> : <div className={card}><Empty title="No tables returned" description="FastAPI returned an empty table list." /></div>}
  </section>
}

function HealthPill({ health }: { health: Health }) {
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${health === 'reachable' ? 'border-[#c7eadc] bg-[#ecf9f3] text-[#18634c]' : health === 'offline' ? 'border-[#eedec5] bg-[#fff8e9] text-[#79521d]' : 'border-[#e1e6ef] bg-[#f2f4fa] text-[#52617b]'}`} role="status">
    <span className={`size-1.5 rounded-full ${health === 'reachable' ? 'bg-[#21936e]' : health === 'offline' ? 'bg-[#af741f]' : 'bg-[#687996]'}`} />{health === 'reachable' ? 'API reachable' : health === 'offline' ? 'API offline' : 'Checking API'}
  </span>
}

export default function InsightApp() {
  const [page, setPage] = useState<Page>('Dashboard')
  const [history, setHistory] = useState(readHistory)
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState(false)
  const running = useRef(false)
  const [active, setActive] = useState<Entry>()
  const [health, setHealth] = useState<Health>('checking')
  const [schema, setSchema] = useState<SchemaTable[]>()
  const [schemaLoading, setSchemaLoading] = useState(false)
  const [schemaError, setSchemaError] = useState('')
  const [toast, setToast] = useState<{ message: string; error: boolean; time: number }>()
  const drawer = useRef<HTMLDialogElement>(null)
  const profile = useRef<HTMLDetailsElement>(null)
  const profileButton = useRef<HTMLElement>(null)
  const workspaceInput = useRef<HTMLTextAreaElement>(null)
  const main = useRef<HTMLElement>(null)
  const focusTarget = useRef<'main' | 'input' | null>(null)

  const notify = (message: string, error = false) => setToast({ message, error, time: Date.now() })
  async function checkHealth() {
    setHealth('checking')
    try { await request('/', {}, 5000); setHealth('reachable') }
    catch { setHealth('offline') }
  }
  useEffect(() => { void checkHealth() }, [])
  useEffect(() => { try { sessionStorage.setItem(storageKey, JSON.stringify(history)) } catch { /* History remains available in memory. */ } }, [history])
  useEffect(() => { if (toast) { const timer = window.setTimeout(() => setToast(undefined), 5500); return () => window.clearTimeout(timer) } }, [toast])
  useEffect(() => {
    if (!focusTarget.current) return
    if (focusTarget.current === 'input') workspaceInput.current?.focus()
    else main.current?.focus()
    focusTarget.current = null
  }, [page])
  useEffect(() => {
    function closeOutside(event: PointerEvent) { if (profile.current?.open && !profile.current.contains(event.target as Node)) profile.current.open = false }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [])

  async function fetchSchema() {
    setSchemaLoading(true)
    setSchemaError('')
    try { setSchema(normalizeSchema(await request('/schema'))); setHealth('reachable') }
    catch (error) { setSchemaError(error instanceof Error ? error.message : 'Unable to retrieve the schema.') }
    finally { setSchemaLoading(false) }
  }
  function go(next: Page, focusInput = false) {
    drawer.current?.close()
    if (profile.current) profile.current.open = false
    if (page === next) {
      if (focusInput) workspaceInput.current?.focus()
      else main.current?.focus()
    } else {
      focusTarget.current = focusInput ? 'input' : 'main'
      setPage(next)
      window.scrollTo(0, 0)
    }
    if (next === 'Database Schema' && !schema && !schemaLoading) void fetchSchema()
  }
  function newQuery(value = '') {
    if (running.current) { go('Query Workspace', true); return }
    setActive(undefined)
    setDraft(value)
    go('Query Workspace', true)
  }
  function openEntry(entry: Entry) {
    if (running.current) { notify('Wait for the running query before reopening a previous one.', true); return }
    setDraft(entry.question)
    setActive(entry)
    go('Query Workspace')
  }
  async function run(event?: FormEvent) {
    event?.preventDefault()
    const question = draft.trim()
    if (!question || running.current) return
    const entry: Entry = { id: typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`, question, time: Date.now() }
    running.current = true
    setActive(undefined)
    setPending(true)
    go('Query Workspace')
    try {
      entry.result = normalizeResult(await request('/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question }) }, 90000))
      setHealth('reachable')
      if (entry.result.error) entry.error = entry.result.error
    } catch (error) {
      entry.error = error instanceof Error ? error.message : 'The query could not be completed.'
      if (entry.error.startsWith('Could not reach FastAPI')) setHealth('offline')
    } finally {
      running.current = false
      setPending(false)
      setActive(entry)
      setHistory(previous => [entry, ...previous].slice(0, 30))
      notify(entry.error ? 'Query failed. See the workspace for details.' : 'Query completed.', Boolean(entry.error))
    }
  }

  const metrics: Partial<Record<MetricKey, number>> = {}
  for (const entry of history) {
    if (entry.error || entry.result?.error) continue
    for (const metric of metricKeys) if (metrics[metric] === undefined && entry.result?.metrics?.[metric] !== undefined) metrics[metric] = entry.result.metrics[metric]
  }
  const sidebar = <div className="flex h-full min-h-0 flex-col bg-[#111a30] text-white">
    <div className="flex items-center justify-between gap-2 px-5 pt-6"><Brand /><button aria-label="Close navigation" className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-white/10 lg:hidden" onClick={() => drawer.current?.close()}><X size={20} /></button></div>
    <div className="px-5 pt-7"><button className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#5148e9] px-3 text-sm font-semibold text-white shadow-[0_3px_12px_#0a10274d] hover:bg-[#5c52ef]" onClick={() => newQuery()}><Plus size={18} /> New Query</button></div>
    <nav aria-label="Main navigation" className="min-h-0 flex-1 overflow-y-auto px-3 pt-7">
      <p className="px-3 pb-2 text-xs font-semibold tracking-[.13em] text-[#9caac7] uppercase">Workspace</p>
      <div className="space-y-1">{navigation.map(({ title, icon: Icon }) => <button key={title} aria-current={page === title ? 'page' : undefined} onClick={() => go(title)} className={`relative flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium ${page === title ? 'bg-[#252e50] text-white' : 'text-[#bdc7dc] hover:bg-[#1e2943] hover:text-white'}`}>
        {page === title && <span className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-full bg-[#9188ff]" />}<Icon size={18} strokeWidth={1.8} className={page === title ? 'text-[#a6a0ff]' : 'text-[#a5b3d0]'} />{title}
      </button>)}</div>
    </nav>
    <div className="mx-4 mb-3 rounded-lg border border-[#34405b] bg-[#18233d] px-3 py-3">
      <div className="flex items-center gap-2"><Database size={15} className="text-[#a6a0ff]" /><span className="text-sm font-semibold">TRANSACTION1</span></div>
      <p className="mt-1 pl-[23px] text-sm text-[#aebad3]">SQL Server database</p>
    </div>
    <div className="border-t border-[#2a354e] p-3"><button onClick={() => go('Settings')} className="flex min-h-12 w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-[#1e2943]"><Avatar dark /><span className="flex-1"><span className="block text-sm font-semibold">Guest User</span><span className="block text-sm text-[#aebad3]">Local workspace</span></span><ChevronsUpDown size={15} className="text-[#aebad3]" /></button></div>
  </div>

  return <div className="min-h-full bg-[#f5f7fc] text-[#172238] selection:bg-[#dcd9ff] [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-[-2px] [&_:focus-visible]:outline-[#7068ef]">
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-[238px] lg:block xl:w-[248px]">{sidebar}</aside>
    <dialog ref={drawer} aria-label="Main navigation drawer" className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(320px,90vw)] max-w-none bg-[#111a30] p-0 backdrop:bg-[#0a122b80] lg:hidden">{sidebar}</dialog>
    <div className="min-w-0 lg:ml-[238px] xl:ml-[248px]">
      <header className="sticky top-0 z-10 flex min-h-[65px] items-center justify-between gap-2 border-b border-[#e3e8f1] bg-white px-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button onClick={() => drawer.current?.showModal()} className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-[#eef1f8] lg:hidden" aria-label="Open navigation" aria-haspopup="dialog"><Menu size={21} /></button>
          <div className="flex min-w-0 items-center gap-2.5 text-sm"><span className="hidden font-medium text-[#5b6880] md:inline">Workspace</span><span aria-hidden="true" className="hidden text-[#67748b] md:inline">/</span><span className="font-semibold">{page}</span></div>
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <HealthPill health={health} />
          <span className="hidden items-center gap-2 rounded-lg border border-[#e2e7f0] px-3 py-2 text-xs font-semibold text-[#394865] sm:inline-flex"><Database size={14} /> TRANSACTION1</span>
          <span className="mx-1 hidden h-7 w-px bg-[#e4e8f2] sm:block" />
          <details ref={profile} className="relative" onKeyDown={event => { if (event.key === 'Escape' && profile.current?.open) { profile.current.open = false; profileButton.current?.focus() } }}>
            <summary ref={profileButton} aria-label="Guest profile menu" className="flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center gap-1.5 rounded-lg px-1.5 hover:bg-[#f1f3fb]"><Avatar /><ChevronDown size={14} className="hidden text-[#5b6880] sm:block" /></summary>
            <div className={`${card} absolute top-full right-0 z-10 mt-2 w-52 p-2`}><p className="px-3 pt-2 text-sm font-semibold">Guest User</p><p className="px-3 pb-2 text-sm text-[#596780]">No account connected</p><button className="flex min-h-11 w-full items-center gap-2 rounded-md px-3 text-left text-sm font-semibold hover:bg-indigo-50" onClick={() => go('Settings')}><Settings size={16} /> Settings</button></div>
          </details>
        </div>
      </header>

      <main ref={main} tabIndex={-1} className="mx-auto max-w-[1500px] px-4 pt-5 pb-10 sm:px-6 sm:pt-7 lg:px-8">
        {page === 'Dashboard' && <div className="space-y-6">
          <section className="relative isolate overflow-hidden rounded-[15px] border border-[#283457] bg-[#171f3c] px-5 py-6 shadow-[0_5px_12px_#2533561a] sm:px-8 sm:py-7 lg:px-9">
            <HeroArt />
            <div className="relative z-1 max-w-[642px]">
              <p className="inline-flex items-center gap-[7px] rounded-full border border-[#6667a3] bg-[#2b3158] px-2.5 py-1 text-xs font-semibold tracking-[.105em] text-[#dedaff] uppercase"><Sparkles size={13} /> AI-powered analytics</p>
              <h1 className="mt-3 text-[34px] leading-[1.1] font-bold tracking-[-.055em] text-white sm:text-[44px]">Good afternoon!</h1>
              <p className="mt-2.5 max-w-md text-sm leading-6 text-[#d4dcef] sm:text-[15px]">Ask questions about your data and turn them into actionable insights.</p>
              <form onSubmit={run} className="mt-5 flex gap-2 rounded-[10px] border border-white/70 bg-white p-1.5 shadow-[0_4px_15px_#0d122740] max-[410px]:flex-wrap md:mr-12 lg:mr-5">
                <label className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 max-[410px]:basis-full"><Sparkles size={18} className="shrink-0 text-[#5850df]" /><input value={draft} onChange={event => setDraft(event.target.value)} aria-label="Ask a question about your data" placeholder="Ask anything about your transaction data..." className="min-h-11 min-w-0 flex-1 rounded-md text-sm text-[#253351] placeholder:text-[#5d6c89]" disabled={pending} /></label>
                <button className={`${primary} shrink-0 max-[410px]:w-full`} disabled={pending || !draft.trim()}>{pending ? <LoaderCircle size={16} className="motion-safe:animate-spin" /> : <ArrowRight size={16} />} {pending ? 'Running…' : 'Run Query'}</button>
              </form>
              <p className="mt-3 flex items-center gap-1.5 text-sm text-[#ccd5ed]"><Code2 size={15} /> Natural language in. SQL insights out.</p>
            </div>
          </section>

          <section>
            <SectionTitle title="Try an example" detail="Start with a question about your transaction data." />
            <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
              {prompts.map((question, i) => {
                const Icon = promptIcons[i]
                return <button key={question} onClick={() => newQuery(question)} className={`${card} group flex min-h-[54px] items-center gap-2.5 px-3 py-2 text-left text-sm leading-[1.35] font-medium text-[#2f3c58] hover:border-[#aaa5fa] hover:bg-[#fbfaff]`}><span className="grid size-8 shrink-0 place-items-center rounded-md bg-[#efeeff] text-[#5047cc]"><Icon size={16} strokeWidth={1.8} /></span><span className="min-w-0 flex-1">{question}</span><ArrowUpRight size={15} className="shrink-0 text-[#65738d] group-hover:text-indigo-700" /></button>
              })}
            </div>
          </section>

          <section>
            <SectionTitle title="Analytics Overview" detail="Key metrics from your connected database." action={<span className="mb-0.5 inline-flex items-center gap-1.5 rounded-full border border-[#e0e5ef] bg-white px-2.5 py-1 text-xs font-semibold text-[#53617b]"><span className="size-1.5 rounded-full bg-[#7770dc]" /> {Object.keys(metrics).length ? 'Last returned values' : 'Awaiting query data'}</span>} />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map(({ key, label, icon: Icon, tone }) => <article key={key} className={`${card} min-w-0 px-4 py-3.5`}>
                <div className="flex items-center gap-2.5"><span className={`grid size-8 shrink-0 place-items-center rounded-md ${tone}`}><Icon size={17} strokeWidth={1.8} /></span><h3 className="text-sm leading-[1.3] font-semibold text-[#3f4d67]">{label}</h3></div>
                <p className="mt-2 text-[26px] leading-none font-bold tracking-[-.04em] break-all" aria-label={metrics[key] === undefined ? 'Not available' : undefined}>{metrics[key] === undefined ? '—' : numbers.format(metrics[key])}</p>
                <p className="mt-2 text-sm text-[#596780]">{metrics[key] === undefined ? 'No data returned' : 'From query results'}</p>
              </article>)}
            </div>
          </section>

          <section>
            <SectionTitle title="Recent Queries" detail="Questions run in this browser session." action={<button className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-[#463dcc] hover:bg-[#eeedff]" onClick={() => go('Query History')}>View history <ArrowRight size={15} /></button>} />
            <HistoryRows entries={history.slice(0, 4)} onOpen={openEntry} />
          </section>
        </div>}

        {page === 'Query Workspace' && <>
          <PageIntro title="Query Workspace" description="Ask a question in plain English, then inspect the SQL and data behind the answer." icon={Terminal} />
          <form className={`${card} mb-5 p-4 sm:p-5`} onSubmit={run}>
            <label htmlFor="insight-question" className="flex items-center gap-2 text-sm font-semibold"><Sparkles size={17} className="text-indigo-700" /> Your question</label>
            <textarea ref={workspaceInput} id="insight-question" value={draft} onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void run() } }} rows={3} disabled={pending} placeholder="Ask anything about your transaction data..." className={`${input} mt-3 w-full resize-y py-3 leading-6`} />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-[#596780]">Enter to run · Shift + Enter for a new line</p><button className={primary} disabled={pending || !draft.trim()}>{pending ? <LoaderCircle size={17} className="motion-safe:animate-spin" /> : <ArrowRight size={17} />}{pending ? 'Running query…' : 'Run Query'}</button></div>
          </form>
          {!pending && !active && <details className={`${card} mb-5 px-4`}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold text-[#4338bd]"><ListOrdered size={17} /> Example questions <ChevronDown size={15} /></summary>
            <div className="flex flex-wrap gap-2 pb-4">{prompts.map(question => <button key={question} className={secondary} onClick={() => newQuery(question)}>{question}</button>)}</div>
          </details>}
          <WorkspaceResult key={active?.id ?? (pending ? 'running' : 'idle')} entry={active} pending={pending} notify={notify} />
        </>}

        {page === 'Query History' && <QueryHistory entries={history} onOpen={openEntry} />}
        {page === 'Database Schema' && <SchemaExplorer schema={schema} loading={schemaLoading} error={schemaError} refresh={() => void fetchSchema()} />}
        {page === 'Settings' && <>
          <PageIntro title="Settings" description="Manage the connection and review how this workspace stores queries." icon={Settings} />
          <div className="grid gap-4 md:grid-cols-2">
            <section className={`${card} min-w-0 p-5`}><h2 className="flex items-center gap-2 font-semibold"><Database className="text-indigo-700" size={17} /> FastAPI connection</h2><p className="mt-2 text-sm leading-6 text-[#596780]">This URL is configured by <code className="break-all">VITE_API_BASE_URL</code>. The health check confirms API reachability, not database access.</p><p className="mt-3 rounded-lg bg-[#f2f4fa] p-3 font-mono text-sm break-all">{API_URL}</p><div className="mt-4 flex flex-wrap items-center gap-3"><HealthPill health={health} /><button className={secondary} disabled={health === 'checking'} onClick={() => void checkHealth()}>Check connection</button></div></section>
            <section className={`${card} p-5`}><h2 className="flex items-center gap-2 font-semibold"><Clock3 className="text-indigo-700" size={17} /> Session history</h2><p className="mt-2 text-sm leading-6 text-[#596780]">The latest 30 queries and their results stay in this browser tab. They are not synced to a user account.</p><button className={`${secondary} mt-4`} disabled={!history.length || pending} onClick={() => { setHistory([]); setActive(undefined); notify('Session history cleared.') }}>Clear session history</button></section>
          </div>
        </>}
      </main>
    </div>
    {toast && <div className={`fixed right-4 bottom-4 z-30 flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-xl border bg-white px-4 py-1.5 text-sm font-semibold shadow-lg ${toast.error ? 'border-red-200 text-red-800' : 'border-indigo-200 text-[#342c97]'}`}><span role={toast.error ? 'alert' : 'status'}>{toast.message}</span><button className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-[#f1f3fb]" onClick={() => setToast(undefined)} aria-label="Dismiss notification"><X size={17} /></button></div>}
  </div>
}
