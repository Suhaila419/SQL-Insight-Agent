/// <reference types="vite/client" />

export const API_URL = (import.meta.env.VITE_API_BASE_URL?.trim() || 'http://127.0.0.1:8000').replace(/\/+$/, '')
export const prompts = [
  'What is the total transaction amount?',
  'Show the top 5 customers by total spending.',
  'What is the average transaction amount?',
  'Which customers have the highest number of transactions?',
  'Show the monthly transaction trends.',
]
export const metricKeys = ['total_transactions', 'total_spending', 'average_transaction_amount', 'total_customers'] as const
export type MetricKey = typeof metricKeys[number]
export type Obj = Record<string, unknown>
export const object = (value: unknown): Obj | undefined => value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Obj : undefined
export const text = (value: unknown) => typeof value === 'string' && value.trim() ? value.trim() : undefined
export const numeric = (value: unknown) => (typeof value === 'number' || (typeof value === 'string' && /^[-+]?\d+(\.\d+)?([eE][-+]?\d+)?$/.test(value.trim()))) && Number.isFinite(Number(value)) ? Number(value) : undefined
const count = (value: unknown) => { const n = numeric(value); return n !== undefined && Number.isInteger(n) && n >= 0 ? n : undefined }
export const display = (value: unknown): string => value == null ? '—' : typeof value === 'object' ? JSON.stringify(value) : String(value)
const failed = (status: unknown) => status === false || /^(error|fail(?:ed|ure)?|invalid|timeout|unsuccessful|execution_error|sql_error)$/i.test(text(status) ?? '')
const errorText = (value: unknown): string | undefined => text(value) ?? (Array.isArray(value) ? value.map(errorText).filter(Boolean).join('; ') || undefined : text(object(value)?.msg) ?? text(object(value)?.message))

export async function request(path: string, init: RequestInit = {}, timeout = 15000): Promise<unknown> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeout)
  try {
    const response = await fetch(`${API_URL}${path}`, { ...init, signal: controller.signal })
    if (path === '/' && response.ok) return true
    const payload: unknown = await response.json().catch(() => null)
    if (!response.ok) {
      const body = object(payload)
      throw new Error(errorText(body?.detail) ?? errorText(body?.error) ?? errorText(body?.message) ?? `The API returned HTTP ${response.status}.`)
    }
    if (payload === null) throw new Error('The API did not return a valid JSON response.')
    return payload
  } catch (error) {
    if (controller.signal.aborted) throw new Error('The request timed out. Try again or ask a more specific question.')
    if (error instanceof TypeError) throw new Error('Could not reach FastAPI. Check the server URL and CORS configuration, then try again.')
    throw error
  } finally {
    window.clearTimeout(timer)
  }
}

export type ResultSet = { columns: string[]; rows: Obj[]; count?: number; sql?: string; visualization?: Obj; label?: string; error?: string }
export type StepState = 'complete' | 'active' | 'failed' | 'pending'
export type QueryResult = { status?: string; answer?: string; sql?: string; count?: number; attempts?: number; sets: ResultSet[]; error?: string; metrics: Partial<Record<MetricKey, number>>; steps: Partial<Record<number, StepState>> }
export type Entry = { id: string; question: string; time: number; result?: QueryResult; error?: string }
export const pipeline = ['Understanding the question', 'Analyzing database schema', 'Generating SQL query', 'Validating and executing SQL', 'Analyzing results', 'Generating the final answer']
const stages = ['understanding_question', 'analyzing_schema', 'generating_sql', 'executing_sql', 'analyzing_results', 'generating_answer']
const states: Record<string, StepState> = { complete:'complete', completed:'complete', success:'complete', active:'active', running:'active', in_progress:'active', failed:'failed', error:'failed', pending:'pending', skipped:'pending' }
const key = (str: string) => str.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')

function resultSet(value: Obj, i?: number): ResultSet {
  const rows = Array.isArray(value.rows) ? value.rows.filter(r => Array.isArray(r) || object(r)) : []
  const declared = Array.isArray(value.columns) ? value.columns.map(c => text(c) ?? text(object(c)?.name) ?? text(object(c)?.column_name)) : []
  const positional = rows.reduce((max, row) => Array.isArray(row) ? Math.max(max, row.length) : max, 0)
  const columns = [...new Set([
    ...Array.from({length: Math.max(declared.length, positional)}, (_, j) => declared[j] ?? `Column ${j + 1}`),
    ...rows.flatMap(r => Object.keys(object(r) ?? {})),
  ])]
  return {
    columns, rows: rows.map(r => Array.isArray(r) ? Object.fromEntries(r.map((item, j) => [columns[j], item])) : object(r) ?? {}),
    count: count(value.row_count), sql: text(value.sql_query) ?? text(value.sql), visualization: object(value.visualization),
    label: text(value.question) ?? text(value.sub_question) ?? text(value.label) ?? (i !== undefined ? `Result ${i + 1}` : undefined),
    error: errorText(value.error) ?? (failed(value.status) ? errorText(value.message) ?? 'SQL execution failed.' : undefined),
  }
}

export function normalizeResult(raw: unknown): QueryResult {
  const root = object(raw)
  if (!root) throw new Error('The API returned an unexpected query response.')
  const data = { ...root, ...object(root.result), ...object(root.data) }
  const error = errorText(data.error) ?? (failed(data.status) ? errorText(data.detail) ?? errorText(data.message) ?? errorText(data.final_answer) ?? 'SQL execution failed.' : undefined)
  const main = resultSet(data)
  const subResults = Array.isArray(data.query_results) ? data.query_results : Object.entries(object(data.query_results) ?? {}).map(([label, value]) => ({ label, ...object(value) }))
  const children = subResults.flatMap((item, i) => {
    const value = object(item)
    return value ? [resultSet({ ...value, ...object(value.result), ...object(value.data), ...object(value.query_result) }, i)] : []
  })
  const sets = main.rows.length || main.columns.length ? [main, ...children] : children.length ? children : [main]
  if (main.visualization && !sets[0].visualization) sets[0].visualization = main.visualization
  const answer = text(data.final_answer) ?? text(data.answer)
  const metrics: QueryResult['metrics'] = {}
  for (const source of [data, object(data.analytics), object(data.metrics), object(data.overview), ...sets.filter(set => !set.error && set.rows.length === 1).map(set => set.rows[0])]) {
    for (const [name, value] of Object.entries(source ?? {})) {
      const nameKey = key(name)
      const metric = ({ total_transaction_amount: 'total_spending', avg_transaction_amount: 'average_transaction_amount' } as Record<string, MetricKey>)[nameKey] ?? metricKeys.find(k => k === nameKey)
      const n = numeric(value)
      if (metric && n !== undefined) metrics[metric] = n
    }
  }
  if (!error && !answer && !main.sql && !Array.isArray(data.rows) && !Array.isArray(data.columns) && main.count === undefined && !children.length && !Object.keys(metrics).length) throw new Error(errorText(data.detail) ?? 'The API response did not include an answer, SQL, or query results.')
  const steps: QueryResult['steps'] = {}
  const rawSteps = data.steps ?? data.execution_steps ?? data.progress
  const stepItems = Array.isArray(rawSteps) ? rawSteps.map((v, i) => [String(i), v]) : Object.entries(object(rawSteps) ?? {})
  for (const [index, value] of stepItems) {
    const detail = object(value)
    const label = text(detail?.name) ?? text(detail?.stage) ?? text(detail?.step) ?? index
    const id = /^[0-5]$/.test(label) ? Number(label) : stages.findIndex((stage, i) => [stage, key(pipeline[i])].includes(key(label)))
    const state = states[key(text(detail?.status ?? detail?.state ?? value) ?? '')]
    if (id >= 0 && state) steps[id] = state
  }
  return { status: text(data.status), sql: main.sql, answer, sets, error: error ?? (children.length > 0 && children.every(child => child.error) && !main.rows.length ? children[0].error : undefined), count: main.count ?? (sets.length === 1 ? sets[0].count ?? (sets[0].columns.length || Array.isArray(data.rows) ? sets[0].rows.length : undefined) : undefined), attempts: count(data.attempts), metrics, steps }
}

export type SchemaTable = { name: string; columns: { name: string; type?: string; reference?: string }[]; relationships: string[] }
const knownNames = ['dbo.transactions_data', 'dbo.cards_data', 'dbo.users_data']
export const knownTables: SchemaTable[] = knownNames.map(name => ({ name, columns: [], relationships: [] }))
export function normalizeSchema(raw: unknown): SchemaTable[] {
  const root = object(raw)
  if (failed(root?.status) || root?.error) throw new Error(errorText(root?.error) ?? errorText(root?.message) ?? 'The API could not retrieve the schema.')
  const schema = root?.tables ?? object(root?.schema)?.tables ?? root?.schema ?? object(root?.data)?.tables ?? root?.data ?? raw
  const entries = Array.isArray(schema) ? schema.map(value => ['', value] as const) : Object.entries(object(schema) ?? {}).filter(([name, value]) => name.includes('.') || name.endsWith('_data') || Array.isArray(object(value)?.columns) || object(value)?.columns)
  if (!entries.length && !Array.isArray(schema) && !('tables' in (root ?? {})) && !('tables' in (object(root?.schema) ?? {}))) throw new Error('The API response did not include table definitions.')
  const relations = (value: unknown) => Array.isArray(value) ? value.map(display) : value != null ? [display(value)] : []
  return entries.flatMap(([name, value]) => {
    const table = object(value)
    const label = text(table?.name) ?? text(table?.table_name) ?? text(table?.table) ?? text(value) ?? text(name)
    if (!label) return []
    const rawColumns = table?.columns ?? (name ? value : undefined)
    const columns = Array.isArray(rawColumns) ? rawColumns.map(v => ['', v] as const) : Object.entries(object(rawColumns) ?? {})
    const schemaName = text(table?.schema) ?? text(table?.table_schema) ?? (knownNames.includes(`dbo.${label}`) ? 'dbo' : undefined)
    const fullName = schemaName && !label.includes('.') ? `${schemaName}.${label}` : label
    const rootRelations = root?.relationships ?? object(root?.schema)?.relationships
    const matching = Array.isArray(rootRelations) ? rootRelations.filter(r => {
      const relation = object(r)
      return [relation?.table, relation?.source_table, relation?.from_table, relation?.referenced_table, relation?.to_table, relation?.target_table].some(t => t === label || t === fullName)
    }) : object(rootRelations)?.[fullName] ?? object(rootRelations)?.[label]
    return [{ name: fullName, relationships: [...relations(table?.relationships ?? table?.foreign_keys), ...relations(matching)], columns: columns.flatMap(([field, v]) => {
      const column = object(v)
      const name = text(column?.name) ?? text(column?.column_name) ?? text(column?.column) ?? text(field) ?? text(v)
      return name ? [{ name, type: text(column?.type) ?? text(column?.data_type) ?? (field ? text(v) : undefined), reference: column?.references == null && column?.foreign_key == null ? undefined : display(column?.references ?? column?.foreign_key) }] : []
    }) }]
  })
}
