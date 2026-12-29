import { parseRecord, readJSON } from '../src/services/registry.js'
import { validateIdentifier } from '../src/services/validation.js'

type Settings = Record<string, string | undefined>
declare const process: { env: Settings }
const reply = (status: number, data: unknown = null) =>
  Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
// Only an operator-approved, dated data extract is allowed. No browser-provided URLs.
export async function lookup(
  id: string,
  env: Settings,
  request: typeof fetch = fetch,
) {
  const row = validateIdentifier(id)
  if (!row.formatValid || id !== row.normalizedInput) return reply(400)
  const source = row.identifierType === 'CIN' ? 'MCA_COMPANIES' : 'MCA_LLPS'
  const raw = env[source]
  if (raw) {
    try {
      const records: unknown = JSON.parse(raw)
      if (!Array.isArray(records)) return reply(422)
      const matches = records.filter((r) => r?.id === id)
      if (matches.length > 1) return reply(422)
      if (matches.length === 1) {
        const verified = parseRecord(matches[0], id)
        return verified ? reply(200, verified) : reply(422)
      }
      if (source === 'MCA_LLPS' || !env.OGD_RESOURCE_ID) return reply(404)
    } catch {
      return reply(422)
    }
  }
  const { OGD_RESOURCE_ID: resource, OGD_API_KEY: key, OGD_AS_OF: asOf } = env
  if (
    source !== 'MCA_COMPANIES' ||
    !key ||
    !resource ||
    !asOf ||
    !/^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.test(
      resource,
    )
  )
    return reply(503)
  // Optional OGD company dataset only. Enable after confirming the field contract
  // and permitted use for the specific resource. No portal automation.
  const url = new URL('https://api.data.gov.in/resource/' + resource)
  url.search = new URLSearchParams({
    'api-key': key,
    format: 'json',
    'filters[cin]': id,
    limit: '2',
  }).toString()
  const signal = AbortSignal.timeout(5500)
  try {
    const res = await request(url, {
      signal,
      redirect: 'error',
      cache: 'no-store',
      credentials: 'omit',
    })
    if (!res.ok)
      return reply([401, 403, 429, 504].includes(res.status) ? res.status : 502)
    const data = (await readJSON(res, 65536).catch(() => null)) as {
      records?: unknown
      total?: unknown
    } | null
    if (signal.aborted) return reply(504)
    if (!Array.isArray(data?.records)) return reply(422)
    if (!data.records.length) return reply(404)
    if (
      data.records.length !== 1 ||
      (data.total !== undefined && String(data.total) !== '1')
    )
      return reply(422)
    const r = data.records[0]
    const record = parseRecord(
      {
        id: r?.cin,
        name: r?.companyname,
        status: r?.companystatus,
        incorporated: r?.dateofregistration,
        office: r?.registered_office_address,
        source: 'OGD',
        asOf,
      },
      id,
    )
    return record ? reply(200, record) : reply(422)
  } catch {
    return reply(signal.aborted ? 504 : 502)
  }
}
export default async function verify(request: Request) {
  if (request.method !== 'POST') return reply(405)
  if (request.headers.get('origin') !== new URL(request.url).origin)
    return reply(403)
  try {
    const data = (await readJSON(
      new Response(request.body, { headers: request.headers }),
      128,
    )) as { id?: unknown }
    if (typeof data?.id !== 'string') return reply(400)
    return await lookup(data.id, process.env)
  } catch {
    return reply(400)
  }
}
