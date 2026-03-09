import React from 'react';
import RoomManager from '../components/RoomManager';
import { useRoomActions } from '../hooks/useRoomActions';
import '../css/variables.css';
import '../css/RoomManager.css';

export default function Landing() {
  const { createRoom, joinRoom } = useRoomActions();

  return (
    <div className="landing-page">
      <RoomManager 
        onCreate={createRoom} 
        onJoin={joinRoom} 
      />
    </div>
  );
}