const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const url = process.env.CHECKER_URL || 'http://127.0.0.1:4300'
const pn = 'U85110PN1993PLC145950'
async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
  })
  try {
    for (const width of [1360, 768, 390, 320]) {
      const page = await browser.newPage({
        viewport: { width, height: 860 },
        reducedMotion: 'reduce',
        permissions: ['clipboard-read', 'clipboard-write'],
      })
      const errors = []
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text())
      })
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.url())
      })
      page.on('request', (r) => {
        if (!r.url().startsWith(url) && !r.url().startsWith('blob:'))
          errors.push(r.url())
      })
      page.setDefaultTimeout(6000)
      const btn = (name) => page.getByRole('button', { name, exact: true })
      const click = (name) => btn(name).click()
      const fits = async () =>
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth),
          width,
        )
      const audit = async () => {
        const issues = await page.evaluate(async () =>
          (await window.axe.run()).violations.map((v) => [
            v.id,
            v.nodes[0].target,
            v.nodes[0].failureSummary.slice(0, 170),
          ]),
        )
        console.log('axe', width, JSON.stringify(issues))
        assert.deepEqual(issues, [])
      }
      await page.addInitScript({ path: require.resolve('axe-core/axe.min.js') })
      await page.goto(url, { waitUntil: 'networkidle' })
      await fits()
      const input = page.locator('textarea')
      await click('Validate identifiers')
      assert(await page.getByRole('alert').innerText())
      await click('Try 6 examples')
      await input.press('Enter')
      const results = page.locator('.results')
      await results.waitFor()
      await fits()
      assert.equal(await page.locator('.result').count(), 6)
      assert(!(await results.innerText()).includes('Verification unavailable'))
      await page.getByText('Maharashtra (PN)', { exact: true }).waitFor()
      const segment = page.getByRole('button', {
        name: /State or jurisdiction PN/,
      })
      await segment.focus()
      await segment.press('Enter')
      assert.equal(await segment.getAttribute('aria-pressed'), 'true')
      await click('Copy identifier on line 2')
      assert.equal(
        await page.evaluate(() => navigator.clipboard.readText()),
        pn,
      )
      await click('Copy all valid')
      assert.equal(
        await page.evaluate(() => navigator.clipboard.readText()),
        'L17110MH1973PLC019786\n' + pn + '\nAAA-1234\nAAA-1234',
      )
      const download = page.waitForEvent('download')
      await click('Export CSV')
      const csv = await fs.readFile(await (await download).path(), 'utf8')
      assert.equal(csv.trim().split('\r\n').length, 7)
      assert(csv.includes('Duplicate of line 3'))
      await click('Duplicates · 1')
      assert.equal(await page.locator('.result').count(), 1)
      await click('Invalid · 2')
      await page.getByText(/Insert a hyphen/).waitFor()
      await click('All · 6')
      if (width === 1360 || width === 320) {
        await audit()
        await page.locator('.results').evaluate((e) => e.scrollIntoView())
        if (process.env.SHOTS)
          await page.screenshot({
            path: process.env.SHOTS + '/results' + width + '.png',
          })
      }
      await click('Use dark mode')
      await fits()
      if (width === 390) await audit()
      await page.reload()
      await click('Use light mode')
      await input.fill(
        ['U12345ZZ2020PTC012345', ...Array(10).fill('ABC-9999')].join('\n'),
      )
      await input.press('Enter')
      await click('Needs review · 1')
      await page
        .getByText('Valid format · Needs review', { exact: true })
        .waitFor()
      await click('Valid format · 11')
      await click('Next')
      await page.getByText(/Line 11/).waitFor()
      await click('Previous')
      await click('Clear all')
      assert.equal(await input.inputValue(), '')
      await click('LLPIN')
      await input.fill('A'.repeat(257))
      await input.press('Enter')
      await page.getByText(/too long/).waitFor()
      await click('Auto-detect')
      await click('Clear all')
      if (width === 1360)
        for (const n of [1, 10, 100, 1000, 10000]) {
          const times = []
          for (let i = 0; i < 3; i++) {
            await input.focus()
            await page.evaluate(
              (t) => navigator.clipboard.writeText(t),
              (pn + '\n').repeat(n),
            )
            const before = Date.now()
            await page.keyboard.press('Control+v')
            assert.equal((await input.inputValue()).length, 22 * n)
            if (n === 10000) console.log('paste', Date.now() - before)
            const ms = await page.evaluate(async () => {
              const start = performance.now()
              document.querySelector('form').requestSubmit()
              while (!document.querySelector('.result')) {
                if (performance.now() - start > 15000) throw Error('timeout')
                await new Promise(requestAnimationFrame)
              }
              await new Promise(requestAnimationFrame)
              return performance.now() - start
            })
            times.push(Math.round(ms))
            assert.equal(
              await results.locator('h2').innerText(),
              'Results (' + n + ')',
            )
            await click('Clear all')
          }
          console.log(n, times)
        }
      assert.deepEqual(errors, [])
      console.log(width, 'passed')
      await page.close()
    }
  } finally {
    await browser.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
