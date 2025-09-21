import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Clock, Bus } from 'lucide-react';
import { api } from '../utils/api';

const Home = () => {
  const [routes, setRoutes] = useState([]);
  const [fromLocation, setFromLocation] = useState('');
  const [toLocation, setToLocation] = useState('');
  const [filteredRoutes, setFilteredRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRoutes();
  }, []);

  useEffect(() => {
    filterRoutes();
  }, [fromLocation, toLocation, routes]);

  const fetchRoutes = async () => {
    try {
      const response = await api.get('/routes');
      setRoutes(response.data);
      setFilteredRoutes(response.data);
    } catch (error) {
      console.error('Failed to fetch routes:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterRoutes = () => {
    if (!fromLocation && !toLocation) {
      setFilteredRoutes(routes);
      return;
    }

    const filtered = routes.filter(route => {
      const matchesFrom = !fromLocation || 
        route.stops.some(stop => 
          stop.name.toLowerCase().includes(fromLocation.toLowerCase())
        );
      
      const matchesTo = !toLocation || 
        route.stops.some(stop => 
          stop.name.toLowerCase().includes(toLocation.toLowerCase())
        );

      return matchesFrom && matchesTo;
    });

    setFilteredRoutes(filtered);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Track Your Bus in Real-Time
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Never miss your bus again. Get live updates, ETA, and route information.
        </p>

        {/* Search Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="From (e.g., Vijayawada)"
                value={fromLocation}
                onChange={(e) => setFromLocation(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="To (e.g., Guntur)"
                value={toLocation}
                onChange={(e) => setToLocation(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Routes List */}
      <div className="mb-8">
        <div className="flex items-center mb-6">
          <Search className="h-6 w-6 text-blue-600 mr-2" />
          <h2 className="text-2xl font-bold text-gray-900">Available Routes</h2>
          <span className="ml-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
            {filteredRoutes.length} routes
          </span>
        </div>

        {filteredRoutes.length === 0 ? (
          <div className="text-center py-12">
            <Bus className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No routes found matching your search.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRoutes.map((route) => (
              <Link
                key={route._id}
                to={`/tracker/${route._id}`}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-200 hover:border-blue-300"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {route.name}
                    </h3>
                    <div className="flex items-center text-gray-600 mb-2">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span className="text-sm">{route.stops.length} stops</span>
                    </div>
                  </div>
                  <Bus className="h-8 w-8 text-blue-600" />
                </div>

                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>{route.stops[0]?.name}</span>
                    <span>→</span>
                    <span>{route.stops[route.stops.length - 1]?.name}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center text-green-600">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-sm font-medium">Live tracking</span>
                  </div>
                  <div className="flex items-center text-gray-500">
                    <Clock className="h-4 w-4 mr-1" />
                    <span className="text-sm">Real-time ETA</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Features Section */}
      <div className="grid md:grid-cols-3 gap-8 mt-12">
        <div className="text-center">
          <div className="bg-blue-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <MapPin className="h-8 w-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Real-Time Tracking</h3>
          <p className="text-gray-600">
            Track buses live on the map with precise GPS locations and route progress.
          </p>
        </div>
        
        <div className="text-center">
          <div className="bg-green-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <Clock className="h-8 w-8 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Accurate ETA</h3>
          <p className="text-gray-600">
            Get precise arrival times based on current traffic and bus location.
          </p>
        </div>
        
        <div className="text-center">
          <div className="bg-purple-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <Bus className="h-8 w-8 text-purple-600" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Route Information</h3>
          <p className="text-gray-600">
            Complete route details with all stops and schedule information.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;