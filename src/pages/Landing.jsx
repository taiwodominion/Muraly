import React, { useState } from 'react';
import { useLocation } from 'wouter';
import '../css/variables.css';
import '../css/landing.css';

export default function Landing() {
  const [roomId, setRoomId] = useState('');
  const [, setLocation] = useLocation();

  const createRoom = () => {
    const id = Math.random().toString(36).substring(7);
    setLocation(`/whiteboard/${id}`);
  };

  const joinRoom = (e) => {
    e.preventDefault();
    if (roomId) setLocation(`/whiteboard/${roomId}`);
  };

  return (
    <div className="landing-page">
      <div className="card">
        <h1>Real-time Board</h1>
        <button onClick={createRoom} className="btn-main">Create New Board</button>
        <div className="separator"><span>OR</span></div>
        <form onSubmit={joinRoom}>
          <input 
            placeholder="Enter Room ID" 
            value={roomId} 
            onChange={(e) => setRoomId(e.target.value)}
          />
          <button type="submit" className="btn-sub">Join Room</button>
        </form>
      </div>
    </div>
  );
}