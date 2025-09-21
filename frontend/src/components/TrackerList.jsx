import React from 'react';
import { Bus, Clock, MapPin, Signal } from 'lucide-react';

const TrackerList = ({ trackers, selectedTracker, onSelectTracker, calculateETA }) => {
  if (trackers.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Buses</h3>
        <div className="text-center py-8">
          <Bus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No buses currently active on this route</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg">
      <div className="p-4 bg-gray-50 border-b rounded-t-lg">
        <h3 className="text-lg font-semibold text-gray-900">Active Buses</h3>
        <p className="text-sm text-gray-600">{trackers.length} buses tracked</p>
      </div>

      <div className="divide-y">
        {trackers.map((tracker) => (
          <div
            key={tracker._id}
            onClick={() => onSelectTracker(tracker)}
            className={`p-4 cursor-pointer transition-colors ${
              selectedTracker?._id === tracker._id 
                ? 'bg-blue-50 border-l-4 border-blue-500' 
                : 'hover:bg-gray-50'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <Bus className="h-5 w-5 text-blue-600 mr-2" />
                  <span className="font-medium text-gray-900">
                    Bus #{tracker.busNumber || 'Unknown'}
                  </span>
                  {tracker.currentLocation && (
                    <div className="ml-2 flex items-center">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                      <span className="text-xs text-green-600 font-medium">Live</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1 text-sm text-gray-600">
                  {tracker.currentLocation && (
                    <>
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        <span>
                          {tracker.currentLocation.lat.toFixed(4)}, {tracker.currentLocation.lng.toFixed(4)}
                        </span>
                      </div>
                      
                      <div className="flex items-center">
                        <Signal className="h-4 w-4 mr-1" />
                        <span>Speed: {tracker.speed || 0} km/h</span>
                      </div>
                    </>
                  )}

                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    <span>
                      {tracker.currentLocation 
                        ? `Updated ${new Date(tracker.lastUpdate || Date.now()).toLocaleTimeString()}`
                        : 'No recent updates'
                      }
                    </span>
                  </div>
                </div>
              </div>

              {/* ETA Section */}
              <div className="text-right ml-4">
                <div className="text-sm text-gray-500 mb-1">ETA</div>
                <div className="font-semibold text-blue-600">
                  {calculateETA(tracker, null)}
                </div>
              </div>
            </div>

            {/* Status indicator */}
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {tracker.currentLocation ? (
                  <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></div>
                    Active
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
                    <div className="w-1.5 h-1.5 bg-gray-500 rounded-full mr-1"></div>
                    Inactive
                  </span>
                )}
              </div>

              {selectedTracker?._id === tracker._id && (
                <span className="text-xs text-blue-600 font-medium">Selected</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrackerList;