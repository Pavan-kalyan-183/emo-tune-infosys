import React, { useState } from "react";
import { FaPlay, FaPause } from "react-icons/fa";

export default function MusicPlayer() {
  const [playing, setPlaying] = useState(false);

  return (
    <div style={{padding:12,display:'flex',alignItems:'center',gap:12,justifyContent:'space-between', background:'rgba(0,0,0,0.28)', borderRadius:12}}>
      <div style={{display:'flex',gap:12,alignItems:'center'}}>
        <div style={{width:46,height:46,borderRadius:8, background:'linear-gradient(135deg,#ff3bd8,#9c7aff)'}} />
        <div style={{minWidth:150}}>
          <div style={{fontWeight:700}}>No song playing</div>
          <div style={{fontSize:13, color:'rgba(255,255,255,0.7)'}}>—</div>
        </div>
      </div>

      <div style={{display:'flex',alignItems:'center',gap:10}}>
        <button onClick={()=>setPlaying(p=>!p)} style={{padding:10, borderRadius:10, border:'none', background:'linear-gradient(90deg,#9c7aff,#ff3bd8)', color:'#fff', cursor:'pointer'}}>
          {playing ? <FaPause/> : <FaPlay/>}
        </button>
      </div>
    </div>
  );
}
