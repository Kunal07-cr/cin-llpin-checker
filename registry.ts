import { validateIdentifier } from './validation.js'

export type RegistryRecord = {
  id: string
  name: string
  status: string | null
  incorporated: string | null
  office: string | null
  source: 'MCA' | 'OGD'
  asOf: string
}
export type Verification =
  | { state: 'success'; record: RegistryRecord; checkedAt: string }
  | { state: 'unavailable' | 'failed'; message: string }

export const sources = {
  MCA: 'https://www.mca.gov.in/',
  OGD: 'https://www.data.gov.in/catalog/company-master-data',
}

function clean(value: unknown, max = 256): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= max &&
    !/[<>\p{Cc}\p{Cf}]/u.test(value)
  )
}
function date(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d\d-\d\d$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().startsWith(value) &&
    value <= '9999-12-31' &&
    value >= '0001-01-01' &&
    Date.parse(value) <= Date.now()
  )
}
// Rebuild a small allowlisted record. Never expose raw provider objects.
export function parseRecord(data: unknown, id: string): RegistryRecord | null {
  if (!data || typeof data !== 'object') return null
  const r = data as Record<string, unknown>
  if (
    r.id !== id ||
    !clean(r.name) ||
    !date(r.asOf) ||
    !(r.source === 'MCA' || (r.source === 'OGD' && id.length === 21))
  )
    return null
  const { status = null, office = null, incorporated = null } = r
  if (
    (status !== null && !clean(status, 100)) ||
    (office !== null && !clean(office, 1024)) ||
    (incorporated !== null && (!date(incorporated) || incorporated > r.asOf))
  )
    return null
  return {
    id,
    name: r.name,
    status,
    office,
    incorporated,
    source: r.source,
    asOf: r.asOf,
  }
}
export async function readJSON(
  response: Response,
  limit = 16384,
): Promise<unknown> {
  if (
    !/^application\/json(?:;|$)/i.test(
      response.headers.get('content-type') ?? '',
    ) ||
    !response.body
  )
    throw Error()
  const reader = response.body.getReader(),
    decoder = new TextDecoder('utf-8', { fatal: true })
  let size = 0,
    text = ''
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.length
      if (size > limit) throw Error()
      text += decoder.decode(value, { stream: true })
    }
    return JSON.parse(text + decoder.decode())
  } finally {
    void reader.cancel().catch(() => {})
  }
}

export const enabled = import.meta.env?.VITE_REGISTRY_ENABLED === 'true'
export const unavailable: Verification = {
  state: 'unavailable',
  message:
    'No authorized source is connected. Check the identifier on the MCA portal.',
}
const bad: Verification = {
  state: 'failed',
  message:
    'The response could not be matched to this identifier. Check MCA Master Data.',
}
export function createVerifier(
  active: boolean,
  request: typeof fetch = fetch,
  timeout = 8000,
) {
  const pending = new Map<string, Promise<Verification>>()
  async function run(id: string): Promise<Verification> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeout)
    try {
      const res = await request('/api/verify', {
        method: 'POST',
        body: JSON.stringify({ id }),
        headers: { 'Content-Type': 'application/json' },
        redirect: 'error',
        credentials: 'omit',
        cache: 'no-store',
        signal: controller.signal,
      })
      if ([401, 403].includes(res.status))
        return {
          state: 'unavailable',
          message: 'Registry access is not authorized.',
        }
      if (res.status === 429)
        return {
          state: 'unavailable',
          message: 'Request limit reached. Try again later.',
        }
      if (res.status === 404)
        return {
          state: 'unavailable',
          message:
            'No exact match in the available data. This does not establish non-registration.',
        }
      if (res.status === 503) return unavailable
      if ([408, 504].includes(res.status))
        return {
          state: 'unavailable',
          message: 'Registry request timed out. Try again later.',
        }
      if (res.status >= 500)
        return {
          state: 'unavailable',
          message: 'Registry service is temporarily unavailable.',
        }
      if (res.status !== 200) return bad
      const data = await readJSON(res).catch(() => null)
      if (controller.signal.aborted) throw Error()
      const record = parseRecord(data, id)
      return record
        ? { state: 'success', record, checkedAt: new Date().toISOString() }
        : bad
    } catch {
      return {
        state: 'unavailable',
        message: controller.signal.aborted
          ? 'Registry request timed out. Try again later.'
          : 'Connection interrupted. Try again later.',
      }
    } finally {
      clearTimeout(timer)
    }
  }
  return (raw: string): Promise<Verification> => {
    const row = validateIdentifier(raw)
    if (!row.formatValid)
      return Promise.resolve({
        state: 'failed',
        message: 'Correct the format first.',
      })
    if (!active) return Promise.resolve(unavailable)
    const id = row.normalizedInput
    const existing = pending.get(id)
    if (existing) return existing
    const task = run(id).finally(() => pending.delete(id))
    pending.set(id, task)
    return task
  }
}
export const verify = createVerifier(enabled)
