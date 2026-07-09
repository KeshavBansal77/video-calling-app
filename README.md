# Video Calling App

A real-time peer-to-peer video calling application built with React, Socket.IO, and WebRTC.

## How It Works

### Overview

Two users join the same room, establish a peer-to-peer connection using WebRTC, and stream live video/audio to each other. Socket.IO handles the signaling (exchanging connection details) between peers.

### Flow

1. **Lobby** — User enters their email and a room code, then clicks "Join Room"
2. **Room Join** — Server maps the email to the socket ID and notifies others in the room
3. **Call Initiation** — One user clicks "CALL", which creates a WebRTC offer and sends it via the server
4. **Call Accepted** — The other user auto-accepts, creates an answer, and sends it back
5. **Stream Exchange** — Both users share their camera/mic streams over the peer connection
6. **End Call** — Either user can click "End Call" to stop streams, close the connection, and notify the other

### Signaling Events (Socket.IO)

| Event | Direction | Purpose |
|-------|-----------|---------|
| `room:join` | Client → Server → Client | Join a room and get confirmation |
| `user:joined` | Server → Client | Notify room members of new user |
| `user:call` | Client → Server → Client | Send WebRTC offer to a peer |
| `incoming:call` | Server → Client | Deliver the offer to the callee |
| `call:accepted` | Client → Server → Client | Send WebRTC answer back |
| `peer:nego:needed` | Client → Server → Client | Re-negotiation offer (when tracks change) |
| `peer:nego:done` | Client → Server → Client | Re-negotiation answer |
| `call:end` | Client → Server → Client | Notify peer that call was ended |

### WebRTC (Peer-to-Peer)

- Uses STUN servers (`stun.l.google.com`, `global.stun.twilio.com`) for NAT traversal
- `RTCPeerConnection` handles the actual media streaming
- Offer/Answer model for establishing the connection
- ICE candidates are gathered automatically

## Tech Stack

- **Frontend**: React 19, Vite, React Router
- **Backend**: Node.js, Socket.IO
- **Real-time**: WebRTC for media, Socket.IO for signaling

## Project Structure

```
├── client/
│   ├── src/
│   │   ├── context/
│   │   │   └── SocketProvider.jsx    # Socket.IO context & hook
│   │   ├── screens/
│   │   │   ├── Lobby.jsx            # Join room form
│   │   │   └── Room.jsx             # Video call UI
│   │   ├── service/
│   │   │   └── peer.js              # WebRTC peer connection service
│   │   ├── App.jsx                  # Routes
│   │   └── main.jsx                 # Entry point
│   └── package.json
├── server/
│   ├── index.js                     # Socket.IO server with signaling
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js v18+
- npm

### Install & Run

**Server:**
```bash
cd server
npm install
npm start
```

**Client:**
```bash
cd client
npm install
npm run dev
```

### Usage

1. Open `http://localhost:5173` in two browser tabs
2. Enter different emails but the same room code in both
3. Click "Join Room" on both
4. One user clicks "CALL"
5. Click "Send Stream" to share video
6. Click "End Call" to disconnect

## Notes

- Both users must be in the same room to call each other
- Camera/microphone permissions are required
- Works on localhost; for deployment you may need TURN servers for users behind strict NATs
- React StrictMode causes double socket connections in dev — this is normal and doesn't happen in production
