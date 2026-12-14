const images = import.meta.glob('../../assets/*.png', { eager: true, import: 'default' })
const fallback = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320"><circle cx="160" cy="160" r="118" fill="#0c263d" stroke="#22d3ee"/><path d="M160 27v266M27 160h266" stroke="#22d3ee"/><path d="M222 68L180 179L98 252L140 141Z" fill="#22d3ee"/><path d="M222 68L180 179L140 141Z" fill="white"/></svg>')
import React from 'react';
const hologramImg = images['../../assets/map.png'] || fallback

const HolographicMap = () => {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center">
      <img 
        src={hologramImg} 
        alt="Sri Lanka Hologram Map"
        className="w-full max-w-[500px] lg:max-w-[700px] object-contain drop-shadow-[0_0_25px_rgba(0,229,255,0.15)]"
      />
    </div>
  );
};

export default HolographicMap;