import { expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import verify, { lookup } from '../../netlify/functions/verify'
import {
  createVerifier,
  parseRecord,
  readJSON,
  enabled,
} from '../services/registry'
import { validateBatch } from '../services/validation'
import { RegistryStatus } from '../components/Verification'
import Results from '../components/Results'

const cin = 'U12345MH2020PTC123456',
  llp = 'ABC-0001'
const fixture = {
  id: cin,
  source: 'MCA',
  name: 'Test fixture',
  asOf: '2025-05-01',
}
const settings = {
  OGD_RESOURCE_ID: '00000000-0000-0000-0000-000000000000',
  OGD_API_KEY: 'fixture-secret',
  OGD_AS_OF: fixture.asOf,
}
it.each([cin, llp])(
  'connects service to approved snapshot adapter for %s',
  async (id) => {
    const env = {
      [id === cin ? 'MCA_COMPANIES' : 'MCA_LLPS']: JSON.stringify([
        { ...fixture, id },
      ]),
    }
    const result = await createVerifier(true, async (_, opts) =>
      lookup(JSON.parse(String(opts?.body)).id, env),
    )(id)
    expect(result.state).toBe('success')
    const html = renderToStaticMarkup(<RegistryStatus value={result} />)
    expect(html).toContain('Verification successful')
    expect(html).toContain('Unavailable')
    expect(html).toContain('Last checked')
    expect(html).toContain(fixture.name)
  },
)
it('does not call a service when disabled or format invalid', async () => {
  const call = vi.fn()
  expect((await createVerifier(false, call)(llp)).state).toBe('unavailable')
  expect((await createVerifier(true, call)('bad')).state).toBe('failed')
  expect(call).not.toHaveBeenCalled()
})
it('rejects a missing configuration and scopes the company adapter', async () => {
  expect((await lookup(cin, {})).status).toBe(503)
  expect((await lookup(llp, settings)).status).toBe(503)
  expect(
    (await lookup(cin, { ...settings, OGD_RESOURCE_ID: '../path' })).status,
  ).toBe(503)
})
it('requests one exact company and strips private fields', async () => {
  const res = await lookup(cin, settings, async (url, opts) => {
    const u = new URL(String(url))
    expect(u.origin).toBe('https://api.data.gov.in')
    expect(u.searchParams.get('filters[cin]')).toBe(cin)
    expect(opts?.redirect).toBe('error')
    return Response.json({
      records: [
        {
          cin,
          companyname: 'Test fixture',
          companystatus: 'Test',
          dateofregistration: '2020-01-01',
          registered_office_address: 'Test office',
          contact: 'private',
        },
      ],
    })
  })
  expect(await res.json()).toEqual({
    id: cin,
    source: 'OGD',
    asOf: fixture.asOf,
    name: fixture.name,
    office: 'Test office',
    incorporated: '2020-01-01',
    status: 'Test',
  })
})
it.each([
  null,
  {},
  [],
  { ...fixture, id: llp },
  { ...fixture, name: '' },
  { ...fixture, office: '<tag>' },
  { ...fixture, status: 5 },
  { ...fixture, source: 'unknown' },
  { ...fixture, asOf: '2999-01-01' },
  { ...fixture, incorporated: '2025-02-29' },
  { ...fixture, incorporated: '2025-09-30' },
])('fails closed on malformed record %#', async (data) => {
  expect(parseRecord(data, cin)).toBeNull()
  expect(
    (await createVerifier(true, async () => Response.json(data))(cin)).state,
  ).toBe('failed')
})
it.each([401, 403, 404, 408, 429, 500, 502, 503, 504])(
  'does not leak provider body on %i',
  async (status) => {
    const value = await createVerifier(
      true,
      async () => new Response('sensitive', { status }),
    )(cin)
    expect(value.state).toBe('unavailable')
    expect(JSON.stringify(value)).not.toContain('sensitive')
  },
)
it('handles a dropped connection and releases pending requests', async () => {
  const call = vi.fn(async () => {
    throw Error('private')
  })
  const send = createVerifier(true, call)
  const both = await Promise.all([send(llp), send(' abc-0001 ')])
  expect(call).toHaveBeenCalledTimes(1)
  expect(both[0].state).toBe('unavailable')
  await send(llp)
  expect(call).toHaveBeenCalledTimes(2)
})
it('aborts a slow request', async () => {
  const send = createVerifier(
    true,
    (_, opts) =>
      new Promise((_, reject) =>
        opts?.signal?.addEventListener('abort', () => reject(Error())),
      ),
    5,
  )
  expect(await send(cin)).toMatchObject({
    state: 'unavailable',
    message: expect.stringContaining('timed out'),
  })
})
it('rejects wrong MIME, malformed JSON and excessive responses', async () => {
  for (const response of [
    new Response('ok'),
    new Response('{', { headers: { 'content-type': 'application/json' } }),
    Response.json('x'.repeat(20000)),
  ]) {
    await expect(readJSON(response)).rejects.toThrow()
  }
})
it.each([[], [{}, {}], [{ cin: 'different', companyname: 'Test' }]])(
  'never selects an arbitrary upstream result %#',
  async (...records) => {
    const response = await lookup(cin, settings, async () =>
      Response.json({ records }),
    )
    expect(response.status).not.toBe(200)
  },
)
it('returns no secrets from upstream exceptions', async () => {
  const res = await lookup(cin, settings, async (url) => {
    throw Error(String(url))
  })
  expect(res.status).toBe(502)
  expect(await res.text()).not.toContain(settings.OGD_API_KEY)
})
it('blocks duplicate and malformed server snapshots', async () => {
  for (const raw of ['invalid', JSON.stringify([fixture, fixture])])
    expect((await lookup(cin, { MCA_COMPANIES: raw })).status).toBe(422)
})
it('restricts method, origin, body and identifier on the server', async () => {
  const origin = 'https://example.test'
  expect((await verify(new Request(origin))).status).toBe(405)
  for (const [site, id, status] of [
    ['https://elsewhere.test', cin, 403],
    [origin, 'bad', 400],
    [origin, 'X'.repeat(500), 400],
  ] as const) {
    const req = new Request(origin + '/api/verify', {
      method: 'POST',
      headers: { origin: site, 'content-type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    expect((await verify(req)).status).toBe(status)
  }
})
it('connects format results to the UI without asserting verification or interpreting markup', () => {
  const html = renderToStaticMarkup(
    <Results
      rows={validateBatch(cin + '\n' + llp + '\n<script>bad</script>')}
    />,
  )
  expect(html).toContain('Valid format')
  if (enabled) expect(html).toContain('Verify identifier')
  else {
    expect(html).not.toContain('Verification unavailable')
    expect(html).not.toContain('No authorized source')
    expect(html).not.toContain('Verify identifier')
  }
  expect(html).not.toContain('Verification successful')
  expect(html).toContain('&lt;SCRIPT&gt;')
})
it('does not retry quota errors or forward response text', async () => {
  const call = vi.fn(async () => new Response('secret', { status: 429 }))
  const response = await lookup(cin, settings, call)
  expect(response.status).toBe(429)
  expect(await response.text()).not.toContain('secret')
  expect(call).toHaveBeenCalledTimes(1)
})
it('returns a safe failure to the results panel on mismatch', async () => {
  const value = await createVerifier(true, async () =>
    Response.json({ ...fixture, id: llp }),
  )(cin)
  const html = renderToStaticMarkup(<RegistryStatus value={value} />)
  expect(html).toContain('Verification failed')
  expect(html).not.toContain(fixture.name)
})
