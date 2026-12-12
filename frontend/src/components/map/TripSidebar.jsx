import React, { useState, useMemo } from 'react';
import { Landmark, MapPin, Check, Trees, Mountain, Navigation, Smartphone, ExternalLink, X, Flag } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

const getIconForType = (type) => {
  const t = (type || '').toLowerCase();
  if (t.includes('forest') || t.includes('nature') || t.includes('park')) return <Trees className="w-6 h-6 mb-2 text-slate-400" />;
  if (t.includes('mountain') || t.includes('rock')) return <Mountain className="w-6 h-6 mb-2 text-slate-400" />;
  return <Landmark className="w-6 h-6 mb-2 text-slate-400" />;
};

export default function TripSidebar({ state, actions, directionsResponse }) {
  const { destinations = [], startLocation } = state;
  const { setStartLocation } = actions;

  const [showNavOptions, setShowNavOptions] = useState(false);

  // 🌟 Real Road Distance නිවැරදිව ගණනය කිරීම
  const totalDistance = useMemo(() => {
    if (!directionsResponse?.routes?.[0]?.legs) return '0 km';
    const totalMeters = directionsResponse.routes[0].legs.reduce((sum, leg) => {
      return sum + (leg.distance?.value || 0);
    }, 0);
    if (totalMeters === 0) return '0 km';
    return `${(totalMeters / 1000).toFixed(1)} km`;
  }, [directionsResponse]);

  // 🌟 Estimated Driving Time නිවැරදිව ගණනය කිරීම
  const totalDuration = useMemo(() => {
    if (!directionsResponse?.routes?.[0]?.legs) return '0h 0m';
    const totalSeconds = directionsResponse.routes[0].legs.reduce((sum, leg) => {
      return sum + (leg.duration?.value || 0);
    }, 0);
    if (totalSeconds === 0) return '0m';

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }, [directionsResponse]);

  // 🌟 The ACTUAL end destination — must match what MapArea uses to build the route
  // (last item in the destinations array), not a separate free-floating dropdown value.
  const actualEndLocation = destinations.length > 0
    ? destinations[destinations.length - 1].name
    : null;

  // QR Code URL — built from the same destinations array MapArea uses,
  // so the QR/web-maps link always matches what's actually rendered on the map.
  const qrMapsUrl = useMemo(() => {
    if (!destinations || destinations.length === 0) return '';
    const destination = encodeURIComponent(actualEndLocation);
    const waypoints = destinations.slice(0, destinations.length - 1).map(d => encodeURIComponent(d.name)).join('|');
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(startLocation)}&destination=${destination}&waypoints=${waypoints}&travelmode=driving`;
  }, [destinations, startLocation, actualEndLocation]);

  // Web Maps Link
  const handleOpenWebMaps = () => {
    if (!destinations || destinations.length === 0) return;
    const destination = encodeURIComponent(actualEndLocation);
    const waypoints = destinations.slice(0, destinations.length - 1).map(d => encodeURIComponent(d.name)).join('|');
    const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(startLocation)}&destination=${destination}&waypoints=${waypoints}&travelmode=driving`;
    window.open(url, '_blank');
    setShowNavOptions(false);
  };

  return (
    <aside className="w-[280px] h-full flex flex-col bg-[#051320] text-white border-r border-white/5 overflow-hidden font-sans relative">

      {/* Title */}
      <div className="flex items-center mt-3 gap-2 px-5 py-3 border-b border-white/[0.06]">
        <h1 className="text-xs font-extrabold text-white tracking-wider uppercase">ROUTE PLANNER</h1>
      </div>

      {/* Scrollbar hidden class එක එකතු කර ඇත */}
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] p-4 pt-3">

        {/* 1. Start Destination Selection */}
        <div className="space-y-3 mb-4">
          <div>
            <label className="text-[10px] text-slate-400 mb-1 block">Start Destination</label>
            <select
              value={startLocation}
              onChange={(e) => setStartLocation(e.target.value)}
              className="w-full bg-[#102033] border border-slate-700/80 rounded-md py-1.5 px-3 text-xs text-white focus:outline-none focus:border-cyan-500"
            >
              {/* 🌟 values now match what useMapPlanner actually stores (city + country) */}
              <option value="Colombo, Sri Lanka">{startLocation || "Current Location"}</option>
              <option value="Kandy, Sri Lanka">Kandy</option>
              <option value="Galle, Sri Lanka">Galle</option>
            </select>
          </div>
        </div>

        <div className="space-y-3 mb-4">
          <div>
            <label className="text-[10px] text-slate-400 mb-1 block">End Destination</label>
            <select
              value={startLocation}
              onChange={(e) => setStartLocation(e.target.value)}
              className="w-full bg-[#102033] border border-slate-700/80 rounded-md py-1.5 px-3 text-xs text-white focus:outline-none focus:border-cyan-500"
            >
              {/* 🌟 values now match what useMapPlanner actually stores (city + country) */}
              <option value="Colombo, Sri Lanka">{actualEndLocation || "Add a destination"}</option>
              <option value="Kandy, Sri Lanka">Kandy</option>
              <option value="Galle, Sri Lanka">Galle</option>
            </select>
          </div>
        </div>

        {/* 2. Places to Visit (Grid) */}
        <h3 className="text-[11px] font-extrabold text-white uppercase tracking-wider mb-3">Places to Visit</h3>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {destinations.map((dest, idx) => (
            <div
              key={dest.name || idx}
              className="relative bg-cyan-500/20 border border-[#00a9bd] rounded-lg p-3 flex flex-col items-center text-center hover:bg-[#122b44] transition-colors"
            >
              <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#f2c146] rounded-full flex items-center justify-center">
                <Check className="w-3 h-3 text-black" strokeWidth={3} />
              </div>
              {getIconForType(dest.type || dest.details)}
              <h4 className="text-[10px] font-bold text-white leading-tight mb-1">{dest.name}</h4>
              <span className="text-[8px] text-slate-400">{dest.type || "Historic Sites"}</span>
            </div>
          ))}
          {destinations.length === 0 && (
            <div className="col-span-2 text-center text-slate-500 text-xs py-4">
              No destinations selected yet.
            </div>
          )}
        </div>

        {/* 3. YOUR ROUTE Card */}
        <h3 className="text-[11px] font-extrabold text-white uppercase tracking-wider mb-3">YOUR ROUTE</h3>
        <div className="bg-[#0f172a] border border-white/10 rounded-2xl p-4 mb-4 shadow-lg">

          {/* Start Location */}
          <div className="mb-2.5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-0.5">Start</span>
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <MapPin className="w-3.5 h-3.5 text-pink-500 fill-pink-500/20" />
              <span>{startLocation || "Current Location"}</span>
            </div>
          </div>

          {/* End Location — 🌟 now always the actual last destination, same as MapArea's route */}
          <div className="mb-3.5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-0.5">End</span>
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <Flag className="w-3.5 h-3.5 text-cyan-400" />
              <span>{actualEndLocation || "Add a destination"}</span>
            </div>
          </div>

          {/* Distance and Duration Values (Properly Styled) */}
          <div className="border-t border-white/10 pt-3 space-y-3">
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">Real Road Distance</span>
              <p className="text-lg font-extrabold text-[#f2c146]">{totalDistance}</p>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">Estimated Driving Time</span>
              <p className="text-lg font-extrabold text-white">{totalDuration}</p>
            </div>
          </div>
        </div>

      </div>

      {/* Start Navigation Button */}
      <div className="p-4 border-t border-white/[0.06] bg-[#051320]">
        <button
          onClick={() => setShowNavOptions(true)}
          disabled={destinations.length === 0}
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors shadow-lg text-xs"
        >
          <Navigation className="w-4 h-4" />
          Start Navigation
        </button>
      </div>

      {/* QR Modal */}
      {showNavOptions && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#0b1121]/90 backdrop-blur-md p-4">
          <div className="bg-[#1e293b] border border-white/10 p-5 rounded-2xl shadow-2xl relative w-full flex flex-col items-center">
            <button onClick={() => setShowNavOptions(false)} className="absolute top-3 right-3 text-white/40 hover:text-white bg-white/5 rounded-full p-1.5">
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-bold text-white mb-1">Start Your Journey</h3>
            <p className="text-[11px] text-white/60 mb-5 text-center">Scan QR or open in browser.</p>
            <div className="flex flex-col gap-4 w-full">
              <div className="flex flex-col items-center text-center p-4 bg-white/5 border border-white/10 rounded-xl">
                <Smartphone className="w-4 h-4 text-blue-400 mb-2" />
                <div className="bg-white p-2 rounded-lg inline-block">
                   <QRCodeSVG value={qrMapsUrl} size={120} level="H" includeMargin={true} />
                </div>
              </div>
              <button onClick={handleOpenWebMaps} className="w-full bg-white/10 hover:bg-white/20 border border-white/20 text-white py-2 rounded-lg text-xs flex items-center justify-center gap-2">
                <ExternalLink className="w-3.5 h-3.5" /> Open Web Maps
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}