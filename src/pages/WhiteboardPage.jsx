import React from 'react';
import { useRoute } from 'wouter';
import DrawingBoard from '../components/DrawingBoard';

function WhiteboardPage() {
  const [, params] = useRoute('/whiteboard/:id');
  const roomId = params.id;

  return (
    <main className="page-container">
      <DrawingBoard roomId={roomId} />
    </main>
  );
}

export default WhiteboardPage;