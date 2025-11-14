import React, { useState } from 'react'
import { post } from '../api'
import '../styles.css'

export default function Register({ onRegister, go }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()

    const res = await post('/auth/register', { username, password })

    if (res.token) {
      onRegister(res.token, res.username)
    } else if (res.message) {
      setError(res.message)
    } else {
      setError('Something went wrong')
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-glass">

        <h2 className="title">Register</h2>

        <form onSubmit={handleSubmit} className="auth-form">
          <input
            className="auth-input"
            placeholder="Create Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            className="auth-input"
            type="password"
            placeholder="Create Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="auth-buttons">
            <button type="submit" className="btn-primary">Register</button>
            <button type="button" className="btn-secondary" onClick={() => go('login')}>
              Back to Login
            </button>
          </div>
        </form>

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}
      </div>
    </div>
  )
}
