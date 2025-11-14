import React, { useEffect, useState } from 'react'
import { get } from '../api'
import "../dashboard.css"

export default function Dashboard({ go, username, onLogout, token }) {
  const [scores, setScores] = useState([])

  useEffect(() => {
    async function load() {
      const res = await get('/games/scores', token)
      if (Array.isArray(res)) setScores(res)
    }
    load()
  }, [])

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-card">

        {/* Header */}
        <div className="dashboard-header">
          <h1>Welcome, {username}</h1>
          <button className="logout-btn" onClick={onLogout}>Logout</button>
        </div>

        {/* Games */}
        <div className="games-grid">
          <div className="game-box" onClick={() => go('breakout')}>
            <h2>Breakout</h2>
            <p>Destroy all bricks!</p>
          </div>

          <div className="game-box" onClick={() => go('snake')}>
            <h2>Snake</h2>
            <p>Classic snake challenge</p>
          </div>

          <div className="game-box" onClick={() => go('ttt')}>
            <h2>Tic Tac Toe</h2>
            <p>Beat your own record</p>
          </div>

          <div className="game-box" onClick={() => go('memory')}>
            <h2>Memory Match</h2>
            <p>Find all matching pairs</p>
          </div>
        </div>

        {/* Scores */}
        <div className="score-section">
          <h2>Your High Scores</h2>

          {scores.length === 0 && (
            <p className="small">No scores yet — play a game!</p>
          )}

          {scores.length > 0 && (
            <>
              {scores.map((s) => (
                <div key={s.game} className="score-item">
                  <span className="score-game">{s.game}</span>
                  <span className="score-value">{s.score}</span>
                  <span className="score-date">{new Date(s.date).toLocaleDateString()}</span>
                </div>
              ))}
            </>
          )}
        </div>

      </div>
    </div>
  )
}
