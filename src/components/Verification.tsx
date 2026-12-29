import { useState } from 'react'
import { Landmark } from 'lucide-react'
import {
  enabled,
  sources,
  unavailable,
  verify,
  type Verification,
} from '../services/registry'
export function RegistryStatus({ value }: { value: Verification }) {
  if (value.state !== 'success')
    return (
      <div>
        <strong className={value.state === 'failed' ? 'ERROR' : ''}>
          {value.state === 'failed'
            ? 'Verification failed'
            : 'Verification unavailable'}
        </strong>
        <p>
          {value.message}{' '}
          <a href={sources.MCA} rel="noreferrer" target="_blank">
            Open MCA ↗
          </a>
        </p>
      </div>
    )
  const r = value.record
  return (
    <div>
      <strong className="VALID">Verification successful · dataset match</strong>
      <p>
        Source{' '}
        <a href={sources[r.source]} rel="noreferrer" target="_blank">
          {r.source} ↗
        </a>{' '}
        · Data as of {r.asOf} · Last checked{' '}
        <time dateTime={value.checkedAt}>
          {new Date(value.checkedAt).toLocaleString('en-IN', {
            timeZone: 'Asia/Kolkata',
          })}{' '}
          IST
        </time>
      </p>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
        {Object.entries({
          'Registered name': r.name,
          'Registration status': r.status,
          'Incorporation date': r.incorporated,
          'Registered office': r.office,
        }).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value ?? 'Unavailable'}</dd>
          </div>
        ))}
      </dl>
      <p>
        Match against the dated record only. Confirm current status with MCA.
      </p>
    </div>
  )
}
export default function VerificationPanel({ id }: { id: string }) {
  const [value, setValue] = useState<Verification | null>(
    enabled ? null : unavailable,
  )
  const [busy, setBusy] = useState(false)
  async function check() {
    setBusy(true)
    setValue(null)
    try {
      setValue(await verify(id))
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="registry flex items-start gap-3">
      <Landmark aria-hidden="true" />
      <div className="min-w-0">
        <div role="status" aria-live="polite">
          {busy
            ? 'Checking the registry…'
            : value && <RegistryStatus value={value} />}
        </div>
        {enabled && (
          <>
            <p>
              Checking sends this identifier to the configured registry service.
            </p>
            <button disabled={busy} onClick={check}>
              {value ? 'Check again' : 'Verify identifier'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
