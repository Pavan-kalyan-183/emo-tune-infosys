import React from "react";

/* Simple placeholder camera preview UI */
export default function CameraPreview() {
  return (
    <div style={{borderRadius:14, overflow:'hidden', background:'rgba(0,0,0,0.45)', height:220, display:'flex', alignItems:'center', justifyContent:'center', color:'rgba(255,255,255,0.8)'}}>
      <div>
        <div style={{fontWeight:700, marginBottom:8}}>Camera Preview</div>
        <div style={{fontSize:13}}>Live capture will appear here</div>
      </div>
    </div>
  );
}
