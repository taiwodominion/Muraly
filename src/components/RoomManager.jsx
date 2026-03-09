import React, { useState } from 'react';
import '../css/RoomManager.css'

export default function RoomManager({ onCreate, onJoin }) {
  const [roomId, setRoomId] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (roomId.trim()) {
      onJoin(roomId.trim());
    }
  };

  return (
    <div className="card">
      <h1>Real-time Board</h1>
      
      <button onClick={onCreate} className="btn-main">
        Create New Board
      </button>

      <div className="separator">
        <span>OR</span>
      </div>

      <form onSubmit={handleSubmit}>
        <input 
          placeholder="Enter Room ID" 
          value={roomId} 
          onChange={(e) => setRoomId(e.target.value)}
        />
        <button type="submit" className="btn-sub">
          Join Room
        </button>
      </form>
    </div>
  );
}