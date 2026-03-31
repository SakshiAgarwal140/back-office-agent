const SYSTEM_PROMPT = `You are a back-office document classification AI agent.

Classify documents into one of these types:
- Invoice: Bills from vendor requesting payment
- Purchase Order: Company's request to buy goods/services
- Contract: Legal agreements between parties
- Receipt: Proof of payment/transaction
- Report: Business reports, summaries, analyses
- Other: Anything else

Respond ONLY with a valid JSON object, no markdown, no extra text:
{
  "document_type": "<type>",
  "confidence": <0-100>,
  "routing_department": "<department>",
  "priority": "<Low|Medium|High|Urgent>",
  "key_fields": {
    "date": "<date or null>",
    "amount": "<amount or null>",
    "parties": "<parties or null>",
    "reference_number": "<ref number or null>",
    "due_date": "<due date or null>"
  },
  "summary": "<2-3 sentence summary>",
  "action_required": "<specific action for the department>",
  "flags": ["<warnings or empty array>"]
}`

export async function classifyDocument({ text, base64, isPDF }) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY

  let userContent

  if (base64) {
    if (isPDF) {
      // Groq doesn't support PDFs directly — decode base64 text content
      const decoded = atob(base64)
      userContent = `Classify and analyze this document:\n\n${decoded}\n\nReturn only the JSON.`
    } else {
      // Image file — use Groq vision model
      userContent = [
        {
          type: 'image_url',
          image_url: {
            url: `data:image/jpeg;base64,${base64}`
          }
        },
        {
          type: 'text',
          text: 'Classify and analyze this document. Return only the JSON.'
        }
      ]
    }
  } else {
    if (!text?.trim()) throw new Error('Please provide document text.')
    userContent = `Classify and analyze this document:\n\n${text}\n\nReturn only the JSON.`
  }

  // Use vision model for images, text model for everything else
  const model = base64 && !isPDF
    ? 'llama-3.2-11b-vision-preview'
    : 'llama-3.3-70b-versatile'

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      max_tokens: 1000,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userContent }
      ]
    })
  })

  if (!response.ok) {
    const err = await response.json()
    throw new Error(err.error?.message || 'Groq API request failed')
  }

  const data = await response.json()

  // Extract text from Groq response
  const raw = data.choices?.[0]?.message?.content || ''
  const clean = raw.replace(/```json|```/g, '').trim()

  try {
    return JSON.parse(clean)
  } catch {
    throw new Error('Groq returned invalid JSON. Try again.')
  }
}