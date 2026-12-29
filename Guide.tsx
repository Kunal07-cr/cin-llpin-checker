import { ClipboardList, ScanLine, FileCheck2, ChevronDown } from 'lucide-react'
const steps = [
  [
    ClipboardList,
    'Paste identifiers',
    'Enter one identifier per line. Auto-detect accepts mixed lists.',
  ],
  [
    ScanLine,
    'Validate formats',
    'Check the length, characters and codes in each identifier.',
  ],
  [
    FileCheck2,
    'Review details',
    'Read the decoded fields and correct any errors by line number.',
  ],
] as const
const faq = [
  [
    'Does a valid format prove the entity exists?',
    'No. A correctly formatted number can be unissued or belong to another entity. Confirm the name and current status through MCA Master Data.',
  ],
  [
    'Why are state and year missing for an LLP?',
    'An LLPIN is a serial identifier. Neither the letters nor the digits encode its state or incorporation year.',
  ],
  [
    'What does “Needs review” mean?',
    'The format passed, but the local tables did not recognise a code, or the year or listing combination looks unusual. Check the original document and MCA records.',
  ],
  [
    'Are my identifiers stored or uploaded?',
    'Format checks run in this browser tab. Where available, optional registry requests send only the selected identifier to the configured service. It saves only your theme preference. Clear removes the input and results.',
  ],
  [
    'How many identifiers can I check?',
    'Use up to 10,000 lines and one million characters per batch. Each line can contain up to 256 characters. Repeated identifiers keep their line numbers.',
  ],
]
function Structure({ name, parts }: { name: string; parts: string[][] }) {
  return (
    <article className="panel structure">
      <h3>{name} structure</h3>
      <div className="flex flex-wrap my-5 gap-1">
        {parts.map(([part]) => (
          <code key={part}>{part}</code>
        ))}
      </div>
      {parts.map(([part, label]) => (
        <div className="pair" key={part}>
          <b>{part}</b>
          {label}
        </div>
      ))}
    </article>
  )
}
export default function Guide() {
  return (
    <section id="guide">
      <h2>How it works</h2>
      <div className="steps grid md:grid-cols-3">
        {steps.map(([Icon, title, body]) => (
          <article key={title} className="flex gap-4">
            <span className="tile">
              <Icon />
            </span>
            <div>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-5">
        <Structure
          name="CIN"
          parts={[
            ['L', 'Listing status · L listed, U unlisted'],
            ['17110', 'Industry code'],
            ['MH', 'State or union territory'],
            ['1973', 'Year of incorporation'],
            ['PLC', 'Company classification'],
            ['019786', 'Registration number'],
          ]}
        />
        <Structure
          name="LLPIN"
          parts={[
            ['AAA', 'Three-letter series'],
            ['-', 'Required hyphen'],
            ['1234', 'Four-digit sequence'],
          ]}
        />
      </div>
      <h2 className="mt-12 mb-5">Frequently asked questions</h2>
      {faq.map(([q, a]) => (
        <details key={q}>
          <summary>
            {q}
            <ChevronDown />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  )
}
