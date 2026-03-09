import React from "react";
import { Pencil, Eraser, Download, Trash2, Share2, Users, Sun, Moon } from "lucide-react";

export default function Toolbar({
  color, setColor,
  size, setSize,
  isEraser, setIsEraser,
  onDownload, onClear, onShare,
  copied, onlineUsers,
  theme, toggleTheme
}) {
  return (
    <div className="toolbar">
      <div className="tool-group">
        <button 
          onClick={() => setIsEraser(false)} 
          className={`icon-btn ${!isEraser ? 'active' : ''}`}
          title="Pencil"
        >
          <Pencil size={20} />
        </button>
        <button 
          onClick={() => setIsEraser(true)} 
          className={`icon-btn ${isEraser ? 'active' : ''}`}
          title="Eraser"
        >
          <Eraser size={20} />
        </button>
      </div>

      <div className="tool-group">
        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="color-input"
          disabled={isEraser}
        />
        <input
          type="range"
          min="1" max="25"
          value={size}
          onChange={(e) => setSize(parseInt(e.target.value))}
          className="size-slider"
        />
      </div>

      <div className="tool-group">
        <div className="share-container">
          <button onClick={onShare} className="icon-btn" title="Share Room">
            <Share2 size={20} />
          </button>
          {copied && <span className="toast-popup">Copied!</span>}
        </div>
        
        <button onClick={onDownload} className="icon-btn" title="Download PNG">
          <Download size={20} />
        </button>

        <button onClick={onClear} className="icon-btn danger" title="Clear Board">
          <Trash2 size={20} />
        </button>

        <button onClick={toggleTheme} className="icon-btn theme-toggle">
          {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>

      <div className="presence-indicator">
        <Users size={16} />
        <span>{onlineUsers}</span>
      </div>
    </div>
  );
}