import { Router } from 'express'
import { getDb } from '../db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

// GET current user profile
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const db = await getDb()
    const user = db.data.users.find(u => u.id === req.userId)
    if (!user) return res.status(404).json({ error: 'User not found' })
    const { password, ...userOut } = user

    // Get user's applications
    const applications = db.data.applications
      .filter(a => a.user_id === req.userId)
      .map(a => {
        const opp = db.data.opportunities.find(o => o.id === a.opportunity_id)
        return { ...a, opportunity: opp }
      })

    res.json({ user: userOut, applications })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PUT update profile
router.put('/me', authMiddleware, async (req, res) => {
  try {
    const db = await getDb()
    const userIdx = db.data.users.findIndex(u => u.id === req.userId)
    if (userIdx === -1) return res.status(404).json({ error: 'User not found' })

    const { name, bio, skills, interests, location } = req.body
    const user = db.data.users[userIdx]
    if (name) user.name = name
    if (bio !== undefined) user.bio = bio
    if (skills) user.skills = skills
    if (interests) user.interests = interests
    if (location) user.location = location

    await db.write()
    const { password, ...userOut } = user
    res.json({ user: userOut })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST AI matching — calls Claude API
router.post('/me/ai-match', authMiddleware, async (req, res) => {
  try {
    const db = await getDb()
    const user = db.data.users.find(u => u.id === req.userId)
    if (!user) return res.status(404).json({ error: 'User not found' })

    const opportunities = db.data.opportunities.filter(o => o.status === 'open')

    const prompt = `You are VolunAI's intelligent matching engine.

Volunteer Profile:
- Name: ${user.name}
- Skills: ${user.skills.join(', ') || 'not specified'}
- Interests: ${user.interests.join(', ') || 'not specified'}  
- Location: ${user.location}
- Bio: ${user.bio || 'not provided'}

Available Opportunities:
${opportunities.map((o, i) => `${i + 1}. ID: ${o.id}
   Title: ${o.title}
   Organization: ${o.organization}
   Category: ${o.category}
   Skills needed: ${o.skills.join(', ')}
   Location: ${o.location}
   Schedule: ${o.schedule}
   Description: ${o.description.substring(0, 120)}...`).join('\n\n')}

Rank ALL ${opportunities.length} opportunities by match quality for this volunteer. Return ONLY valid JSON (no markdown, no explanation):
{
  "matches": [
    {
      "opportunity_id": "opp1",
      "score": 96,
      "reason": "One sentence why this is a great match"
    }
  ],
  "summary": "One sentence personalized summary for the volunteer"
}`

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        messages: [{ role: 'user', content: prompt }]
      })
    })

    const data = await response.json()
    const text = data.content?.[0]?.text || ''

    let parsed
    try {
      const clean = text.replace(/```json|```/g, '').trim()
      parsed = JSON.parse(clean)
    } catch {
      // Fallback scoring if API not available
      parsed = {
        matches: opportunities.map((o, i) => ({
          opportunity_id: o.id,
          score: Math.max(50, 95 - i * 7),
          reason: `Your profile shows strong alignment with ${o.category} volunteering`
        })),
        summary: `Great profile, ${user.name}! We found ${opportunities.length} opportunities for you.`
      }
    }

    // Merge scores back into opportunities
    const scored = parsed.matches
      .map(m => {
        const opp = opportunities.find(o => o.id === m.opportunity_id)
        if (!opp) return null
        return { ...opp, match_score: m.score, match_reason: m.reason, spots_available: opp.spots_total - opp.spots_filled }
      })
      .filter(Boolean)
      .sort((a, b) => b.match_score - a.match_score)

    res.json({ matches: scored, summary: parsed.summary })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
