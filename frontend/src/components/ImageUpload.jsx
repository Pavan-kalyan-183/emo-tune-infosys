import React from "react";

export default function ImageUpload() {
  return (
    <div style={{borderRadius:14, padding:14, background:'rgba(0,0,0,0.45)', display:'flex', flexDirection:'column', gap:10}}>
      <div style={{fontWeight:700}}>Upload Image</div>
      <input type="file" accept="image/*" />
      <div style={{fontSize:13, color:'rgba(255,255,255,0.75)'}}>Upload a photo for emotion analysis</div>
    </div>
  );
}
