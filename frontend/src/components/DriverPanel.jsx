import React from 'react';
import { Route, MapPin, Clock, Users } from 'lucide-react';

const DriverPanel = ({ selectedRoute, routes, isTracking, currentLocation }) => {
  const route = routes.find(r => r._id === selectedRoute);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-900 mb-6">Route Information</h3>

      {route ? (
        <div className="space-y-6">
          {/* Route Details */}
          <div>
            <div className="flex items-center mb-3">
              <Route className="h-5 w-5 text-blue-600 mr-2" />
              <span className="font-medium text-gray-900">{route.name}</span>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                <span>Total Stops</span>
                <span className="font-medium">{route.stops.length}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>Route Distance</span>
                <span className="font-medium">~{Math.round(route.stops.length * 5)} km</span>
              </div>
            </div>
          </div>

          {/* Route Stops */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3 flex items-center">
              <MapPin className="h-4 w-4 mr-2" />
              Route Stops
            </h4>
            <div className="max-h-48 overflow-y-auto">
              <div className="space-y-2">
                {route.stops.map((stop, index) => (
                  <div key={index} className="flex items-center p-2 bg-gray-50 rounded">
                    <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium mr-3">
                      {index + 1}
                    </div>
                    <span className="text-sm text-gray-700">{stop.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Real-time Stats */}
          {isTracking && currentLocation && (
            <div>
              <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                <Clock className="h-4 w-4 mr-2" />
                Real-time Information
              </h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="text-xs text-green-600 uppercase tracking-wide mb-1">
                    Current Speed
                  </div>
                  <div className="text-lg font-semibold text-green-700">
                    {currentLocation.speed || 0} km/h
                  </div>
                </div>
                
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="text-xs text-blue-600 uppercase tracking-wide mb-1">
                    Status
                  </div>
                  <div className="text-lg font-semibold text-blue-700">
                    On Route
                  </div>
                </div>
              </div>

              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <div className="text-xs text-gray-600 uppercase tracking-wide mb-1">
                  GPS Coordinates
                </div>
                <div className="text-sm font-mono text-gray-700">
                  {currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-8">
          <Route className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">Select a route to view details</p>
        </div>
      )}
    </div>
  );
};

export default DriverPanel;