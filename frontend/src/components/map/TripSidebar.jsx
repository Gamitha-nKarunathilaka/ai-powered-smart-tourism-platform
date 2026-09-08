import React, { useState } from 'react';
import { Landmark, MapPin, Check, Trees, Mountain } from 'lucide-react';


const getIconForType = (type) => {
  const t = (type || '').toLowerCase();
  if (t.includes('forest') || t.includes('nature') || t.includes('park')) return <Trees className="w-6 h-6 mb-2 text-slate-400" />;
  if (t.includes('mountain') || t.includes('rock')) return <Mountain className="w-6 h-6 mb-2 text-slate-400" />;
  return <Landmark className="w-6 h-6 mb-2 text-slate-400" />;
};

export default function TripSidebar({ state, actions }) {

  const { destinations = [], startLocation } = state;
  const { setStartLocation } = actions;
  
 
  const [endLocation, setEndLocation] = useState('Colombo');

  

  return (
    <aside className="w-[340px] h-full flex flex-col bg-[#051320] text-white border-r border-white/5 overflow-hidden font-sans">
      
      {/* 1. Header (Logo Area) */}
      <div className="p-4 flex items-center gap-3 shrink-0">
        <div className="w-8 h-8 bg-cyan-400 rounded flex items-center justify-center font-bold text-[#051320] text-sm">
          SL
        </div>
        <div className="flex flex-col">
          <span className="text-[12px] font-bold tracking-wide leading-tight">SRI LANKA</span>
          <span className="text-[9px] text-cyan-400 font-medium tracking-widest uppercase">Wonder of Asia</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent p-4 pt-2">
        
        {/* Top Toggle Button */}
        <button className="w-full text-[11px] font-medium text-slate-300 border border-slate-600 rounded-md py-2 mb-5 hover:bg-white/5 transition">
          Use selected start destination instead
        </button>

        {/* 2. Start & End Destinations */}
        <div className="space-y-4 mb-8">
          <div>
            <label className="text-[10px] text-slate-400 mb-1.5 block">Start Destination</label>
            <div className="relative">
              <select 
                value={startLocation}
                onChange={(e) => setStartLocation(e.target.value)}
                className="w-full bg-[#102033] border border-slate-700/80 rounded-md py-2 px-3 text-xs text-white appearance-none focus:outline-none focus:border-cyan-500"
              >
                <option value="Colombo">Colombo</option>
                <option value="Kandy">Kandy</option>
                <option value="Galle">Galle</option>
              
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 mb-1.5 block">End Destination</label>
            <div className="relative">
              <select 
                value={endLocation}
                onChange={(e) => setEndLocation(e.target.value)}
                className="w-full bg-[#102033] border border-slate-700/80 rounded-md py-2 px-3 text-xs text-white appearance-none focus:outline-none focus:border-cyan-500"
              >
                <option value="Colombo">Colombo</option>
                <option value="Kandy">Kandy</option>
                <option value="Galle">Galle</option>
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Places to Visit (Grid) */}
        <h3 className="text-[11px] font-extrabold text-white uppercase tracking-wider mb-3">Places to Visit</h3>
        
        <div className="grid grid-cols-2 gap-3 mb-8">
          {destinations.map((dest, idx) => (
            <div 
              key={dest.name || idx} 
              className="relative bg-[#0d2236] border border-[#00a9bd] rounded-lg p-3 flex flex-col items-center text-center cursor-pointer hover:bg-[#122b44] transition-colors"
            >
              {/* Yellow Checkmark Icon */}
              <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#f2c146] rounded-full flex items-center justify-center">
                <Check className="w-3 h-3 text-black" strokeWidth={3} />
              </div>

              {getIconForType(dest.type || dest.details)}
              
              <h4 className="text-[10px] font-bold text-white leading-tight mb-1">{dest.name}</h4>
              <span className="text-[8px] text-slate-400">{dest.type || "Historic Sites"}</span>
            </div>
          ))}

         
          {destinations.length === 0 && (
            <div className="col-span-2 text-center text-slate-500 text-xs py-6">
              No destinations selected yet.
            </div>
          )}
        </div>

        

      </div>
    </aside>
  );
}