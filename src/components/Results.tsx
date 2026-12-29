import VerificationPanel from './Verification'
import { useMemo, useState, useRef } from 'react'
import { CircleCheck, CircleX, TriangleAlert, Copy, Check } from 'lucide-react'
import type { BatchRow, ValidationStatus } from '../types/validation'

const statuses = {
  VALID: ['Valid format', CircleCheck],
  INVALID: ['Invalid', CircleX],
  NEEDS_REVIEW: ['Needs review', TriangleAlert],
} as const
function Row({ row: r }: { row: BatchRow }) {
  const [feedback, setFeedback] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(r.normalizedInput)
      setFeedback('Copied')
    } catch {
      setFeedback('Select the identifier and copy it manually.')
    }
    setTimeout(() => setFeedback(''), 2400)
  }
  const [label, Icon] = statuses[r.status]
  const d = r.details
  const fields =
    d?.kind === 'CIN'
      ? {
          Entity: 'Company',
          Listing:
            d.listingStatus === 'LISTED'
              ? 'Listed'
              : d.listingStatus === 'UNLISTED'
                ? 'Unlisted'
                : null,
          'State / UT': d.stateName ?? d.stateCode,
          'Incorporation year': d.incorporationYear,
          'Company type': d.companyType ?? d.companyTypeCode,
          Ownership: d.ownership,
          'Industry code': d.industryCode,
          'Registration number': d.registrationNumber,
        }
      : d?.kind === 'LLPIN'
        ? {
            Entity: 'Limited liability partnership',
            Listing: 'Not applicable',
            'State / UT': 'Not encoded',
            'Incorporation year': 'Not encoded',
            'Company type': 'Not applicable',
            Series: d.prefix,
            Sequence: d.sequence,
          }
        : null
  return (
    <article className="panel result">
      <div className="flex items-center flex-wrap gap-2 text-sm">
        <span className={'badge ' + r.status}>
          <Icon />
          {label}
        </span>
        <span>
          Line {r.lineNumber} ·{' '}
          {r.identifierType === 'UNKNOWN' ? 'Unknown type' : r.identifierType}
        </span>
        {r.isDuplicate && <span>· Duplicate of line {r.duplicateOfLine}</span>}
      </div>
      <div className="flex items-center gap-2 flex-wrap my-3">
        <code dir="ltr">
          {r.normalizedInput.replace(
            /[\p{Cc}\p{Cf}]/gu,
            (c) => '[U+' + c.codePointAt(0)?.toString(16).toUpperCase() + ']',
          )}
        </code>
        <button
          onClick={copy}
          aria-label={'Copy identifier on line ' + r.lineNumber}
        >
          {feedback === 'Copied' ? <Check /> : <Copy />}
        </button>
        <span role="status" className="text-sm">
          {feedback}
        </span>
      </div>
      {r.issues.length > 0 && (
        <ul className="list-disc pl-5 mb-4 text-sm">
          {r.issues.map((issue) => (
            <li key={issue.code} className={issue.severity}>
              {issue.message}
            </li>
          ))}
        </ul>
      )}
      {r.status === 'INVALID' && (
        <p className="text-sm">
          Compare with{' '}
          {r.identifierType === 'CIN'
            ? 'L17110MH1973PLC019786'
            : r.identifierType === 'LLPIN'
              ? 'AAA-1234'
              : 'L17110MH1973PLC019786 or AAA-1234'}
          . Edit the original line and validate again.
        </p>
      )}
      {fields && r.formatValid && (
        <dl className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {Object.entries(fields).map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value ?? 'Not specified'}</dd>
            </div>
          ))}
        </dl>
      )}
      {r.formatValid && (
        <VerificationPanel key={r.normalizedInput} id={r.normalizedInput} />
      )}
    </article>
  )
}
export default function Results({ rows }: { rows: BatchRow[] }) {
  const [filter, setFilter] = useState<ValidationStatus | 'ALL'>('ALL')
  const [page, setPage] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const groups = useMemo(() => {
    const map: Record<ValidationStatus, BatchRow[]> = {
      VALID: [],
      INVALID: [],
      NEEDS_REVIEW: [],
    }
    for (const row of rows) map[row.status].push(row)
    return { ...map, ALL: rows }
  }, [rows])
  const visible = groups[filter]
  function move(next: number) {
    setPage(next)
    heading.current?.focus()
  }
  const size = 10
  return (
    <section className="results">
      <h2 tabIndex={-1} ref={heading}>
        Results ({rows.length})
      </h2>
      <div className="filters flex flex-wrap gap-2 my-4">
        {(['ALL', 'VALID', 'INVALID', 'NEEDS_REVIEW'] as const).map((s) => (
          <button
            key={s}
            aria-pressed={filter === s}
            onClick={() => {
              setFilter(s)
              setPage(0)
            }}
          >
            {s === 'ALL' ? 'All' : statuses[s][0]} · {groups[s].length}
          </button>
        ))}
      </div>
      {!visible.length && <p>No identifiers in this category.</p>}
      {visible.slice(page * size, (page + 1) * size).map((row) => (
        <Row key={row.lineNumber} row={row} />
      ))}
      {visible.length > size && (
        <div className="flex justify-between items-center">
          <button disabled={!page} onClick={() => move(page - 1)}>
            Previous
          </button>
          Page {page + 1} of {Math.ceil(visible.length / size)}
          <button
            disabled={(page + 1) * size >= visible.length}
            onClick={() => move(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  )
}
