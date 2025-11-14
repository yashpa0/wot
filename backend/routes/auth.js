const express = require('express')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const router = express.Router()
const dotenv = require('dotenv')
dotenv.config()
router.post('/register', async (req, res) => {
  const { username, password } = req.body
  if (!username || !password) return res.status(400).json({ message: 'Missing' })
  const exists = await User.findOne({ username })
  if (exists) return res.status(400).json({ message: 'User exists' })
  const passwordHash = await bcrypt.hash(password, 10)
  const user = new User({ username, passwordHash })
  await user.save()
  const token = jwt.sign({ id: user._id, username: user.username }, process.env.JWT_SECRET)
  res.json({ token, username: user.username })
})
router.post('/login', async (req, res) => {
  const { username, password } = req.body
  if (!username || !password) return res.status(400).json({ message: 'Missing' })
  const user = await User.findOne({ username })
  if (!user) return res.status(400).json({ message: 'Invalid' })
  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) return res.status(400).json({ message: 'Invalid' })
  const token = jwt.sign({ id: user._id, username: user.username }, process.env.JWT_SECRET)
  res.json({ token, username: user.username })
})
module.exports = router
