import { useState, useCallback, useEffect } from 'react'
import { useSocket } from '../context/SocketProvider'
import { useNavigate } from 'react-router-dom'

const Lobby = () => {
  const [email, setEmail] = useState('')
  const [room, setRoom] = useState('')

  const socket = useSocket()
  const navigate = useNavigate()

  const handleSubmit = useCallback((e) => {
    e.preventDefault()
    socket.emit("room:join", { email, room })
  }, [email, room, socket])

  const handleJoinRoom = useCallback((data) => {
    const { room } = data
    navigate(`/room/${room}`)
  }, [navigate])

  useEffect(() => {
    socket.on("room:join", handleJoinRoom)
    return () => {
      socket.off("room:join", handleJoinRoom)
    }
  }, [socket, handleJoinRoom])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <h1>Lobby</h1>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <label htmlFor="email">Email</label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
        />
        <br />
        <label htmlFor="room">Room</label>
        <input
          type="text"
          id="room"
          value={room}
          onChange={(e) => setRoom(e.target.value)}
          placeholder="Enter room code"
        />
        <br />
        <button type="submit">Join Room</button>
      </form>
    </div>
  )
}

export default Lobby