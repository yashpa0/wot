import React, { useEffect, useRef, useState } from 'react'
import { post } from '../api'

export default function GameSnake({ go, token }) {
  const cvsRef = useRef()
  const [score, setScore] = useState(0)
  const [over, setOver] = useState(false)

  useEffect(() => {
    const cvs = cvsRef.current
    const ctx = cvs.getContext('2d')
    const size = 20
    const cols = 20
    const rows = 20
    cvs.width = cols * size
    cvs.height = rows * size
    let snake = [{ x: 10, y: 10 }]
    let dir = { x: 1, y: 0 }
    let food = { x: 5, y: 5 }
    let running = true
    let loopId

    function placeFood() {
      food = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) }
      if (snake.some(s => s.x === food.x && s.y === food.y)) placeFood()
    }

    function draw() {
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, cvs.width, cvs.height)
      ctx.fillStyle = '#f00'
      ctx.fillRect(food.x * size, food.y * size, size - 1, size - 1)
      ctx.fillStyle = '#0f0'
      snake.forEach(s => ctx.fillRect(s.x * size, s.y * size, size - 1, size - 1))
    }

    function update() {
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y }
      if (head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows || snake.some(s => s.x === head.x && s.y === head.y)) {
        running = false
        setOver(true)
        return
      }
      snake.unshift(head)
      if (head.x === food.x && head.y === food.y) {
        setScore(s => s + 1)
        placeFood()
      } else snake.pop()
      draw()
      if (running) loopId = setTimeout(update, 110)
    }

    draw()
    loopId = setTimeout(update, 110)

    function key(e) {
      if (e.key === 'ArrowUp' && dir.y !== 1) dir = { x: 0, y: -1 }
      if (e.key === 'ArrowDown' && dir.y !== -1) dir = { x: 0, y: 1 }
      if (e.key === 'ArrowLeft' && dir.x !== 1) dir = { x: -1, y: 0 }
      if (e.key === 'ArrowRight' && dir.x !== -1) dir = { x: 1, y: 0 }
    }

    window.addEventListener('keydown', key)

    return () => {
      running = false
      clearTimeout(loopId)
      window.removeEventListener('keydown', key)
    }
  }, [])

  async function save() {
    await post('/games/score', { game: 'Snake', score }, token)
    go('dashboard')
  }

  return (
    <div>
      <div className="header">
        <h2>Snake</h2>
        <button onClick={() => go('dashboard')}>Back</button>
      </div>
      <canvas ref={cvsRef}></canvas>
      <div className="center">
        <div className="score">Score: {score}</div>
        {over ? (
          <div style={{display:'flex',gap:12,justifyContent:'center',marginTop:12}}>
            <button onClick={save}>Save Score</button>
            <button onClick={() => window.location.reload()}>Restart</button>
          </div>
        ) : (
          <div className="small" style={{marginTop:8}}>Use arrow keys to move</div>
        )}
      </div>
    </div>
  )
}
