import React from 'react';
import Header from '../components/map/Header.jsx';
import TripSidebar from '../components/map/TripSidebar.jsx';
import MapArea from '../components/map/MapArea.jsx';
import { useMapPlanner } from '../hooks/useMapPlanner.js';

export default function MapPlannerPage() {
  // අපි හැදූ Custom Hook එකෙන් සියලුම States සහ Actions ලබා ගැනීම
  const { state, actions } = useMapPlanner();

  return (
    <div className="h-screen w-full bg-[#0b1121] text-white flex flex-col font-sans overflow-hidden">
      {/* උඩින් තියෙන Header එක */}
      <Header />

      {/* ප්‍රධාන කොටස (වම් පස Sidebar, මැද Map, දකුණු පස Timeline) */}
      <div className="flex flex-1 overflow-hidden">

        {/* 1. වම් පස Sidebar එක (Trip Details & Destinations) */}
        <TripSidebar
          state={state}
          actions={actions}
          directionsResponse={state.directionsResponse}  // 🌟 route data shared here
        />

        {/* 2. මැද සිතියම සහ මාර්ගය (Map Area & Route) */}
        <MapArea
          destinations={state.validPlaces}
          mapCenter={state.mapCenter}
          startLocation={state.startLocation}
          directionsResponse={state.directionsResponse}          // 🌟 read route data
          setDirectionsResponse={actions.setDirectionsResponse}  // 🌟 write route data after fetch
        />

        {/* 3. දකුණු පස Itinerary Timeline එක (Days Overview) */}

      </div>
    </div>
  );
}