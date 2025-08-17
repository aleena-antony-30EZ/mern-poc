// frontend/src/App.jsx

import React, { useEffect, useState } from 'react'

// Make API_BASE empty string to use same origin and port as frontend
const API_BASE = ''

export default function App() {
  const [hello, setHello] = useState('')
  const [users, setUsers] = useState([])

  useEffect(() => {
    fetch(`${API_BASE}/api/hello`)
      .then(r => r.json())
      .then(j => setHello(j.message))
      .catch(e => setHello('error'))

    fetch(`${API_BASE}/api/users`)
      .then(r => {
        if (!r.ok) return []
        return r.json()
      })
      .then(j => setUsers(j))
      .catch(e => setUsers([]))
  }, [])

  const addUser = async () => {
    const name = prompt('User name')
    if (!name) return
    await fetch(`${API_BASE}/api/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    })
    const res = await fetch(`${API_BASE}/api/users`)
    const j = await res.json()
    setUsers(j)
  }

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 20 }}>
      <h1>MERN POC — Frontend</h1>
      <p>Backend says: <strong>{hello}</strong></p>

      <h2>Users</h2>
      <button onClick={addUser}>Add user</button>
      <ul>
        {users.length === 0 ? <li>No users (try adding)</li> : users.map(u => (
          <li key={u._id}>{u.name || u._id}</li>
        ))}
      </ul>

      <footer style={{ marginTop: 20 }}>
        <small>Frontend and backend served via the same domain and port using Ingress</small>
      </footer>
    </div>
  )
}

