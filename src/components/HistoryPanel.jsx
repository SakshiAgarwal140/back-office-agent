import { DEPARTMENTS } from '../utils/departments'

export default function HistoryPanel({ history, onSelect }) {
  return (
    <div style={{ marginTop: 20 }}>
      <p style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        Classification history ({history.length})
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {history.map(item => {
          const meta = DEPARTMENTS[item.result.document_type] || DEPARTMENTS['Other']
          return (
            <div key={item.id} onClick={() => onSelect(item)}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, cursor: 'pointer', border: '1px solid #e5e5e3', background: '#fff', transition: 'background 0.1s' }}
              onMouseEnter={e => e.currentTarget.style.background = '#f5f5f4'}
              onMouseLeave={e => e.currentTarget.style.background = '#fff'}
            >
              <div style={{ width: 32, height: 32, borderRadius: 6, background: meta.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                {meta.icon}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.fileName}</p>
                <p style={{ margin: 0, fontSize: 12, color: '#888' }}>{item.result.document_type} · {item.result.confidence}% confidence</p>
              </div>
              <span style={{ padding: '3px 10px', borderRadius: 99, background: '#f5f5f4', fontSize: 12, color: '#555' }}>{item.result.priority}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}