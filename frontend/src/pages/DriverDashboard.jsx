import React, { useState, useEffect } from "react";
import { Play, Square, MapPin, Clock, AlertCircle } from "lucide-react";
import { api } from "../utils/api";
import { socketService } from "../utils/socket";
import DriverPanel from "../components/DriverPanel";

const DriverDashboard = () => {
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState("");
  const [trackerId, setTrackerId] = useState("");
  const [isTracking, setIsTracking] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [watchId, setWatchId] = useState(null);
  const [trackers, setTrackers] = useState([]); // NEW: separate trackers state
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRoutes();
    fetchDriverData();

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
      socketService.disconnect();
    };
  }, []);

  const fetchRoutes = async () => {
    try {
      const response = await api.get("/routes");
      setRoutes(response.data);
    } catch (error) {
      console.error("Failed to fetch routes:", error);
      setError("Failed to load routes");
    } finally {
      setLoading(false);
    }
  };

  const fetchDriverData = async () => {
    try {
      const response = await api.get("/trackers/driver/me");
      if (response.data) {
        setSelectedRoute(response.data.routeId);
        setTrackerId(response.data._id);
        setCurrentLocation(response.data.currentLocation);

        // Initialize trackers state
        setTrackers([{ ...response.data }]);
      }
    } catch (error) {
      console.log("No active tracker found");
    }
  };

  const startTracking = async () => {
    if (!selectedRoute) return setError("Please select a route first");
    if (!navigator.geolocation) return setError("Geolocation not supported");

    try {
      // Create tracker
      const response = await api.post("/trackers", { routeId: selectedRoute });
      setTrackerId(response.data._id);

      // Connect socket
      const socket = socketService.connect();
      if (!socket) return setError("Failed to connect to server");

      // Start live tracking
      const id = navigator.geolocation.watchPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            speed: position.coords.speed || 0,
            timestamp: new Date().toISOString(),
          };

          setCurrentLocation(location);

          // Update trackers state live
          setTrackers(prev =>
            prev.map(t =>
              t._id === response.data._id ? { ...t, currentLocation: location } : t
            )
          );

          // Emit to backend
          socketService.emitDriverLocation({
            trackerId: response.data._id,
            location,
          });
        },
        (error) => {
          console.error("Geolocation error:", error);
          setError("Failed to get your location");
        },
        { enableHighAccuracy: true, maximumAge: 1000, timeout: 1500 }
      );

      setWatchId(id);
      setIsTracking(true);
      setError("");
    } catch (error) {
      console.error("Failed to start tracking:", error);
      setError("Failed to start tracking");
    }
  };

  const stopTracking = async () => {
    if (watchId) navigator.geolocation.clearWatch(watchId);
    setWatchId(null);

    try {
      if (trackerId) {
        await api.post(`/trackers/${trackerId}/stop`);
        socketService.emitDriverStopped({ trackerId });

        // Mark tracker as inactive for map updates
        setTrackers(prev =>
          prev.map(t =>
            t._id === trackerId ? { ...t, currentLocation: null } : t
          )
        );
      }
    } catch (error) {
      console.error("Failed to stop tracking:", error);
    }

    setIsTracking(false);
    socketService.disconnect();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Driver Dashboard</h1>
        <p className="text-gray-600">
          Manage your route and share live location updates
        </p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6 flex items-center">
          <AlertCircle className="h-5 w-5 mr-2" />
          {error}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-8">
        {/* Control Panel */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">Route Control</h3>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Route
              </label>
              <select
                value={selectedRoute}
                onChange={(e) => setSelectedRoute(e.target.value)}
                disabled={isTracking}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">Choose a route...</option>
                {routes.map((route) => (
                  <option key={route._id} value={route._id}>
                    {route.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex space-x-4">
              {!isTracking ? (
                <button
                  onClick={startTracking}
                  disabled={!selectedRoute}
                  className="flex-1 flex items-center justify-center space-x-2 bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  <Play className="h-5 w-5" />
                  <span>Start Tracking</span>
                </button>
              ) : (
                <button
                  onClick={stopTracking}
                  className="flex-1 flex items-center justify-center space-x-2 bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 transition-colors"
                >
                  <Square className="h-5 w-5" />
                  <span>Stop Tracking</span>
                </button>
              )}
            </div>

            {/* Status */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Status</span>
                <div className="flex items-center">
                  <div className={`w-2 h-2 rounded-full mr-2 ${isTracking ? "bg-green-500" : "bg-gray-400"}`}></div>
                  <span className={`text-sm font-medium ${isTracking ? "text-green-600" : "text-gray-500"}`}>
                    {isTracking ? "Tracking Active" : "Tracking Stopped"}
                  </span>
                </div>
              </div>

              {currentLocation && (
                <div className="text-sm text-gray-600">
                  <div className="flex items-center mb-1">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>{currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    <span>Last update: {new Date(currentLocation.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Driver Panel */}
        <DriverPanel
          selectedRoute={selectedRoute}
          routes={routes}
          isTracking={isTracking}
          currentLocation={currentLocation}
          trackers={trackers} // pass trackers for map & panel
        />
      </div>
    </div>
  );
};

export default DriverDashboard;
