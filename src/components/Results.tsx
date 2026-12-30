import Breakdown, { Marked } from './Breakdown'
import { enabled } from '../services/registry'
import { visibleText } from '../utils/identifier'
import { downloadCSV, validText } from '../utils/export'
import { jurisdictions } from '../constants/cin'
import VerificationPanel from './Verification'
import { useMemo, useState, useRef } from 'react'
import {
  Download,
  CircleCheck,
  CircleX,
  TriangleAlert,
  Copy,
  Check,
} from 'lucide-react'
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
          'State / UT': d.stateName
            ? d.stateName + ' (' + d.stateCode + ')'
            : 'Unknown · ' + d.stateCode,
          'Incorporation year': d.incorporationYear,
          'Company type': d.companyType ?? d.companyTypeCode,
          'Ownership code meaning': d.ownership,
          'Industry code': d.industryCode,
          'Registration number': d.registrationNumber,
        }
      : d?.kind === 'LLPIN'
        ? {
            Entity: 'Limited Liability Partnership',
            Listing: 'Not applicable',
            'State / UT': 'Not encoded in LLPIN',
            'Incorporation year': 'Not encoded in LLPIN',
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
          {r.status === 'NEEDS_REVIEW' ? 'Valid format · Needs review' : label}
        </span>
        <span>
          Line {r.lineNumber} ·{' '}
          {r.identifierType === 'UNKNOWN' ? 'Unknown type' : r.identifierType}
        </span>
        {r.isDuplicate && <span>· Duplicate of line {r.duplicateOfLine}</span>}
      </div>
      <div className="flex items-center gap-2 flex-wrap my-3">
        {r.originalInput !== r.normalizedInput && (
          <span className="text-xs">Normalized</span>
        )}
        <code dir="ltr">
          <Marked row={r} />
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
      {r.originalInput !== r.normalizedInput && (
        <p className="original">
          Original <code>{visibleText(r.originalInput)}</code>
        </p>
      )}
      {d?.kind === 'CIN' && <Breakdown row={r} d={d} />}
      {r.issues.length > 0 && (
        <ul className="list-disc pl-5 mb-4 text-sm">
          {r.issues.map((issue, i) => (
            <li key={i} className={issue.severity}>
              {issue.position && !issue.message.includes('position') && (
                <b>
                  Position {issue.position}
                  {issue.endPosition && issue.endPosition > issue.position
                    ? '–' + issue.endPosition
                    : ''}{' '}
                  ·{' '}
                </b>
              )}
              {visibleText(issue.message)}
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
      {d?.kind === 'CIN' && d.stateCode && jurisdictions.has(d.stateCode) && (
        <p className="mt-2 text-sm">{jurisdictions.get(d.stateCode)}</p>
      )}
      {d?.kind === 'LLPIN' && (
        <p className="mt-2 text-sm">
          The series and digits form a serial number. They do not encode a
          location or date.
        </p>
      )}
      {enabled && r.formatValid && (
        <VerificationPanel key={r.normalizedInput} id={r.normalizedInput} />
      )}
    </article>
  )
}
export default function Results({ rows }: { rows: BatchRow[] }) {
  const [filter, setFilter] = useState<ValidationStatus | 'ALL' | 'DUPLICATES'>(
    'ALL',
  )
  const [page, setPage] = useState(0)
  const [feedback, notify] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const groups = useMemo(() => {
    const map: Record<ValidationStatus, BatchRow[]> = {
      VALID: [],
      INVALID: [],
      NEEDS_REVIEW: [],
    }
    for (const row of rows) {
      if (row.formatValid) map.VALID.push(row)
      if (row.status !== 'VALID') map[row.status].push(row)
    }
    return { ...map, ALL: rows, DUPLICATES: rows.filter((r) => r.isDuplicate) }
  }, [rows])
  const visible = groups[filter]
  function move(next: number) {
    setPage(next)
    heading.current?.focus()
  }
  const size = 10
  return (
    <section className="results">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 tabIndex={-1} ref={heading}>
          Results ({rows.length})
        </h2>
        <div className="flex items-center gap-4 flex-wrap">
          {groups.VALID.length > 0 && (
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(validText(groups.VALID))
                  notify('Copied ' + groups.VALID.length + ' valid formats.')
                } catch {
                  notify('Clipboard blocked. Use Export CSV instead.')
                }
              }}
            >
              <Copy />
              Copy all valid
            </button>
          )}
          <button
            onClick={() => {
              downloadCSV(rows)
              notify('CSV prepared for all ' + rows.length + ' rows.')
            }}
          >
            <Download />
            Export CSV
          </button>
        </div>
      </div>
      <p className="text-sm" role="status">
        {feedback}
      </p>
      <p className="filterNote">
        Review flags count as valid formats. Duplicates keep their
        original lines. Copy all valid and Export CSV use the full batch.
      </p>
      <div className="filters flex flex-wrap gap-2 my-4">
        {(
          ['ALL', 'VALID', 'INVALID', 'NEEDS_REVIEW', 'DUPLICATES'] as const
        ).map((s) => (
          <button
            key={s}
            aria-pressed={filter === s}
            onClick={() => {
              setFilter(s)
              setPage(0)
            }}
          >
            {s === 'DUPLICATES'
              ? 'Duplicates'
              : s === 'ALL'
                ? 'All'
                : statuses[s][0]}{' '}
            · {groups[s].length}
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
