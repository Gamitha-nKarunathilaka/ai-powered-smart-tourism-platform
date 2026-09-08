import React from 'react';
import { MapPin, Calendar, Compass, Building2, Settings, Moon, User, ChevronDown } from 'lucide-react';

export default function Header() {
  return (
    <header className="h-16 border-b border-white/10 flex items-center justify-between px-6 shrink-0 bg-[#0f172a]">
      <div className="flex items-center gap-2 text-blue-500">
        <MapPin className="h-6 w-6" strokeWidth={2.5} />
        <div className="leading-tight">
          <h1 className="text-lg font-bold text-white">Travel Planner</h1>
          <p className="text-[10px] font-medium text-blue-400">Plan. Explore. Experience.</p>
        </div>
      </div>

      <nav className="flex items-center gap-1 bg-white/5 p-1 rounded-xl">
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white">
          <Calendar className="w-4 h-4" /> Planner
        </button>
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/5">
          <Calendar className="w-4 h-4" /> Itinerary
        </button>
        {/* Add Explore, Hotels, Settings similarly... */}
      </nav>

      <div className="flex items-center gap-4">
        <button className="p-2 text-white/60 hover:text-white transition-colors">
          <Moon className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 cursor-pointer hover:bg-white/5 py-1 px-2 rounded-lg transition-colors">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center overflow-hidden">
            <User className="w-5 h-5 text-white/80" />
          </div>
          <span className="text-sm font-medium text-white">Traveler</span>
          <ChevronDown className="w-4 h-4 text-white/50" />
        </div>
      </div>
    </header>
  );
}