import React from 'react';
import { useRoute } from 'wouter';
import DrawingBoard from '../components/DrawingBoard';

function WhiteboardPage({ roomId, theme, toggleTheme }) {
  return (
    <DrawingBoard 
      roomId={roomId} 
      theme={theme} 
      toggleTheme={toggleTheme} 
    />
  );
}

export default WhiteboardPage;