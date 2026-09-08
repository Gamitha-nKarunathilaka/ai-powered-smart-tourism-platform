import React, { useState, useEffect, useMemo } from 'react';
import { Car, Clock, Navigation, Compass, QrCode, X, Smartphone, ExternalLink } from 'lucide-react';
import { GoogleMap, InfoWindow, DirectionsRenderer, useJsApiLoader } from '@react-google-maps/api';
import { QRCodeSVG } from 'qrcode.react';

const mapContainerStyle = { width: '100%', height: '100%' };

export default function MapArea({ destinations, startLocation }) {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  });

  const [directionsResponse, setDirectionsResponse] = useState(null);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [showNavOptions, setShowNavOptions] = useState(false);
  
  // 🌟 Web Link එක සඳහා GPS Lat/Lng ගබඩා කරගැනීමට State එකක්
  const [webMapsUrl, setWebMapsUrl] = useState('');

  useEffect(() => {
    if (!isLoaded || !destinations || destinations.length === 0) return;

    const directionsService = new window.google.maps.DirectionsService();
    const origin = startLocation || "Colombo, Sri Lanka";
    const destination = destinations[destinations.length - 1].name;
    const waypoints = destinations.slice(0, destinations.length - 1).map(loc => ({
      location: loc.name,
      stopover: true
    }));

    directionsService.route(
      {
        origin,
        destination,
        waypoints,
        optimizeWaypoints: true,
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === 'OK') setDirectionsResponse(result);
      }
    );
  }, [isLoaded, destinations, startLocation]);

  
  const qrMapsUrl = useMemo(() => {
    if (!destinations || destinations.length === 0) return '';
    const destination = encodeURIComponent(destinations[destinations.length - 1].name);
    const waypoints = destinations.slice(0, destinations.length - 1).map(d => encodeURIComponent(d.name)).join('|');
    
    return `https://www.google.com/maps/dir/?api=1&destination=${destination}&waypoints=${waypoints}&travelmode=driving`;
  }, [destinations]);

  
  const handleOpenWebMaps = () => {
    if (!destinations || destinations.length === 0) return;

    const destination = encodeURIComponent(destinations[destinations.length - 1].name);
    const waypoints = destinations.slice(0, destinations.length - 1).map(d => encodeURIComponent(d.name)).join('|');

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
     
          const url = `https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${destination}&waypoints=${waypoints}&travelmode=driving`;
          window.open(url, '_blank');
          setShowNavOptions(false);
        },
        (error) => {
          console.error("Geolocation error:", error);
       
          const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}&waypoints=${waypoints}&travelmode=driving`;
          window.open(url, '_blank');
          setShowNavOptions(false);
        }
      );
    } else {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}&waypoints=${waypoints}&travelmode=driving`;
      window.open(url, '_blank');
      setShowNavOptions(false);
    }
  };

  return (
    <main className="flex-1 flex flex-col p-4 gap-4 bg-[#0b1121] relative">
      {/* --- Map Container --- */}
      <div className="flex-1 rounded-2xl bg-[#0f172a] border border-white/10 relative overflow-hidden flex items-center justify-center">
        {isLoaded ? (
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={{ lat: 7.8731, lng: 80.7718 }}
            zoom={8}
            options={{ disableDefaultUI: true }}
          >
            {directionsResponse && (
              <DirectionsRenderer 
                directions={directionsResponse}
                options={{
                  suppressMarkers: false,
                  polylineOptions: { strokeColor: '#3b82f6', strokeWeight: 5 }
                }}
              />
            )}
            {selectedPlace && (
              <InfoWindow
                position={{ lat: selectedPlace.lat, lng: selectedPlace.lng }}
                onCloseClick={() => setSelectedPlace(null)}
              >
                <div className="text-black p-2 max-w-[200px]">
                  <h3 className="font-bold text-sm mb-1">{selectedPlace.name}</h3>
                  <p className="text-xs text-gray-600">{selectedPlace.details}</p>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        ) : (
          <div className="text-center">
             <Compass className="w-12 h-12 text-white/20 mx-auto animate-spin mb-3" />
             <p className="text-white/40">Loading Map & Routes...</p>
          </div>
        )}
      </div>

      {/* --- Bottom Summary Bar --- */}
      <div className="h-24 shrink-0 bg-[#0f172a] rounded-2xl border border-white/10 flex items-center px-8 gap-10">
        <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0">
          <Car className="w-6 h-6 text-blue-400" />
        </div>
        
        <div className="flex-1 flex items-center justify-between">
          <div>
            <p className="text-[11px] text-white/50 uppercase tracking-wider mb-1">Total Distance</p>
            <p className="text-xl font-bold">
              {directionsResponse?.routes[0]?.legs.reduce((total, leg) => total + leg.distance.value, 0) / 1000 || 0} km
            </p>
          </div>
          <div className="w-px h-10 bg-white/10"></div>
          <div className="flex items-center gap-4">
            <Clock className="w-8 h-8 text-white/20" />
            <div>
              <p className="text-[11px] text-white/50 uppercase tracking-wider mb-1">Total Duration</p>
              <p className="text-xl font-bold">Optimized</p>
            </div>
          </div>
        </div>

        <button 
          onClick={() => setShowNavOptions(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-medium flex items-center gap-2 transition-colors shrink-0"
        >
          <Navigation className="w-4 h-4" />
          Start Navigation
        </button>
      </div>

      {/* 🌟 Navigation Popup Modal */}
      {showNavOptions && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#0b1121]/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-[#1e293b] border border-white/10 p-8 rounded-3xl shadow-2xl relative max-w-2xl w-full flex flex-col items-center">
            
            <button 
              onClick={() => setShowNavOptions(false)} 
              className="absolute top-4 right-4 text-white/40 hover:text-white bg-white/5 hover:bg-white/10 rounded-full p-2 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h3 className="text-2xl font-bold text-white mb-2">Start Your Journey</h3>
            <p className="text-sm text-white/60 mb-8 text-center max-w-md">
              Scan the QR code with your phone or open it in your browser to view the route starting from your current location.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
              
              {/* Option 1: Mobile App (QR Code) */}
              <div className="flex flex-col items-center text-center p-6 bg-white/5 border border-white/10 rounded-2xl">
                <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center-c flex items-center justify-center mb-4">
                  <Smartphone className="w-6 h-6 text-blue-400" />
                </div>
                <h4 className="text-lg font-bold text-white mb-1">Mobile App</h4>
                <p className="text-xs text-white/50 mb-4">Scan with phone camera</p>
                <div className="bg-white p-3 rounded-xl shadow-inner inline-block">
                   <QRCodeSVG value={qrMapsUrl} size={150} level="H" includeMargin={true} />
                </div>
              </div>

              {/* Option 2: Web Link */}
              <div className="flex flex-col items-center justify-center text-center p-6 bg-white/5 border border-white/10 rounded-2xl">
                <div className="w-12 h-12 bg-cyan-500/20 rounded-full flex items-center justify-center mb-4">
                  <ExternalLink className="w-6 h-6 text-cyan-400" />
                </div>
                <h4 className="text-lg font-bold text-white mb-1">Web Browser</h4>
                <p className="text-xs text-white/50 mb-8">View full route in a new tab</p>
                
                <button 
                  onClick={handleOpenWebMaps}
                  className="w-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open Web Maps
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </main>
  );
}