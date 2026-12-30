import {
  ArrowRight,
  Building2,
  Users,
  ScanLine,
  LockKeyhole,
  FlaskConical,
  RotateCcw,
  Layers,
  LoaderCircle,
  Info,
} from 'lucide-react'
import { useValidation } from '../hooks/useValidation'
import { useMemo, useRef } from 'react'
import Results from '../components/Results'
import Guide from '../components/Guide'
import Skyline from '../components/Skyline'
const cin = 'L17110MH1973PLC019786',
  llp = 'AAA-1234'
const examples = {
  'Auto-detect': [
    cin,
    'U85110PN1993PLC145950',
    llp,
    'X17110MH1973PLC019786',
    'AAA1234',
    'aaa-1234',
  ].join('\n'),
  CIN: cin,
  LLPIN: llp,
}
const modes = [
  ['Auto-detect', Layers],
  ['CIN', Building2],
  ['LLPIN', Users],
] as const
export default function Checker() {
  const { text, mode, rows, error, busy, input, results, change, submit } =
    useValidation()
  const gutter = useRef<HTMLDivElement>(null)
  const lines = text.split('\n', 10000).length
  const numbering = useMemo(
    () => Array.from({ length: lines }, (_, i) => i + 1).join('\n'),
    [lines],
  )
  function fill(value: string) {
    change(value)
    input.current?.focus()
  }
  return (
    <main className="wrap">
      <section className="hero">
        <Skyline />
        <div className="relative">
          <h1>Corporate Identifier Validation</h1>
          <p>
            Check Indian CIN and LLPIN formats and decode the details
            <br className="hidden lg:block" /> they contain. Validate one or
            many at once.
          </p>
        </div>
      </section>
      <form
        aria-busy={busy}
        className="panel checker"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <fieldset disabled={busy}>
          <div className="flex justify-between items-center gap-2 flex-wrap">
            <h2 className="flex items-center gap-3">
              <span className="tile">
                <ScanLine />
              </span>
              Check identifiers
            </h2>
            <span className="privacy inline-flex items-center gap-1.5">
              <LockKeyhole />
              Format checks run locally
            </span>
          </div>
          <div className="controls flex justify-between items-center flex-wrap gap-3">
            <div role="group" aria-label="Identifier type" className="seg flex">
              {modes.map(([name, Icon]) => (
                <button
                  type="button"
                  key={name}
                  aria-pressed={name === mode}
                  onClick={() => change(text, name)}
                >
                  <Icon />
                  {name}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="example"
              onClick={() =>
                fill(
                  text.trim()
                    ? text + (text.endsWith('\n') ? '' : '\n') + examples[mode]
                    : examples[mode],
                )
              }
            >
              <FlaskConical />
              {mode === 'Auto-detect' ? 'Try 6 examples' : 'Try example'}
            </button>
          </div>
          <div className={'editor' + (error ? ' bad' : '')}>
            <div aria-hidden="true" className="gutter" ref={gutter}>
              {numbering}
            </div>
            <textarea
              id="identifiers"
              ref={input}
              value={text}
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="characters"
              wrap="off"
              aria-label="Identifiers, one per line"
              aria-describedby="help error"
              aria-invalid={!!error}
              placeholder={
                mode === 'Auto-detect'
                  ? 'CINs or LLPINs, one per line'
                  : `Enter a ${mode}, e.g. ${examples[mode]}`
              }
              onScroll={(e) => {
                if (gutter.current)
                  gutter.current.scrollTop = e.currentTarget.scrollTop
              }}
              onPaste={(e) => {
                // Avoid thousands of native editing operations on a large paste.
                const data = e.clipboardData.getData('text/plain')
                if (data.length < 10000) return
                e.preventDefault()
                const el = e.currentTarget
                const start = el.selectionStart
                const insert = data.replace(/\r\n?/g, '\n')
                change(
                  text.slice(0, start) + insert + text.slice(el.selectionEnd),
                )
                requestAnimationFrame(() =>
                  el.setSelectionRange(
                    start + insert.length,
                    start + insert.length,
                  ),
                )
              }}
              onChange={(e) => change(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === 'Enter' &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault()
                  submit()
                }
              }}
            />
            <div id="help" className="counter flex justify-between">
              <span>
                <span className="hidden sm:inline">Enter to validate · </span>
                Shift + Enter for a new line
              </span>
              <span>{text.length.toLocaleString('en-IN')} characters</span>
            </div>
          </div>
          <p className="exampleNote">
            Examples include synthetic test data. No registration is implied.
          </p>
          <div id="error" role="alert">
            {error}
          </div>
          <div className="actions flex items-center gap-3">
            <button className="primary" type="submit">
              {busy ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Checking…
                </>
              ) : (
                <>
                  Validate identifiers
                  <ArrowRight />
                </>
              )}
            </button>
            <button
              className="secondary"
              type="button"
              onClick={() => fill('')}
            >
              <RotateCcw />
              Clear all
            </button>
          </div>
        </fieldset>
      </form>
      <div className="note flex gap-2 items-start">
        <Info />
        <p>
          This tool checks the structure of CINs and LLPINs. To confirm
          registration or current status, check{' '}
          <a href="https://www.mca.gov.in/" target="_blank" rel="noreferrer">
            MCA portal ↗
          </a>
        </p>
      </div>
      <div
        ref={results}
        role="region"
        aria-label={rows.length + ' validation results'}
        tabIndex={-1}
        className="scroll-mt-5"
      >
        {rows.length > 0 && <Results rows={rows} />}
      </div>
      <Guide />
    </main>
  )
}
