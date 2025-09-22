import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Clock, MapPin, Bus, AlertCircle } from 'lucide-react';
import { api } from '../utils/api';
import { socketService } from '../utils/socket';
import MapView from '../components/MapView';
import TrackerList from '../components/TrackerList';

const TrackerPage = () => {
  const { routeId } = useParams();
  const [route, setRoute] = useState(null);
  const [trackers, setTrackers] = useState([]);
  const [selectedTracker, setSelectedTracker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (routeId) {
      fetchRouteData();
      fetchTrackers();

      // Connect to socket for real-time updates
      const socket = socketService.connect();

      if (socket) {
        // Join tracker room for this route
        socketService.joinRoute(routeId);
      }

      // Listen for real-time updates
      socket.on('location:update', handleLocationUpdate);
      socket.on('tracker:stopped', handleTrackerStopped);

      // Polling fallback in case socket events are missed
      const pollId = setInterval(() => {
        fetchTrackers();
      }, 5000);

      return () => {
        if (socket) {
          socket.off('location:update', handleLocationUpdate);
          socket.off('tracker:stopped', handleTrackerStopped);
          socketService.leaveRoute(routeId);
        }
        clearInterval(pollId);
      };
    }
  }, [routeId]);

  const fetchRouteData = async () => {
    try {
      const response = await api.get(`/routes/${routeId}`);
      setRoute(response.data);
    } catch (error) {
      console.error('Failed to fetch route:', error);
      setError('Failed to load route information');
    }
  };

  const fetchTrackers = async () => {
    try {
      const response = await api.get(`/trackers/${routeId}`);
      setTrackers(response.data);
      if (response.data.length > 0 && !selectedTracker) {
        setSelectedTracker(response.data[0]);
      }
    } catch (error) {
      console.error('Failed to fetch trackers:', error);
      setError('Failed to load bus information');
    } finally {
      setLoading(false);
    }
  };

  const handleLocationUpdate = (data) => {
    setTrackers(prevTrackers =>
      prevTrackers.map(tracker =>
        tracker._id === data.trackerId
          ? {
            ...tracker,
            currentLocation: data.location,
            lastUpdate: data.timestamp,
            speed: data.speed
          }
          : tracker
      )
    );
  };

  const handleTrackerStopped = (data) => {
    setTrackers(prevTrackers =>
      prevTrackers.map(tracker =>
        tracker._id === data.trackerId
          ? { ...tracker, currentLocation: null, speed: 0 }
          : tracker
      )
    );
  };

  const calculateETA = (tracker, userLocation) => {
    if (!tracker.currentLocation || !userLocation) return 'N/A';

    // Simple distance calculation (in real app, use proper routing)
    const R = 6371; // Earth's radius in km
    const dLat = (userLocation.lat - tracker.currentLocation.lat) * Math.PI / 180;
    const dLon = (userLocation.lng - tracker.currentLocation.lng) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(tracker.currentLocation.lat * Math.PI / 180) * Math.cos(userLocation.lat * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    // Estimate ETA based on average speed (30 km/h default)
    const avgSpeed = tracker.speed || 30;
    const eta = Math.round((distance / avgSpeed) * 60); // in minutes

    return `${eta} min`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
        <p className="text-red-600 text-lg">{error}</p>
      </div>
    );
  }

  if (!route) {
    return (
      <div className="text-center py-12">
        <Bus className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 text-lg">Route not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{route.name}</h1>
        <div className="flex items-center text-gray-600">
          <MapPin className="h-5 w-5 mr-1" />
          <span>{route.stops.length} stops</span>
          <span className="mx-2">•</span>
          <span>{trackers.length} active buses</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Bus List */}
        <div className="lg:col-span-1">
          <TrackerList
            trackers={trackers}
            selectedTracker={selectedTracker}
            onSelectTracker={setSelectedTracker}
            calculateETA={calculateETA}
          />
        </div>

        {/* Map */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="p-4 bg-gray-50 border-b">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Live Tracking</h3>
                {selectedTracker && (
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                      <span>Live</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      <span>Updated {new Date(selectedTracker.lastUpdate || Date.now()).toLocaleTimeString()}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="h-96">
              <MapView
                route={route}
                trackers={trackers}
                selectedTracker={selectedTracker}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackerPage;