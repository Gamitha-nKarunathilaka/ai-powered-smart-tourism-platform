// src/hooks/useMapPlanner.js
import { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { getValidPlaces, getMapCenter } from '../utils/mapDatNormalize.js';

export function useMapPlanner() {
  const location = useLocation();

  // ExploreHero එකෙන් navigate හරහා එවපු සම්පූර්ණ trip object එක ලබා ගැනීම
  const tripData = location.state?.trip || location.state || {};

  const [destinations, setDestinations] = useState([]);
  const [itinerary, setItinerary] = useState({ days: [], transportation: '' }); // 🌟 සම්පූර්ණ Itinerary object එක
  const [activeDay, setActiveDay] = useState(1); // 🌟 දවස් මාරු කිරීමට අවශ්‍ය Active Day State එක
  const [startLocation, setStartLocation] = useState("Colombo, Sri Lanka");
  const [activeMode, setActiveMode] = useState('Driving');
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [directionsResponse, setDirectionsResponse] = useState(null); // 🌟 shared between MapArea & TripSidebar

  // 1. ලැබෙන Trip දත්ත Hook එක තුළ සකසා ගැනීම
  useEffect(() => {
    if (tripData) {
      // 🌟 මෙතැන destination වෙනුවට startLocation තියෙනවද බලන්න,
      // නැත්නම් ඩිෆෝල්ට් එකට "Colombo, Sri Lanka" තියන්න
      if (tripData.startLocation) {
        setStartLocation(tripData.startLocation);
      } else {
        setStartLocation("Colombo, Sri Lanka"); // හෝ අවශ්‍ය වෙනත් ආරම්භක නගරයක්
      }

      // recommendedPlaces දත්ත ලබා ගැනීම
      const rawPlaces = tripData.recommendedPlaces || tripData.places || [];
      const cleanedPlaces = getValidPlaces(rawPlaces);
      setDestinations(cleanedPlaces);

      // Itinerary දත්ත (Days සහ Transportation) සම්පූර්ණයෙන් ලබා ගැනීම
      if (tripData.itinerary) {
        setItinerary(tripData.itinerary);
      }
    }
  }, [tripData]);

  // 2. සිතියමට අවශ්‍ය Valid Places සහ Map Center ගණනය කිරීම
  const validPlaces = useMemo(() => {
    return getValidPlaces(destinations);
  }, [destinations]);

  const mapCenter = useMemo(() => {
    return getMapCenter(validPlaces);
  }, [validPlaces]);

  // 3. Actions සහ Handlers
  const handleSelectPlace = useCallback((place) => {
    setSelectedPlace(place);
  }, []);

  const handleClosePopup = useCallback(() => {
    setSelectedPlace(null);
  }, []);

  const removeDestination = useCallback((id) => {
    setDestinations(prev => prev.filter(d => d.id !== id));
  }, []);

  return {
    state: {
      destinations,
      validPlaces,
      itinerary,     // 👈 දකුණු පස Timeline එකට අවශ්‍ය දත්ත
      activeDay,     // 👈 දැනට තෝරා ඇති දිනය
      startLocation,
      activeMode,
      mapCenter,
      selectedPlace,
      trip: tripData,
      directionsResponse, // 👈 MapArea + TripSidebar දෙකටම share වෙන route data එක
    },
    actions: {
      setStartLocation,
      setActiveMode,
      setActiveDay,  // 👈 දවස් මාරු කිරීමට අවශ්‍ය Action එක
      removeDestination,
      handleSelectPlace,
      handleClosePopup,
      setDirectionsResponse, // 👈 MapArea එකෙන් directions fetch වුනාම call කරන්න
    }
  };
}