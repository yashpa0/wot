import React, { useState } from 'react'
import { post } from '../api'
import '../styles.css'

export default function Login({ onLogin, go }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()

    const res = await post('/auth/login', { username, password })

    if (res.token) {
      onLogin(res.token, res.username)
    } else {
      setError(res.message || 'Invalid credentials')
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-glass">

        <h2 className="title">Login</h2>

        <form onSubmit={handleSubmit} className="auth-form">
          <input
            className="auth-input"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            className="auth-input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="auth-buttons">
            <button type="submit" className="btn-primary">Login</button>
            <button type="button" className="btn-secondary" onClick={() => go('register')}>
              Register
            </button>
          </div>
        </form>

        {error && <div className="auth-error">{error}</div>}
      </div>
    </div>
  )
}
