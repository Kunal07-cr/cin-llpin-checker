import { describe, expect, it, vi, afterEach } from 'vitest'
import handler from '../../api/verify'
import config from '../../vercel.json'
import { createVerifier } from '../services/registry'

const origin = 'https://example.test'
const post = (id: string, from = origin) =>
  handler.fetch(
    new Request(origin + '/api/verify', {
      method: 'POST',
      headers: { origin: from, 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    }),
  )
afterEach(() => vi.unstubAllEnvs())
describe('Vercel entry', () => {
  it('does not serve HTML on API and asset paths', () => {
    const route = new RegExp('^' + config.rewrites[0]!.source + '$')
    for (const path of [
      '/api',
      '/api/verify',
      '/assets/app.js',
      '/logo.svg',
      '/not-found.json',
    ])
      expect(route.test(path)).toBe(false)
    for (const path of ['/', '/guide', '/checker/details'])
      expect(route.test(path)).toBe(true)
  })
  it('limits requests to same-origin POST', async () => {
    expect(
      (await handler.fetch(new Request(origin + '/api/verify'))).status,
    ).toBe(405)
    expect((await post('AAA-1234', 'https://other.example')).status).toBe(403)
    expect((await post('AAA1234')).status).toBe(400)
  })
  it.each(['AAA-1234', 'L17110MH1973PLC019786'])(
    'handles missing access for %s',
    async (id) => {
      for (const key of ['MCA_LLPS', 'MCA_COMPANIES', 'OGD_API_KEY'])
        vi.stubEnv(key, '')
      const res = await post(id)
      expect(res.status).toBe(503)
      expect(res.headers.get('cache-control')).toBe('no-store')
    },
  )
  it('integrates with the browser client using a test-only record', async () => {
    const id = 'ABC-1234'
    vi.stubEnv(
      'MCA_LLPS',
      JSON.stringify([
        { id, source: 'MCA', name: 'Unit test fixture', asOf: '2025-01-01' },
      ]),
    )
    const client = createVerifier(true, async (url, options) => {
      expect(url).toBe('/api/verify')
      const headers = new Headers(options?.headers)
      headers.set('origin', origin)
      return handler.fetch(new Request(origin + url, { ...options, headers }))
    })
    expect(await client(id)).toMatchObject({
      state: 'success',
      record: { id, office: null },
    })
  })
})
