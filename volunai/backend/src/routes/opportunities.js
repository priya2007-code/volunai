import { Router } from 'express'
import { v4 as uuidv4 } from 'uuid'
import { getDb } from '../db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

// GET all opportunities with filters
router.get('/', async (req, res) => {
  try {
    const db = await getDb()
    let opps = [...db.data.opportunities]
    const { category, search, status } = req.query

    if (category && category !== 'all') {
      opps = opps.filter(o => o.category.toLowerCase() === category.toLowerCase())
    }
    if (search) {
      const q = search.toLowerCase()
      opps = opps.filter(o =>
        o.title.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q) ||
        o.organization.toLowerCase().includes(q) ||
        o.skills.some(s => s.toLowerCase().includes(q))
      )
    }
    if (status) {
      opps = opps.filter(o => o.status === status)
    }

    // Add spots_available
    opps = opps.map(o => ({
      ...o,
      spots_available: o.spots_total - o.spots_filled,
      applicant_count: o.applicants?.length || 0
    }))

    res.json(opps)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET single opportunity
router.get('/:id', async (req, res) => {
  try {
    const db = await getDb()
    const opp = db.data.opportunities.find(o => o.id === req.params.id)
    if (!opp) return res.status(404).json({ error: 'Opportunity not found' })
    res.json({ ...opp, spots_available: opp.spots_total - opp.spots_filled })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST apply to opportunity
router.post('/:id/apply', authMiddleware, async (req, res) => {
  try {
    const db = await getDb()
    const opp = db.data.opportunities.find(o => o.id === req.params.id)
    if (!opp) return res.status(404).json({ error: 'Opportunity not found' })

    const user = db.data.users.find(u => u.id === req.userId)
    if (!user) return res.status(404).json({ error: 'User not found' })

    // Check already applied
    const alreadyApplied = db.data.applications.find(
      a => a.user_id === req.userId && a.opportunity_id === req.params.id
    )
    if (alreadyApplied) return res.status(409).json({ error: 'Already applied to this opportunity' })

    if (opp.spots_filled >= opp.spots_total) {
      return res.status(400).json({ error: 'No spots available' })
    }

    const application = {
      id: uuidv4(),
      user_id: req.userId,
      opportunity_id: req.params.id,
      status: 'pending',
      message: req.body.message || '',
      applied_at: new Date().toISOString()
    }

    db.data.applications.push(application)
    opp.spots_filled += 1
    if (!opp.applicants) opp.applicants = []
    opp.applicants.push(req.userId)

    await db.write()
    res.json({ application, message: 'Application submitted successfully!' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE withdraw application
router.delete('/:id/apply', authMiddleware, async (req, res) => {
  try {
    const db = await getDb()
    const appIdx = db.data.applications.findIndex(
      a => a.user_id === req.userId && a.opportunity_id === req.params.id
    )
    if (appIdx === -1) return res.status(404).json({ error: 'Application not found' })

    db.data.applications.splice(appIdx, 1)
    const opp = db.data.opportunities.find(o => o.id === req.params.id)
    if (opp) {
      opp.spots_filled = Math.max(0, opp.spots_filled - 1)
      opp.applicants = opp.applicants.filter(id => id !== req.userId)
    }
    await db.write()
    res.json({ message: 'Application withdrawn' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
