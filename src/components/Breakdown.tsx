import { useState } from 'react'
import { jurisdictions } from '../constants/cin'
import type { BatchRow, CINDetails } from '../types/validation'
import { visibleText } from '../utils/identifier'

export function Marked({
  row,
  start = 1,
  end,
}: {
  row: BatchRow
  start?: number
  end?: number
}) {
  const chars = Array.from(row.normalizedInput)
  const highlights = row.issues.filter((i) => i.position)
  if (!highlights.length)
    return row.formatValid ? (
      visibleText(row.normalizedInput)
    ) : (
      <mark>{visibleText(row.normalizedInput)}</mark>
    )
  return chars.slice(start - 1, end).map((char, i) => {
    const pos = i + start
    const issue = highlights.find(
      (v) => pos >= v.position! && pos <= (v.endPosition ?? v.position!),
    )
    const label = visibleText(char)
    return issue ? (
      <mark className={issue.severity} key={pos}>
        {char === ' ' ? '␣' : label}
      </mark>
    ) : (
      label
    )
  })
}

export default function Breakdown({
  row,
  d,
}: {
  row: BatchRow
  d: CINDetails
}) {
  const [selected, select] = useState(0)
  const [hover, over] = useState<number | null>(null)
  const parts = [
    [
      1,
      1,
      'Listing status',
      d.listingStatus === 'LISTED'
        ? 'Listed'
        : d.listingStatus === 'UNLISTED'
          ? 'Unlisted'
          : null,
    ],
    [2, 6, 'Industry code', d.industryCode],
    [
      7,
      8,
      'State or jurisdiction',
      jurisdictions.get(d.stateCode ?? '') ??
        d.stateName ??
        'Unrecognized code',
    ],
    [9, 12, 'Incorporation year', d.incorporationYear],
    [13, 15, 'Company type', d.companyType ?? 'Unrecognized classification'],
    [16, 21, 'Registration number', d.registrationNumber],
  ] as const
  const pieces = parts.map(([start, end, label, value]) => {
    const issues = row.issues.filter(
      (i) => i.position && i.position >= start && i.position <= end,
    )
    const description = issues.length
      ? issues.map((i) => i.message).join(' ')
      : String(value)
    return {
      start,
      end,
      label,
      description,
      level: issues[0]?.severity,
      code: Array.from(row.normalizedInput)
        .slice(start - 1, end)
        .join(''),
    }
  })
  const index = hover ?? selected
  const active = pieces[index]!
  return (
    <div className="breakdown">
      <div
        role="group"
        aria-label="Explore CIN segments"
        className="flex flex-wrap gap-1.5"
      >
        {pieces.map(({ start, end, label, description, level, code }, i) => (
          <button
            type="button"
            key={start}
            onClick={() => {
              select(i)
              over(null)
            }}
            onFocus={() => {
              select(i)
              over(null)
            }}
            onMouseEnter={() => over(i)}
            onMouseLeave={() => over(null)}
            aria-label={label + ' ' + visibleText(code) + '. ' + description}
            aria-pressed={i === index}
            className={level}
          >
            {level ? <Marked row={row} start={start} end={end} /> : code}
          </button>
        ))}
      </div>
      <div className="explain" role="tooltip" aria-live="polite">
        <b>{active.label}</b> · {active.description}
      </div>
    </div>
  )
}
