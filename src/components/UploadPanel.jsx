import { useState, useRef } from 'react'
import { classifyDocument } from '../utils/classifier'

export default function UploadPanel({ onResult }) {
  const [mode, setMode] = useState('upload')
  const [file, setFile] = useState(null)
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef()

  const handleClassify = async () => {
    setLoading(true)
    setError(null)
    try {
      let result
      if (mode === 'upload' && file) {
        const base64 = await toBase64(file)
        const isPDF = file.type === 'application/pdf'
        result = await classifyDocument({ base64, isPDF })
        onResult(result, file.name)
      } else {
        if (!text.trim()) throw new Error('Please paste some document text.')
        result = await classifyDocument({ text })
        onResult(result, 'Pasted text')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const toBase64 = (file) => new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result.split(',')[1])
    r.onerror = () => rej(new Error('File read failed'))
    r.readAsDataURL(file)
  })

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) { setFile(f); setError(null) }
  }

  const canSubmit = mode === 'upload' ? !!file : !!text.trim()

  return (
    <div style={card}>
      {/* Mode tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['upload', 'text'].map(m => (
          <button key={m} onClick={() => { setMode(m); setError(null) }} style={tabBtn(mode === m)}>
            {m === 'upload' ? 'Upload file' : 'Paste text'}
          </button>
        ))}
      </div>

      {mode === 'upload' ? (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current.click()}
          style={dropzone(dragging)}
        >
          <input ref={fileRef} type="file" accept=".pdf,.txt,.doc,.docx,.csv" style={{ display: 'none' }}
            onChange={e => { const f = e.target.files[0]; if (f) { setFile(f); setError(null) } }} />
          {file
            ? <p style={{ margin: 0, fontWeight: 600 }}>{file.name} <span style={{ fontWeight: 400, color: '#888' }}>({(file.size / 1024).toFixed(1)} KB)</span></p>
            : <>
                <p style={{ margin: '0 0 4px', fontWeight: 600 }}>Drop file here or click to browse</p>
                <p style={{ margin: 0, fontSize: 13, color: '#888' }}>PDF, TXT, DOC, CSV supported</p>
              </>
          }
        </div>
      ) : (
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder={"Paste document content here...\n\nExample:\nINVOICE #1042\nFrom: Acme Corp\nTo: TechStartup Inc\nDate: March 10, 2026\nAmount: $4,250.00\nDue: April 10, 2026"}
          style={textarea}
        />
      )}

      {error && <div style={errorBox}>{error}</div>}

      <button onClick={handleClassify} disabled={loading || !canSubmit} style={submitBtn(loading || !canSubmit)}>
        {loading ? 'Classifying...' : 'Classify & route document'}
      </button>
    </div>
  )
}

const card = { background: '#fff', border: '1px solid #e5e5e3', borderRadius: 12, padding: 20, marginBottom: 16 }
const tabBtn = (active) => ({ padding: '6px 16px', borderRadius: 8, border: '1px solid', borderColor: active ? '#ccc' : '#e5e5e3', background: active ? '#f5f5f4' : 'transparent', fontSize: 13, cursor: 'pointer', fontWeight: active ? 600 : 400 })
const dropzone = (drag) => ({ border: `2px dashed ${drag ? '#185FA5' : '#ccc'}`, borderRadius: 8, padding: '32px 16px', textAlign: 'center', cursor: 'pointer', background: drag ? '#E6F1FB' : 'transparent', transition: 'all 0.15s' })
const textarea = { width: '100%', minHeight: 160, padding: 12, fontSize: 13, fontFamily: 'monospace', resize: 'vertical', borderRadius: 8, border: '1px solid #e5e5e3', background: '#fafaf9', lineHeight: 1.6 }
const errorBox = { marginTop: 12, padding: '10px 14px', borderRadius: 8, background: '#FCEBEB', color: '#A32D2D', fontSize: 13, borderLeft: '3px solid #A32D2D' }
const submitBtn = (disabled) => ({ marginTop: 14, width: '100%', padding: '10px 0', borderRadius: 8, border: 'none', background: disabled ? '#e5e5e3' : '#185FA5', color: disabled ? '#999' : '#fff', fontSize: 14, fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer' })