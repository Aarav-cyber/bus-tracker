# Transport Tracker

A real-time public transport tracking application built with React, Node.js, Express, MongoDB, and Socket.IO.

## Features

- **Real-time Bus Tracking**: Live GPS tracking of buses with WebSocket updates
- **Route Management**: Complete route information with stops and schedules
- **Driver Dashboard**: Interface for drivers to start/stop tracking and share location
- **Passenger Interface**: View live bus locations and estimated arrival times
- **Interactive Maps**: Leaflet-based maps showing routes and bus positions
- **Authentication**: JWT-based authentication for drivers and passengers

## Tech Stack

### Backend
- Node.js & Express.js
- MongoDB with Mongoose
- Socket.IO for real-time communication
- JWT for authentication
- bcryptjs for password hashing

### Frontend
- React 18 with Vite
- React Router for navigation
- Tailwind CSS for styling
- Leaflet & React-Leaflet for maps
- Socket.IO Client for real-time updates
- Lucide React for icons

## Prerequisites

- Node.js (v16 or higher)
- MongoDB Atlas account (free tier available) or local MongoDB installation
- npm or yarn

## Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd project
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

**For MongoDB Atlas (Recommended):**
```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/transport-tracker?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

**For Local MongoDB:**
```env
MONGO_URI=mongodb://localhost:27017/transport-tracker
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

📖 **See [MONGODB_ATLAS_SETUP.md](./MONGODB_ATLAS_SETUP.md) for detailed Atlas setup instructions.**

### 3. Frontend Setup
```bash
cd frontend
npm install
```

### 4. Database Setup

**For MongoDB Atlas:**
1. Follow the setup guide in [MONGODB_ATLAS_SETUP.md](./MONGODB_ATLAS_SETUP.md)
2. Update your `.env` file with the Atlas connection string
3. Seed the database:
```bash
cd backend
npm run seed
```

**For Local MongoDB:**
Make sure MongoDB is running on your system, then seed the database:
```bash
cd backend
npm run seed
```

This will create sample users and routes:
- **Driver 1**: driver1@test.com / 123456
- **Driver 2**: driver2@test.com / 123456
- **User 1**: user1@test.com / 123456
- **User 2**: user2@test.com / 123456

## Running the Application

### Start the Backend Server
```bash
cd backend
npm run dev
```
The backend will run on http://localhost:5000

### Start the Frontend Development Server
```bash
cd frontend
npm run dev
```
The frontend will run on http://localhost:5173

## Usage

### For Passengers
1. Visit http://localhost:5173
2. Browse available routes
3. Click on a route to view live tracking
4. See real-time bus locations on the map

### For Drivers
1. Login with driver credentials (driver1@test.com / 123456)
2. Go to the Driver Dashboard
3. Select a route
4. Click "Start Tracking" to begin sharing location
5. Use "Stop Tracking" to end the session

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Routes
- `GET /api/routes` - Get all active routes
- `GET /api/routes/:id` - Get route by ID
- `GET /api/routes/search/:from/:to` - Search routes

### Trackers
- `GET /api/trackers/:routeId` - Get trackers for a route
- `GET /api/trackers/driver/me` - Get driver's active tracker
- `POST /api/trackers` - Create new tracker
- `POST /api/trackers/:id/stop` - Stop tracking
- `PUT /api/trackers/:id/location` - Update location

## Socket.IO Events

### Client to Server
- `join:route` - Join route room for updates
- `leave:route` - Leave route room
- `driver:location` - Send driver location update

### Server to Client
- `location:update` - Receive location update
- `error` - Error messages

## Project Structure

```
project/
├── backend/
│   ├── config/          # Database configuration
│   ├── middleware/      # Authentication middleware
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── utils/           # Utility functions
│   ├── server.js        # Main server file
│   ├── socket.js        # Socket.IO configuration
│   └── seed.js          # Database seeding
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── contexts/    # React contexts
│   │   ├── pages/       # Page components
│   │   └── utils/       # Utility functions
│   └── public/          # Static assets
└── README.md
```

## Development Notes

- The application uses geospatial indexing for efficient location queries
- Real-time updates are handled via Socket.IO with JWT authentication
- Maps are powered by Leaflet with OpenStreetMap tiles
- The frontend uses Vite for fast development and building

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check the MONGO_URI in your .env file

2. **Socket Connection Issues**
   - Verify the backend server is running
   - Check CORS settings in server.js

3. **Map Not Loading**
   - Ensure you have an internet connection (for map tiles)
   - Check browser console for any JavaScript errors

4. **Authentication Issues**
   - Clear localStorage and try logging in again
   - Verify JWT_SECRET is set in .env

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
