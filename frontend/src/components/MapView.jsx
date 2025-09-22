import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Active bus icon
const busIcon = new L.Icon({
  iconUrl:
    'data:image/svg+xml;base64,' +
    btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" 
      viewBox="0 0 24 24" fill="none" stroke="#1f2937" 
      stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 6v6"/>
      <path d="M15 6v6"/>
      <path d="M2 12h19.6"/>
      <path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-.8-2.8H18"/>
      <path d="M21 6H3"/>
      <path d="M3 6s-.5 1.7-.8 2.8c-.1.4-.2.8-.2 1.2 0 .4.1.8.2 1.2l.8 2.8H6"/>
      <circle cx="7" cy="18" r="2"/>
      <circle cx="17" cy="18" r="2"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
});

// Inactive bus icon
const inactiveBusIcon = new L.Icon({
  iconUrl:
    'data:image/svg+xml;base64,' +
    btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" 
      viewBox="0 0 24 24" fill="#9ca3af" stroke="#6b7280" 
      stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="6" width="18" height="12" rx="2" ry="2"/>
      <circle cx="7" cy="18" r="2"/>
      <circle cx="17" cy="18" r="2"/>
      <line x1="8" y1="6" x2="8" y2="12"/>
      <line x1="16" y1="6" x2="16" y2="12"/>
    </svg>
  `),
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  popupAnchor: [0, -14],
});

// Stop icon (for bus stops)
const stopIcon = new L.Icon({
  iconUrl:
    'data:image/svg+xml;base64,' +
    btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" 
      viewBox="0 0 24 24" fill="#3b82f6">
      <circle cx="12" cy="12" r="10"/>
    </svg>
  `),
  iconSize: [16, 16],
  iconAnchor: [8, 8],
  popupAnchor: [0, -8],
});

const MapController = ({ route, trackers, selectedTracker }) => {
  const map = useMap();

  useEffect(() => {
    if (route && route.stops.length > 0) {
      const bounds = L.latLngBounds(route.stops.map(stop => [stop.lat, stop.lng]));

      // Include tracker positions in bounds
      if (trackers.length > 0) {
        trackers.forEach(tracker => {
          if (tracker.currentLocation) {
            bounds.extend([tracker.currentLocation.lat, tracker.currentLocation.lng]);
          }
        });
      }

      map.fitBounds(bounds, { padding: [20, 20] });
    }
  }, [map, route, trackers]);

  return null;
};

const MapView = ({ route, trackers, selectedTracker }) => {
  if (!route || !route.stops || route.stops.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-100">
        <p className="text-gray-500">No route data available</p>
      </div>
    );
  }

  // Create polyline from route stops
  const routePath = route.stops.map(stop => [stop.lat, stop.lng]);

  // Default center (first stop)
  const center = [route.stops[0].lat, route.stops[0].lng];

  return (
    <MapContainer
      center={center}
      zoom={10}
      className="h-full w-full"
      zoomControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapController route={route} trackers={trackers} selectedTracker={selectedTracker} />

      {/* Route polyline */}
      <Polyline positions={routePath} color="#3b82f6" weight={4} opacity={0.7} />

      {/* Bus stops */}
      {route.stops.map((stop, index) => (
        <Marker key={index} position={[stop.lat, stop.lng]} icon={stopIcon}>
          <Popup>
            <div className="text-center">
              <strong>{stop.name}</strong>
              <br />
              <span className="text-sm text-gray-600">Stop #{index + 1}</span>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Bus trackers - show only active trackers with a current location */}
      {trackers
        .filter(tracker => !!tracker.currentLocation)
        .map((tracker) => {
          const position = [tracker.currentLocation.lat, tracker.currentLocation.lng];
          const isSelected = selectedTracker && selectedTracker._id === tracker._id;

          return (
            <Marker
              key={tracker._id}
              position={position}
              icon={busIcon}
              zIndexOffset={isSelected ? 1000 : 0}
            >
              <Popup>
                <div className="text-center">
                  <strong>Bus #{tracker.busNumber || 'Unknown'}</strong>
                  <br />
                  <span className="text-sm text-gray-600">
                    Speed: {tracker.speed || 0} km/h
                  </span>
                  <br />
                  <span className="text-xs text-gray-500">
                    Updated: {new Date(tracker.lastUpdate || Date.now()).toLocaleTimeString()}
                  </span>
                </div>
              </Popup>
            </Marker>
          );
        })}
    </MapContainer>
  );
};

export default MapView;
