import { useEffect, useRef, useState } from 'react';

export const useDraw = (onDraw) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const prevPoint = useRef(null);

  const getNormalizedPoint = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    };
  };

  const startDrawing = (e) => {
    setIsDrawing(true);
    prevPoint.current = getNormalizedPoint(e);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const currentPoint = getNormalizedPoint(e);
    const ctx = canvasRef.current.getContext('2d');
    
    if (onDraw) onDraw({ ctx, currentPoint, prevPoint: prevPoint.current });
    prevPoint.current = currentPoint;
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    prevPoint.current = null;
  };

  return { canvasRef, startDrawing, draw, stopDrawing };
};