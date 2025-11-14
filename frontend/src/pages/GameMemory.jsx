import React, { useEffect, useState } from 'react'
import { post } from '../api'

export default function GameMemory({ go, token }) {
  const symbols = ['🍎','🍌','🍒','🍇','🍉','🍋','🍑','🍓']
  const [cards, setCards] = useState([])
  const [flipped, setFlipped] = useState([])
  const [matched, setMatched] = useState([])
  const [score, setScore] = useState(0)
  const [over, setOver] = useState(false)

  useEffect(() => {
    const shuffled = [...symbols.slice(0,6), ...symbols.slice(0,6)]
      .sort(() => Math.random() - 0.5)
      .map((s, i) => ({ id: i, value: s }))
    setCards(shuffled)
    setFlipped([])
    setMatched([])
    setScore(0)
    setOver(false)
  }, [])

  function flipCard(id) {
    if (flipped.length === 2 || flipped.includes(id) || matched.includes(id)) return
    setFlipped(prev => {
      const next = [...prev, id]
      if (next.length === 2) {
        const [a,b] = next
        if (cards[a].value === cards[b].value) {
          setMatched(m => [...m, a, b])
          setScore(s => s + 1)
        }
        setTimeout(() => setFlipped([]), 700)
      }
      return next
    })
  }

  useEffect(() => {
    if (matched.length === cards.length && cards.length > 0) setOver(true)
  }, [matched, cards])

  async function save() {
    await post('/games/score', { game: 'Memory', score }, token)
    go('dashboard')
  }

  return (
    <div>
      <div className="header">
        <h2>Memory Match</h2>
        <button onClick={() => go('dashboard')}>Back</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,80px)',gap:10,justifyContent:'center',marginTop:20}}>
        {cards.map(c => {
          const isFlipped = flipped.includes(c.id) || matched.includes(c.id)
          return (
            <div key={c.id} onClick={() => flipCard(c.id)} style={{
              width:80,height:80,
              background:isFlipped ? '#fff' : '#0b1220',
              color:isFlipped ? '#000' : 'transparent',
              fontSize:28,
              display:'flex',alignItems:'center',justifyContent:'center',
              borderRadius:8,cursor:'pointer',userSelect:'none'
            }}>{isFlipped ? c.value : ''}</div>
          )
        })}
      </div>
      <div className="center" style={{marginTop:12}}>
        <div className="score">Matches: {score}</div>
        {over ? (
          <div style={{display:'flex',gap:12,justifyContent:'center',marginTop:12}}>
            <button onClick={save}>Save Score</button>
            <button onClick={() => window.location.reload()}>Restart</button>
          </div>
        ) : (
          <div style={{marginTop:8}}><button onClick={() => window.location.reload()}>Restart</button></div>
        )}
      </div>
    </div>
  )
}
