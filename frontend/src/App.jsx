import React, { useState, useEffect } from 'react'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import GameBreakout from './pages/GameBreakout'
import GameSnake from './pages/GameSnake'
import GameTicTac from './pages/GameTicTac'
import GameMemory from './pages/GameMemory'

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [username, setUsername] = useState(localStorage.getItem('username') || '')
  const [route, setRoute] = useState('login')

  useEffect(() => {
    const updateRoute = () => {
      const hash = window.location.hash.replace('#', '')

      if (!token) {
        // Logged out -> show login/register
        setRoute(hash || 'login')
      } else {
        // Logged in -> show dashboard or game
        setRoute(hash || 'dashboard')
      }
    }

    updateRoute()
    window.addEventListener('hashchange', updateRoute)

    return () => window.removeEventListener('hashchange', updateRoute)
  }, [token])

  // ⭐ FIXED go() - updates route instantly
  const go = (page) => {
    window.location.hash = page
    setRoute(page)   // ← instant React rerender
  }

  const handleLogin = (t, u) => {
    localStorage.setItem('token', t)
    localStorage.setItem('username', u)
    setToken(t)
    setUsername(u)
    go('dashboard')
  }

  const handleLogout = () => {
    localStorage.clear()
    setToken(null)
    setUsername('')
    go('login')
  }

  return (
    <div className="app">
      {!token ? (
        route === 'register'
          ? <Register onRegister={handleLogin} go={go} />
          : <Login onLogin={handleLogin} go={go} />

      ) : (
        <>
          {route === 'dashboard' && (
            <Dashboard
              username={username}
              token={token}
              go={go}
              onLogout={handleLogout}
            />
          )}

          {route === 'breakout' && <GameBreakout token={token} go={go} />}
          {route === 'snake' && <GameSnake token={token} go={go} />}
          {route === 'ttt' && <GameTicTac token={token} go={go} />}
          {route === 'memory' && <GameMemory token={token} go={go} />}
        </>
      )}
    </div>
  )
}
