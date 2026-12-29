import { useRef, useState } from 'react'
import {
  validateBatch,
  validateCIN,
  validateLLPIN,
} from '../services/validation'
import { indiaYear } from '../services/validateCIN'
import type { BatchRow } from '../types/validation'

export type Mode = 'Auto-detect' | 'CIN' | 'LLPIN'
export function useValidation() {
  const [text, setText] = useState('')
  const [mode, setMode] = useState<Mode>('Auto-detect')
  const [rows, setRows] = useState<BatchRow[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLTextAreaElement>(null)
  const results = useRef<HTMLDivElement>(null)
  function change(next: string, choice = mode) {
    setText(next)
    setMode(choice)
    setRows([])
    setError('')
  }
  function submit() {
    if (busy) return
    const lines = text.split('\n', 10001)
    const message = !text.trim()
      ? 'Enter a CIN or LLPIN, or use an example.'
      : text.length > 1000000 || lines.length > 10000
        ? 'Split the list into batches of up to 10,000 lines and 1 million characters.'
        : lines.some((line) => line.length > 256)
          ? `Line ${lines.findIndex((line) => line.length > 256) + 1} is too long. Use one identifier per line (maximum 256 characters).`
          : ''
    if (message) {
      setError(message)
      input.current?.focus()
      return
    }
    setRows([])
    setBusy(true)
    requestAnimationFrame(() =>
      setTimeout(() => {
        const year = indiaYear()
        const batch = validateBatch(text, year)
        const forced = mode === 'CIN' ? validateCIN : validateLLPIN
        setRows(
          mode === 'Auto-detect'
            ? batch
            : batch.map((row) =>
                row.identifierType === mode
                  ? row
                  : { ...row, ...forced(row.originalInput, year) },
              ),
        )
        setBusy(false)
        requestAnimationFrame(() => {
          results.current?.focus({ preventScroll: true })
          results.current?.scrollIntoView({ block: 'start' })
        })
      }, 0),
    )
  }
  return { text, mode, rows, error, busy, input, results, change, submit }
}
