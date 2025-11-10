import React from "react";

/* Generic glass wrapper for consistent cards */
export default function GlassCard({ children, style }) {
  return (
    <div className="glass-card" style={style}>
      {children}
    </div>
  );
}
