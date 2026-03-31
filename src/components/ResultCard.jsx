import { DEPARTMENTS } from '../utils/departments'

export default function ResultCard({ result, fileName }) {
  const meta = DEPARTMENTS[result.document_type] || DEPARTMENTS['Other']
  const { confidence, routing_department, priority, summary, key_fields, action_required, flags } = result

  return (
    <div style={{ background: '#fff', border: '1px solid #e5e5e3', borderRadius: 12, overflow: 'hidden', marginBottom: 16 }}>
      {/* Header */}
      <div style={{ background: meta.bg, padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 8, background: meta.color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 13, fontWeight: 700 }}>
            {meta.icon}
          </div>
          <div>
            <p style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{result.document_type}</p>
            <p style={{ margin: 0, fontSize: 13, color: '#666' }}>{fileName}</p>
          </div>
        </div>
        <PriorityBadge priority={priority} />
      </div>

      <div style={{ padding: '16px 20px' }}>
        {/* Confidence bar */}
        <ConfidenceMeter value={confidence} />

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 16 }}>
          <StatBox label="Routing to" value={routing_department} />
          <StatBox label="Priority" value={priority} />
        </div>

        {/* Summary */}
        <Section title="Document summary">
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7 }}>{summary}</p>
        </Section>

        {/* Key fields */}
        {key_fields && hasValues(key_fields) && (
          <Section title="Extracted fields">
            {Object.entries({ Date: key_fields.date, Amount: key_fields.amount, 'Reference #': key_fields.reference_number, Parties: key_fields.parties, 'Due date': key_fields.due_date })
              .filter(([, v]) => v && v !== 'null')
              .map(([label, value]) => (
                <div key={label} style={{ display: 'flex', gap: 8, padding: '6px 0', borderBottom: '1px solid #f0f0ee' }}>
                  <span style={{ fontSize: 13, color: '#888', minWidth: 110 }}>{label}</span>
                  <span style={{ fontSize: 13, fontFamily: 'monospace' }}>{value}</span>
                </div>
              ))}
          </Section>
        )}

        {/* Action */}
        <div style={{ marginTop: 16, background: '#E6F1FB', borderRadius: 8, padding: '12px 14px', borderLeft: '3px solid #185FA5' }}>
          <p style={{ margin: '0 0 4px', fontSize: 12, fontWeight: 700, color: '#0C447C' }}>Action required</p>
          <p style={{ margin: 0, fontSize: 13, color: '#185FA5' }}>{action_required}</p>
        </div>

        {/* Flags */}
        {flags && flags.length > 0 && (
          <div style={{ marginTop: 12, background: '#FAEEDA', borderRadius: 8, padding: '12px 14px', borderLeft: '3px solid #BA7517' }}>
            <p style={{ margin: '0 0 6px', fontSize: 12, fontWeight: 700, color: '#633806' }}>Flags & warnings</p>
            {flags.map((f, i) => <p key={i} style={{ margin: '2px 0', fontSize: 13, color: '#854F0B' }}>— {f}</p>)}
          </div>
        )}
      </div>
    </div>
  )
}

function ConfidenceMeter({ value }) {
  const color = value >= 85 ? '#3B6D11' : value >= 65 ? '#854F0B' : '#A32D2D'
  const bg = value >= 85 ? '#EAF3DE' : value >= 65 ? '#FAEEDA' : '#FCEBEB'
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 13, color: '#888' }}>Confidence score</span>
        <span style={{ fontSize: 13, fontWeight: 700, color }}>{value}%</span>
      </div>
      <div style={{ height: 6, borderRadius: 99, background: bg }}>
        <div style={{ height: '100%', width: `${value}%`, background: color, borderRadius: 99, transition: 'width 1s ease' }} />
      </div>
    </div>
  )
}

function PriorityBadge({ priority }) {
  const map = { Urgent: ['#FCEBEB','#A32D2D'], High: ['#FAEEDA','#854F0B'], Medium: ['#E6F1FB','#185FA5'], Low: ['#EAF3DE','#3B6D11'] }
  const [bg, clr] = map[priority] || map['Low']
  return <span style={{ padding: '4px 12px', borderRadius: 99, background: bg, color: clr, fontSize: 12, fontWeight: 700 }}>{priority}</span>
}

function StatBox({ label, value }) {
  return (
    <div style={{ background: '#f5f5f4', borderRadius: 8, padding: '12px 14px' }}>
      <p style={{ margin: '0 0 4px', fontSize: 12, color: '#888' }}>{label}</p>
      <p style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>{value}</p>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div style={{ marginTop: 16 }}>
      <p style={{ margin: '0 0 8px', fontSize: 12, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{title}</p>
      {children}
    </div>
  )
}

const hasValues = (obj) => Object.values(obj).some(v => v && v !== 'null')