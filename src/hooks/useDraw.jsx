import { useEffect, useRef, useState } from 'react';

function useDraw(onDraw) {
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef(null);
  const prevPoint = useRef(null);

  // Converts mouse/touch coordinates to a 0-1 scale relative to canvas size
  // This ensures the drawing looks the same on a small phone vs a big monitor
  const getPoint = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    return {
      x: x / rect.width,
      y: y / rect.height,
    };
  };

  const startDrawing = (e) => {
    setIsDrawing(true);
    prevPoint.current = getPoint(e);
  };

  const draw = (e) => {
    if (!isDrawing || !onDraw) return;

    const currentPoint = getPoint(e);
    const ctx = canvasRef.current?.getContext('2d');

    if (!currentPoint || !ctx) return;

    // Trigger the callback we defined in DrawingBoard.jsx
    onDraw({ ctx, currentPoint, prevPoint: prevPoint.current });
    
    // Update the "previous" point to the current one for the next frame
    prevPoint.current = currentPoint;
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    prevPoint.current = null;
  };

  // Clean up mouse events if the user leaves the window while drawing
  useEffect(() => {
    const handleMouseUp = () => stopDrawing();
    window.addEventListener('mouseup', handleMouseUp);
    return () => window.removeEventListener('mouseup', handleMouseUp);
  }, []);

  return {
    canvasRef,
    startDrawing,
    draw,
    stopDrawing,
  };
}

export default useDraw;