import { useState } from 'react'
import UploadPanel from './components/UploadPanel'
import ResultCard from './components/ResultCard'
import HistoryPanel from './components/HistoryPanel'
import { DEPARTMENTS } from './utils/departments'

export default function App() {
  const [result, setResult] = useState(null)
  const [currentFile, setCurrentFile] = useState('')
  const [history, setHistory] = useState([])
  const [selected, setSelected] = useState(null)

  const handleResult = (res, fileName) => {
    setResult(res)
    setCurrentFile(fileName)
    setSelected(null)
    setHistory(prev => [{ result: res, fileName, id: Date.now() }, ...prev.slice(0, 9)])
  }

  const displayed = selected || (result ? { result, fileName: currentFile } : null)

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.25rem' }}>
          Back Office Document Agent
        </h1>
        <p style={{ color: '#666', fontSize: '0.9rem' }}>
          Upload invoices, purchase orders, contracts and get instant AI classification & routing.
        </p>
      </div>

      {/* Department legend */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {Object.entries(DEPARTMENTS).map(([type, meta]) => (
          <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 8, background: meta.bg, border: '1px solid #e5e5e3' }}>
            <span style={{ width: 28, height: 28, borderRadius: 6, background: meta.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, color: '#fff', flexShrink: 0 }}>{meta.icon}</span>
            <div>
              <p style={{ fontSize: 12, fontWeight: 600, margin: 0 }}>{type}</p>
              <p style={{ fontSize: 11, color: '#888', margin: 0 }}>{meta.dept}</p>
            </div>
          </div>
        ))}
      </div>

      <UploadPanel onResult={handleResult} />

      {displayed && <ResultCard result={displayed.result} fileName={displayed.fileName} />}

      {history.length > 0 && (
        <HistoryPanel history={history} onSelect={setSelected} />
      )}
    </div>
  )
}