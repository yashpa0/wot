const express = require('express')
const mongoose = require('mongoose')
const auth = require('../middleware/auth')
const Score = require('../models/Score')
const router = express.Router()

// Save or update highest score
router.post('/score', auth, async (req, res) => {
  const { game, score } = req.body
  if (!game || typeof score !== 'number') {
    return res.status(400).json({ message: 'Invalid data' })
  }

  try {
    // Find if this user already has a score for this game
    const existing = await Score.findOne({ user: req.user.id, game })

    if (existing) {
      if (score > existing.score) {
        existing.score = score
        existing.date = new Date()
        await existing.save()
        return res.json({ message: 'High score updated', score: existing.score })
      } else {
        return res.json({ message: 'Existing high score is higher', score: existing.score })
      }
    } else {
      // No score yet for this game
      const newScore = new Score({ user: req.user.id, game, score })
      await newScore.save()
      return res.json({ message: 'New score saved', score: newScore.score })
    }
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Get only one best score per game for the current user
router.get('/scores', auth, async (req, res) => {
  try {
    const userId = req.user.id

    const scores = await Score.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      { $sort: { score: -1 } },
      {
        $group: {
          _id: '$game',
          score: { $first: '$score' },
          date: { $first: '$date' }
        }
      },
      { $project: { _id: 0, game: '$_id', score: 1, date: 1 } },
      { $sort: { score: -1 } } // Optional: show highest first
    ])

    res.json(scores)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Error fetching scores' })
  }
})

// Global leaderboard (top 10 for a game)
router.get('/top/:game', async (req, res) => {
  try {
    const g = req.params.game
    const top = await Score.find({ game: g })
      .sort({ score: -1 })
      .limit(10)
      .populate('user', 'username')
    res.json(top)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Error fetching leaderboard' })
  }
})

module.exports = router
