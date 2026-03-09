import React, { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { supabase } from '../lib/supabase';
import { useDraw } from '../hooks/useDraw';
import '../css/whiteboard.css';

export default function WhiteboardPage() {
  const [, params] = useRoute('/whiteboard/:id');
  const roomId = params.id;
  const [channel, setChannel] = useState(null);

  // This function draws the actual line on the canvas
  const renderLine = (ctx, { currentPoint, prevPoint, color, size }) => {
    if (!prevPoint || !currentPoint) return;
    const { width, height } = ctx.canvas;

    ctx.beginPath();
    ctx.lineWidth = size || 5;
    ctx.strokeStyle = color || '#000000';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.moveTo(prevPoint.x * width, prevPoint.y * height);
    ctx.lineTo(currentPoint.x * width, currentPoint.y * height);
    ctx.stroke();
  };

  const { canvasRef, startDrawing, draw, stopDrawing } = useDraw(({ ctx, currentPoint, prevPoint }) => {
    const drawData = { currentPoint, prevPoint, color: '#000000', size: 5 };
    renderLine(ctx, drawData);

    // BROADCAST: Send this move to everyone else in the room
    if (channel) {
      channel.send({
        type: 'broadcast',
        event: 'drawing',
        payload: drawData,
      });
    }
  });

  useEffect(() => {
    // Join a unique channel for this specific board
    const roomChannel = supabase.channel(`room_${roomId}`, {
      config: { broadcast: { self: false } } // Don't send back to ourselves
    });

    roomChannel
      .on('broadcast', { event: 'drawing' }, ({ payload }) => {
        const ctx = canvasRef.current.getContext('2d');
        renderLine(ctx, payload);
      })
      .subscribe();

    setChannel(roomChannel);

    return () => {
      supabase.removeChannel(roomChannel);
    };
  }, [roomId]);

  return (
    <div className="whiteboard-wrapper">
      <div className="canvas-card">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          width={1200}
          height={800}
        />
      </div>
    </div>
  );
}