import React from "react";
import { Trash2, Download, Users, Share2, Pencil, Eraser } from "lucide-react";

export default function Toolbar({
  color, setColor,
  size, setSize,
  isEraser, setIsEraser,
  onDownload, onClear, onShare,
  copied, onlineUsers
}) {
  return (
    <div className="toolbar">
      <div className="tool-group">
        <button 
          onClick={() => setIsEraser(false)} 
          className={`icon-btn ${!isEraser ? 'active' : ''}`}
          title="Pencil"
        >
          <Pencil size={18} />
        </button>
        <button 
          onClick={() => setIsEraser(true)} 
          className={`icon-btn ${isEraser ? 'active' : ''}`}
          title="Eraser"
        >
          <Eraser size={18} />
        </button>
      </div>

      <div className="tool-group">
        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          disabled={isEraser}
        />
        <input
          type="range"
          min="1" max="25"
          value={size}
          onChange={(e) => setSize(parseInt(e.target.value))}
        />
      </div>

      <div className="tool-group">
        <div className="share-container">
          <button onClick={onShare} className="icon-btn" title="Share Room">
            <Share2 size={18} />
          </button>
          {copied && <span className="toast-popup">Copied!</span>}
        </div>
        <button onClick={onDownload} className="icon-btn" title="Download PNG">
          <Download size={18} />
        </button>
        <button onClick={onClear} className="icon-btn danger" title="Clear Board">
          <Trash2 size={18} />
        </button>
      </div>

      <div className="presence-indicator">
        <Users size={16} />
        <span>{onlineUsers} Online</span>
      </div>
    </div>
  );
}