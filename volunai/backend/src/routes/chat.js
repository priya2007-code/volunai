import { Router } from 'express'
import { getDb } from '../db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.post('/', authMiddleware, async (req, res) => {
  try {
    const db = await getDb()
    const user = db.data.users.find(u => u.id === req.userId)
    const opportunities = db.data.opportunities.filter(o => o.status === 'open')
    const { message, history = [] } = req.body

    const systemPrompt = `You are VolunAI's friendly AI assistant. Help volunteers find opportunities.

Current volunteer profile:
- Name: ${user?.name || 'User'}
- Skills: ${user?.skills?.join(', ') || 'not set'}
- Interests: ${user?.interests?.join(', ') || 'not set'}
- Location: ${user?.location || 'Chennai'}

Available opportunities (summarized):
${opportunities.map(o => `- [${o.id}] "${o.title}" by ${o.organization} | ${o.category} | ${o.location} | Skills: ${o.skills.join(', ')}`).join('\n')}

Be warm, concise, and helpful. When recommending opportunities, mention them by name and explain why they fit. Keep responses under 150 words.`

    const messages = [
      ...history.map(h => ({ role: h.role, content: h.content })),
      { role: 'user', content: message }
    ]

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 400,
        system: systemPrompt,
        messages
      })
    })

    const data = await response.json()
    const reply = data.content?.[0]?.text || "I'm having trouble connecting. Please try again!"
    res.json({ reply })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
