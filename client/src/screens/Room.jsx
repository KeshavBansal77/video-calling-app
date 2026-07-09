import { useState, useCallback, useEffect, useRef } from 'react'
import { useSocket } from '../context/SocketProvider'
import { useNavigate } from 'react-router-dom'
import peer from '../service/peer'

const Room = () => {
  const socket = useSocket()
  const navigate = useNavigate()
  const [remoteSocketId, setRemoteSocketId] = useState(null)
  const [myStream, setMyStream] = useState(null)
  const [remoteStream, setRemoteStream] = useState(null)

  const myVideoRef = useRef(null)
  const remoteVideoRef = useRef(null)

  const handleEndCall = useCallback(() => {
    // Stop all local tracks
    if (myStream) {
      myStream.getTracks().forEach(track => track.stop())
    }
    setMyStream(null)
    setRemoteStream(null)

    // Close peer connection
    peer.peer.close()

    // Notify the other user
    if (remoteSocketId) {
      socket.emit("call:end", { to: remoteSocketId })
    }

    navigate("/")
  }, [myStream, remoteSocketId, socket, navigate])

  const handleRemoteEndCall = useCallback(() => {
    if (myStream) {
      myStream.getTracks().forEach(track => track.stop())
    }
    setMyStream(null)
    setRemoteStream(null)
    peer.peer.close()
    navigate("/")
  }, [myStream, navigate])

  const handleUserJoined = useCallback(({ email, id }) => {
    console.log(`Email ${email} joined room`)
    setRemoteSocketId(id)
  }, [])

  const handleCallUser = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: true,
    })
    const offer = await peer.getOffer()
    socket.emit("user:call", { to: remoteSocketId, offer })
    setMyStream(stream)
  }, [remoteSocketId, socket])

  const handleIncomingCall = useCallback(async ({ from, offer }) => {
    setRemoteSocketId(from)
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: true,
    })
    setMyStream(stream)
    console.log("Incoming call", from, offer)
    const ans = await peer.getAnswer(offer)
    socket.emit("call:accepted", { to: from, ans })
  }, [socket])

  const sendStreams = useCallback(() => {
    for (const track of myStream.getTracks()) {
      peer.peer.addTrack(track, myStream)
    }
  }, [myStream])

  const handleCallAccepted = useCallback(({ from, ans }) => {
    peer.setRemoteDescription(ans)
    console.log("Call accepted!")
    sendStreams()
  }, [sendStreams])

  const handleNegoNeeded = useCallback(async () => {
    const offer = await peer.getOffer()
    socket.emit("peer:nego:needed", { offer, to: remoteSocketId })
  }, [remoteSocketId, socket])

  const handleNegoIncoming = useCallback(async ({ from, offer }) => {
    const ans = await peer.getAnswer(offer)
    socket.emit("peer:nego:done", { to: from, ans })
  }, [socket])

  const handleNegoFinal = useCallback(async ({ ans }) => {
    await peer.setRemoteDescription(ans)
  }, [])

  useEffect(() => {
    peer.peer.addEventListener("negotiationneeded", handleNegoNeeded)
    return () => {
      peer.peer.removeEventListener("negotiationneeded", handleNegoNeeded)
    }
  }, [handleNegoNeeded])

  useEffect(() => {
    peer.peer.addEventListener("track", (ev) => {
      const remoteStream = ev.streams
      console.log("GOT TRACKS!")
      setRemoteStream(remoteStream[0])
    })
  }, [])

  useEffect(() => {
    socket.on("user:joined", handleUserJoined)
    socket.on("incoming:call", handleIncomingCall)
    socket.on("call:accepted", handleCallAccepted)
    socket.on("peer:nego:needed", handleNegoIncoming)
    socket.on("peer:nego:final", handleNegoFinal)
    socket.on("call:ended", handleRemoteEndCall)

    return () => {
      socket.off("user:joined", handleUserJoined)
      socket.off("incoming:call", handleIncomingCall)
      socket.off("call:accepted", handleCallAccepted)
      socket.off("peer:nego:needed", handleNegoIncoming)
      socket.off("peer:nego:final", handleNegoFinal)
      socket.off("call:ended", handleRemoteEndCall)
    }
  }, [socket, handleUserJoined, handleIncomingCall, handleCallAccepted, handleNegoIncoming, handleNegoFinal, handleRemoteEndCall])

  useEffect(() => {
    if (myVideoRef.current && myStream) {
      myVideoRef.current.srcObject = myStream
    }
  }, [myStream])

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream
    }
  }, [remoteStream])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px' }}>
      <h1>Room</h1>
      <h4>{remoteSocketId ? "Connected" : "No one in room"}</h4>
      {myStream && <button onClick={sendStreams}>Send Stream</button>}
      {remoteSocketId && <button onClick={handleCallUser}>CALL</button>}
      {myStream && (
        <button
          onClick={handleEndCall}
          style={{ backgroundColor: 'red', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '5px', cursor: 'pointer', marginTop: '10px' }}
        >
          End Call
        </button>
      )}

      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
        <div>
          <h3>My Stream</h3>
          {myStream && (
            <video
              ref={myVideoRef}
              autoPlay
              muted
              playsInline
              style={{ width: '300px', height: '225px', background: '#000' }}
            />
          )}
        </div>
        <div>
          <h3>Remote Stream</h3>
          {remoteStream && (
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              style={{ width: '300px', height: '225px', background: '#000' }}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default Room
