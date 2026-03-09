import React, { useEffect, useState, useCallback } from "react";
import { supabase } from "../lib/supabase";
import  useDraw from "../hooks/useDraw";
import { Trash2, Download, RotateCcw } from "lucide-react";
import "../css/Whiteboard.css";
import "../css/Toolbar.css";

function DrawingBoard({ roomId }) {
  const [color, setColor] = useState("#4f46e5");
  const [size, setSize] = useState(5);
  const [channel, setChannel] = useState(null);

  const renderLine = useCallback(
    (ctx, { currentPoint, prevPoint, color, size }) => {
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
    },
    [],
  );

  useEffect(() => {
    const loadHistory = async () => {
      const { data, error } = await supabase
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
  }, [roomId, renderLine]);

  useEffect(() => {
    const roomChannel = supabase.channel(`room_${roomId}`, {
      config: { broadcast: { self: false } },
    });

    roomChannel
      .on("broadcast", { event: "drawing" }, ({ payload }) => {
        const ctx = canvasRef.current.getContext("2d");
        renderLine(ctx, payload);
      })
      .on("broadcast", { event: "clear" }, () => {
        const ctx = canvasRef.current.getContext("2d");
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      })
      .subscribe();

    setChannel(roomChannel);
    return () => {
      supabase.removeChannel(roomChannel);
    };
  }, [roomId, renderLine]);

  // 3. Handle Local Drawing & Saving
  const { canvasRef, startDrawing, draw, stopDrawing } = useDraw(
    async ({ ctx, currentPoint, prevPoint }) => {
      const drawData = { currentPoint, prevPoint, color, size };
      renderLine(ctx, drawData);

      // Broadcast for instant feedback to others
      if (channel) {
        channel.send({
          type: "broadcast",
          event: "drawing",
          payload: drawData,
        });
      }

      // Save to Database for persistence
      await supabase
        .from("drawings")
        .insert([{ room_id: roomId, draw_data: drawData }]);
    },
  );

  const handleClear = async () => {
    const ctx = canvasRef.current.getContext("2d");
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

    // Clear from DB
    await supabase.from("drawings").delete().eq("room_id", roomId);

    if (channel) channel.send({ type: "broadcast", event: "clear" });
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.download = `whiteboard-${roomId}.png`;
    link.href = canvasRef.current.toDataURL();
    link.click();
  };

  return (
    <div className="whiteboard-wrapper">
      <div className="toolbar">
        <div className="tool-group">
          <span className="tool-label">Color</span>
          <input
            type="color"
            className="color-input"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
        </div>
        <div className="tool-group">
          <span className="tool-label">Size</span>
          <input
            type="range"
            className="size-slider"
            min="1"
            max="20"
            value={size}
            onChange={(e) => setSize(parseInt(e.target.value))}
          />
        </div>
        <div className="tool-group">
          <button
            onClick={handleClear}
            className="icon-btn danger"
            title="Clear All"
          >
            <Trash2 size={20} />
          </button>
          <button
            onClick={handleDownload}
            className="icon-btn"
            title="Save Image"
          >
            <Download size={20} />
          </button>
        </div>
      </div>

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

export default DrawingBoard;
