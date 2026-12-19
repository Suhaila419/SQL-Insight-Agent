import { useId, useState } from 'react'
import { AlertCircle, BarChart3, Check, ChevronDown, ChevronLeft, ChevronRight, Code2, Copy, Database, LoaderCircle, Search, Sparkles, Table2 } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { display, numeric, object, pipeline, text, type Entry, type ResultSet } from './insightApi'

export const card = 'rounded-xl border border-[#e1e6ef] bg-white shadow-[0_2px_5px_#18264a06]'
export const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#dce2ed] bg-white px-3.5 text-sm font-semibold text-[#33425e] hover:bg-[#f4f6fc] disabled:opacity-50'
export const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#443fe0] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#3732c7] disabled:cursor-not-allowed disabled:bg-[#6058c6]'
export const input = 'min-h-11 rounded-lg border border-[#dce2ed] bg-white px-3 text-sm text-[#1c2842] placeholder:text-[#65738d]'
const colors = ['#4f46e5', '#008197', '#a34594', '#ad511c', '#377647', '#446ab0', '#8b5a23', '#7053a1']

export function Empty({ title, description, icon: Icon = Database }: { title: string; description: string; icon?: typeof Database }) {
  return <div className="flex flex-col items-center px-5 py-7 text-center">
    <span className="mb-3 flex size-10 items-center justify-center rounded-lg bg-[#eef1fb] text-[#52649a]"><Icon size={19} aria-hidden="true" /></span>
    <p className="text-sm font-semibold text-[#23304c]">{title}</p>
    <p className="mt-1 max-w-md text-sm leading-6 text-[#596780]">{description}</p>
  </div>
}

function chartConfig(set: ResultSet) {
  const meta = set.visualization
  const setup = object(meta?.config) ?? object(meta?.data_config) ?? object(meta?.chart_config) ?? {}
  const config = { ...meta, ...object(meta?.encoding), ...setup }
  const rawType = text(config.type) ?? text(config.chart_type) ?? text(config.chart)
  const typeToken = rawType?.toLowerCase().replace(/[_ -]?chart$/, '')
  if (config.enabled === false || config.suitable === false || config.recommended === false || (typeToken && !['bar','line','pie'].includes(typeToken))) return undefined
  const field = (...values: unknown[]) => {
    for (const value of values) {
      const current = text(value) ?? text(object(value)?.field) ?? text(object(value)?.column)
      if (current) return current
    }
  }
  const dates = (v: unknown) => typeof v === 'string' && /^\d{4}[-/]\d{2}(?:[-/]\d{2})?(?:$|T)/.test(v)
  const xHint = field(config.x, config.x_axis, config.x_key, config.xKey, config.x_column, config.label_column, config.nameKey, config.names)
  const yHint = field(config.y, config.y_axis, config.y_key, config.yKey, config.y_column, config.value_column, config.dataKey, config.values)
  const numericColumn = (name: string) => set.rows.every(row => numeric(row[name]) !== undefined)
  if (set.rows.length < 2 || set.rows.length > 500 || (xHint && !set.columns.includes(xHint)) || (yHint && !set.columns.includes(yHint))) return undefined
  const x = xHint ?? set.columns.find(name => set.rows.every(row => typeof row[name] === 'string' && numeric(row[name]) === undefined && Boolean(text(row[name]))))
  const y = yHint ?? set.columns.find(name => name !== x && !/(^|_)id$/.test(name.toLowerCase()) && numericColumn(name))
  if (!x || !y || x === y || !numericColumn(y) || set.rows.some(row => typeof row[x] !== 'string' && typeof row[x] !== 'number' || !String(row[x]).trim())) return undefined
  const type = typeToken ?? (set.rows.every(row => dates(row[x])) ? 'line' : 'bar')
  if (type === 'line' && !xHint && !set.rows.every(row => dates(row[x]))) return undefined
  const data = set.rows.map(row => ({ label: display(row[x]), value: numeric(row[y])! }))
  if (new Set(data.map(row => row.label)).size !== data.length) return undefined
  if (type === 'pie' && (data.length > colors.length || data.some(row => row.value < 0) || !data.some(row => row.value > 0))) return undefined
  if (type === 'line' && data.every(row => dates(row.label))) data.sort((a, b) => a.label.localeCompare(b.label))
  return { type, data, x, y, title: text(config.title) }
}

function Chart({ set }: { set: ResultSet }) {
  const chart = chartConfig(set)
  if (!chart) return <Empty title="No suitable chart for these results" description="A chart needs at least two distinct labels and a numeric measure. Use the table to inspect all returned values." icon={BarChart3} />
  const axes = <><CartesianGrid stroke="#e6eaf4" vertical={false} /><XAxis dataKey="label" tick={{ fill: '#505e77', fontSize: 12 }} minTickGap={22} /><YAxis tick={{ fill: '#505e77', fontSize: 12 }} width={68} /><Tooltip formatter={(value) => [value, chart.y]} /><Legend /></>
  return <div className="px-3 py-4 sm:px-5" role="group" aria-label={`${chart.type} chart: ${chart.y} by ${chart.x}`}>
    <p className="mb-3 text-sm font-semibold">{chart.title ?? `${chart.y} by ${chart.x}`}</p>
    <div className="h-[330px] min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        {chart.type === 'pie' ? <PieChart><Tooltip /><Legend /><Pie data={chart.data} dataKey="value" nameKey="label" outerRadius="68%" isAnimationActive={false}>{chart.data.map((item, i) => <Cell key={item.label} fill={colors[i]} />)}</Pie></PieChart> :
          chart.type === 'line' ? <LineChart data={chart.data} margin={{ top: 8, right: 16, bottom: 8 }} >{axes}<Line name={chart.y} type="linear" dataKey="value" stroke={colors[0]} strokeWidth={2.5} isAnimationActive={false} /></LineChart> :
            <BarChart data={chart.data} margin={{ top: 8, right: 16, bottom: 8 }}>{axes}<Bar name={chart.y} dataKey="value" fill={colors[0]} radius={[4, 4, 0, 0]} isAnimationActive={false} /></BarChart>}
      </ResponsiveContainer>
    </div>
  </div>
}

function ResultTable({ set }: { set: ResultSet }) {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<{ column: string; desc: boolean }>()
  const [page, setPage] = useState(0)
  const size = 10
  const rows = set.rows.filter(row => set.columns.some(column => display(row[column]).toLowerCase().includes(search.trim().toLowerCase())))
  if (sort) rows.sort((a, b) => {
    const order = sort.desc ? -1 : 1
    const av = a[sort.column], bv = b[sort.column], an = numeric(av), bn = numeric(bv)
    if (av == null || bv == null) return av == null ? bv == null ? 0 : 1 : -1
    return order * (an !== undefined && bn !== undefined ? an - bn : display(av).localeCompare(display(bv), undefined, { numeric: true }))
  })
  if (!set.rows.length) return <Empty title="No rows returned" description="The response did not include any data rows for this result." icon={Table2} />
  return <>
    <div className="border-b border-[#e8ecf4] px-4 py-3"><label className="relative block max-w-xs"><Search className="absolute left-3 top-3.5 text-[#63718a]" size={16} /><input aria-label="Search result rows" placeholder="Search rows…" className={`${input} w-full pl-9`} value={search} onChange={event => { setSearch(event.target.value); setPage(0) }} /></label></div>
    {!rows.length ? <Empty title="No matching rows" description="Try a different search term." icon={Search} /> :
      <div className="max-w-full overflow-auto focus-visible:outline-2 focus-visible:outline-indigo-600" tabIndex={0} role="region" aria-label="Scrollable query results">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#f5f7fc]"><tr>{set.columns.map(column => <th key={column} className="whitespace-nowrap px-4" aria-sort={sort?.column === column ? sort.desc ? 'descending' : 'ascending' : 'none'}><button className="min-h-11 text-left font-semibold hover:text-indigo-700" onClick={() => { setSort({ column, desc: sort?.column === column && !sort.desc }); setPage(0) }}>{column} <span aria-hidden="true">{sort?.column === column ? sort.desc ? '↓' : '↑' : '↕'}</span></button></th>)}</tr></thead>
          <tbody>{rows.slice(page * size, (page + 1) * size).map((row, i) => <tr key={i} className="border-t border-[#edf0f6]">{set.columns.map(column => <td key={column} className="max-w-[24rem] min-w-[8rem] px-4 py-3 break-words">{display(row[column])}</td>)}</tr>)}</tbody>
        </table>
      </div>}
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e8ecf4] px-4 py-2 text-sm text-[#596780]">
      <span>{rows.length ? `${page * size + 1}–${Math.min((page + 1) * size, rows.length)} of ${rows.length} rows` : '0 rows'}</span>
      <div className="flex gap-2"><button className={secondary} aria-label="Previous result page" disabled={page === 0} onClick={() => setPage(page - 1)}><ChevronLeft size={16} /></button><button className={secondary} aria-label="Next result page" disabled={(page + 1) * size >= rows.length} onClick={() => setPage(page + 1)}><ChevronRight size={16} /></button></div>
    </div>
  </>
}

function SqlViewer({ sql, notify }: { sql: string; notify: (message: string, error?: boolean) => void }) {
  const [open, setOpen] = useState(true)
  const id = useId()
  const pattern = /(--[^\n]*|'(?:''|[^'])*'|\b(?:SELECT|DISTINCT|FROM|WHERE|GROUP BY|ORDER BY|HAVING|COUNT|SUM|AVG|MIN|MAX|TOP|AS|JOIN|ON|CASE|WHEN|THEN|END|WITH|AND|OR|DESC|ASC|INNER|LEFT|RIGHT|UNION|ALL|IS|NULL|NOT|IN|OVER|PARTITION BY)\b|\b\d+(?:\.\d+)?\b)/gi
  async function copy() {
    try { await navigator.clipboard.writeText(sql); notify('SQL copied to clipboard.') }
    catch { notify('Could not copy SQL. You can select and copy the code manually.', true) }
  }
  return <section className={`${card} overflow-hidden`}>
    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2">
      <button className="flex min-h-11 items-center gap-2 text-sm font-semibold" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}><Code2 size={17} className="text-indigo-700" /> Generated SQL <ChevronDown size={15} className={open ? '' : '-rotate-90'} /></button>
      <button className={secondary} onClick={copy}><Copy size={15} /> Copy SQL</button>
    </div>
    <pre id={id} hidden={!open} className="overflow-auto bg-[#121c34] px-5 py-4 text-sm leading-7 text-[#ecf1ff]" tabIndex={open ? 0 : -1}><code>{sql.split(pattern).map((token, i) => <span key={i} className={i % 2 === 0 ? '' : token.startsWith('--') ? 'text-[#b2bfd8]' : token.startsWith("'") ? 'text-[#8ee6be]' : /^\d/.test(token) ? 'text-[#ffc299]' : 'text-[#b9b1ff]'}>{token}</span>)}</code></pre>
  </section>
}

export function WorkspaceResult({ entry, pending, notify }: { entry?: Entry; pending: boolean; notify: (message: string, error?: boolean) => void }) {
  const [setIndex, setSetIndex] = useState(0)
  const [view, setView] = useState<'table' | 'chart'>('table')
  const result = entry?.result
  const set = result?.sets[setIndex]
  const steps = result?.steps ?? {}
  const error = entry?.error ?? result?.error
  const sql = set?.sql ?? result?.sql
  return <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_272px]">
    <div className="min-w-0 space-y-5">
      <section className={card} aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e8ecf4] px-5 py-4"><h2 className="flex items-center gap-2 font-semibold"><Sparkles className="text-indigo-700" size={18} /> AI Answer</h2>{(pending || entry) && <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${error ? 'bg-red-50 text-red-800' : pending ? 'bg-indigo-50 text-indigo-800' : 'bg-emerald-50 text-emerald-800'}`}>{pending ? 'Running' : error ? 'Failed' : result?.status ?? 'Completed'}</span>}</div>
        {pending ? <div className="flex items-center gap-3 px-5 py-8 text-sm text-[#596780]"><LoaderCircle className="motion-safe:animate-spin text-indigo-700" size={19} /> Waiting for the agent’s response…</div> :
          error ? <div role="alert" className="flex gap-2 px-5 py-5 text-sm leading-6 break-words text-red-800"><AlertCircle size={18} className="mt-1 shrink-0" /> <p>{error}</p></div> :
          !result ? <Empty icon={Sparkles} title="Your answer will appear here" description="Run a question to see the agent’s answer, generated SQL, and returned data." /> :
          <p className="px-5 py-5 text-sm leading-7 whitespace-pre-wrap break-words">{result.answer ?? 'The API did not include a narrative answer.'}</p>}
        {result && <div className="flex flex-wrap gap-x-5 gap-y-1 border-t border-[#e8ecf4] px-5 py-3 text-sm text-[#596780]"><span>Returned rows: <b className="text-[#263450]">{result.count ?? '—'}</b></span><span>Attempts: <b className="text-[#263450]">{result.attempts ?? '—'}</b></span></div>}
      </section>
      {sql && <SqlViewer key={sql} sql={sql} notify={notify} />}
      {result && set && (!error || set.rows.length > 0 || result.sets.length > 1) && <section className={`${card} min-w-0 overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8ecf4] px-4 py-2.5">
          <h2 className="font-semibold">Query results</h2>
          <div className="flex gap-1 rounded-lg bg-[#eef1f8] p-1" role="group" aria-label="Result view">{(['table', 'chart'] as const).map(name => {
            const Icon = name === 'table' ? Table2 : BarChart3
            return <button key={name} aria-pressed={view === name} className={`flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold capitalize ${view === name ? 'bg-white text-indigo-800 shadow-sm' : 'text-[#52617b]'}`} onClick={() => setView(name)}><Icon size={15} />{name}</button>
          })}</div>
        </div>
        {result.sets.length > 1 && <div className="border-b border-[#e8ecf4] px-4 py-3"><select className={`${input} max-w-full`} aria-label="Select result set" value={setIndex} onChange={event => setSetIndex(Number(event.target.value))}>{result.sets.map((item, i) => <option key={i} value={i}>{item.label ?? 'Primary result'}</option>)}</select></div>}
        {set.error ? <p role="alert" className="px-4 py-4 text-sm break-words text-red-800">{set.error}</p> : view === 'table' ? <ResultTable key={setIndex} set={set} /> : <Chart set={set} />}
      </section>}
    </div>
    <section className={`${card} px-5 py-4`}>
      <h2 className="font-semibold">Execution pipeline</h2>
      <p className="mt-1 text-sm leading-6 text-[#596780]">{Object.keys(steps).length ? 'Stages reported by the API.' : pending ? 'FastAPI returns a final response. Live step status is not available.' : entry ? 'No per-step execution status was returned.' : 'Stages the agent uses to answer your question.'}</p>
      <ol className="mt-4 space-y-0.5">{pipeline.map((label, i) => {
        const state = steps[i]
        return <li key={label} className="flex min-h-10 items-center gap-2.5 text-sm"><span className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${state === 'failed' ? 'border-red-200 bg-red-50 text-red-800' : state === 'complete' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : state === 'active' ? 'border-indigo-200 bg-indigo-50 text-indigo-800' : 'border-[#dce2ed] text-[#596780]'}`}>{state === 'complete' ? <Check size={13} /> : state === 'failed' ? <AlertCircle size={13} /> : state === 'active' ? <LoaderCircle size={13} /> : i + 1}</span><span>{label}{state && <span className="sr-only">: {state}</span>}</span></li>
      })}</ol>
    </section>
  </div>
}
