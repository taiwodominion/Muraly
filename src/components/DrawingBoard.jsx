import React, { useEffect, useState, useCallback } from "react";
import { supabase } from "../lib/supabase";
import useDraw from "../hooks/useDraw";
import Toolbar from "./Toolbar";
import "../css/Whiteboard.css";

function DrawingBoard({ roomId }) {
  const [color, setColor] = useState("#4f46e5");
  const [size, setSize] = useState(5);
  const [isEraser, setIsEraser] = useState(false);
  const [copied, setCopied] = useState(false);
  const [channel, setChannel] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState(1);

  const renderLine = useCallback((ctx, { currentPoint, prevPoint, color, size }) => {
    if (!prevPoint || !currentPoint) return;
    const { width, height } = ctx.canvas;

    ctx.beginPath();
    ctx.lineWidth = size;
    ctx.strokeStyle = color;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.moveTo(prevPoint.x * width, prevPoint.y * height);
    ctx.lineTo(currentPoint.x * width, currentPoint.y * height);
    ctx.stroke();
  }, []);

  useEffect(() => {
    const loadHistory = async () => {
      const { data } = await supabase
        .from("drawings")
        .select("draw_data")
        .eq("room_id", roomId)
        .order("created_at", { ascending: true });

      if (data && canvasRef.current) {
        const ctx = canvasRef.current.getContext("2d");
        data.forEach((row) => renderLine(ctx, row.draw_data));
      }
    };

    loadHistory();

    const roomChannel = supabase.channel(`room_${roomId}`, {
      config: { presence: { key: roomId } },
    });

    roomChannel
      .on("presence", { event: "sync" }, () => {
        const state = roomChannel.presenceState();
        setOnlineUsers(Object.keys(state).length);
      })
      .on("broadcast", { event: "drawing" }, ({ payload }) => {
        const ctx = canvasRef.current.getContext("2d");
        renderLine(ctx, payload);
      })
      .on("broadcast", { event: "clear" }, () => {
        const ctx = canvasRef.current.getContext("2d");
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await roomChannel.track({ online_at: new Date().toISOString() });
        }
      });

    setChannel(roomChannel);
    return () => { supabase.removeChannel(roomChannel); };
  }, [roomId, renderLine]);

  const { canvasRef, startDrawing, draw, stopDrawing } = useDraw(
    async ({ ctx, currentPoint, prevPoint }) => {
      const drawColor = isEraser ? "#ffffff" : color;
      const drawSize = isEraser ? size * 4 : size; // Eraser is usually chunkier

      const drawData = { currentPoint, prevPoint, color: drawColor, size: drawSize };
      renderLine(ctx, drawData);

      if (channel) {
        channel.send({ type: "broadcast", event: "drawing", payload: drawData });
      }

      await supabase.from("drawings").insert([{ room_id: roomId, draw_data: drawData }]);
    }
  );

  const handleClear = async () => {
    if (!window.confirm("Clear the board for everyone?")) return;
    const ctx = canvasRef.current.getContext("2d");
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    await supabase.from("drawings").delete().eq("room_id", roomId);
    if (channel) channel.send({ type: "broadcast", event: "clear" });
  };

  const handleShare = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.download = `whiteboard-${roomId}.png`;
    link.href = canvasRef.current.toDataURL();
    link.click();
  };

  return (
    <div className="whiteboard-container">
      <Toolbar 
        color={color} setColor={setColor}
        size={size} setSize={setSize}
        isEraser={isEraser} setIsEraser={setIsEraser}
        onDownload={handleDownload}
        onClear={handleClear}
        onShare={handleShare}
        copied={copied}
        onlineUsers={onlineUsers}
      />

      <div className="canvas-wrapper">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          width={1600}
          height={900}
        />
      </div>
    </div>
  );
}

export default DrawingBoard;