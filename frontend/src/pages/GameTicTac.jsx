import React, { useState } from 'react'
import { post } from '../api'

export default function GameTicTac({ go, token }) {
  const [board, setBoard] = useState(Array(9).fill(null))
  const [xTurn, setXTurn] = useState(true)
  const [winner, setWinner] = useState(null)
  const [score, setScore] = useState(0)

  function checkWinner(bd) {
    const lines = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ]
    for (let [a,b,c] of lines) {
      if (bd[a] && bd[a] === bd[b] && bd[a] === bd[c]) return bd[a]
    }
    return null
  }

  function clickCell(i) {
    if (winner || board[i]) return
    const nb = [...board]
    nb[i] = xTurn ? 'X' : 'O'
    setBoard(nb)
    const w = checkWinner(nb)
    if (w) {
      setWinner(w)
      setScore(w === 'X' ? 1 : 0)
    } else if (!nb.includes(null)) {
      setWinner('Draw')
      setScore(0)
    } else {
      setXTurn(!xTurn)
    }
  }

  async function save() {
    await post('/games/score', { game: 'TicTacToe', score }, token)
    go('dashboard')
  }

  return (
    <div>
      <div className="header">
        <h2>Tic Tac Toe</h2>
        <button onClick={() => go('dashboard')}>Back</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,100px)',gap:8,justifyContent:'center',margin:'18px auto'}}>
        {board.map((v,i)=>(
          <div key={i} onClick={()=>clickCell(i)} style={{width:100,height:100,display:'flex',alignItems:'center',justifyContent:'center',fontSize:36,background:'#0b1220',borderRadius:8,cursor:'pointer',color:'#fff'}}>
            {v}
          </div>
        ))}
      </div>
      <div className="center" style={{marginTop:12}}>
        <div className="score">{winner ? (winner==='Draw' ? 'Draw!' : `${winner} wins!`) : `${xTurn ? 'X' : 'O'}'s turn`}</div>
        {winner ? (
          <div style={{display:'flex',gap:12,justifyContent:'center',marginTop:12}}>
            <button onClick={save}>Save Score</button>
            <button onClick={() => window.location.reload()}>Restart</button>
          </div>
        ) : (
          <div className="small" style={{marginTop:8}}>Click a cell to play</div>
        )}
      </div>
    </div>
  )
}
