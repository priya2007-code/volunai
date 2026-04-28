import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { v4 as uuidv4 } from 'uuid'
import { getDb } from '../db.js'

const router = Router()

router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, skills, interests, location } = req.body
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' })
    }
    const db = await getDb()
    const existing = db.data.users.find(u => u.email === email)
    if (existing) return res.status(409).json({ error: 'Email already registered' })

    const hashed = await bcrypt.hash(password, 10)
    const user = {
      id: uuidv4(),
      name,
      email,
      password: hashed,
      skills: skills || [],
      interests: interests || [],
      location: location || 'Chennai',
      bio: '',
      avatar_emoji: ['🧑', '👩', '👨', '🧑‍💻', '👩‍🎓', '🧑‍🔬'][Math.floor(Math.random() * 6)],
      created_at: new Date().toISOString()
    }
    db.data.users.push(user)
    await db.write()

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' })
    const { password: _, ...userOut } = user
    res.json({ token, user: userOut })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const db = await getDb()
    const user = db.data.users.find(u => u.email === email)
    if (!user) return res.status(401).json({ error: 'Invalid email or password' })

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) return res.status(401).json({ error: 'Invalid email or password' })

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' })
    const { password: _, ...userOut } = user
    res.json({ token, user: userOut })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
