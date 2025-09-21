# 🚌 Public Transport Tracking App

A real-time public transport tracking application built with the MERN stack, Socket.IO for live updates, and Leaflet for interactive maps. Track buses in real-time, get accurate ETAs, and manage routes efficiently.

## ✨ Features

### 👥 For Passengers
- **Real-time Bus Tracking**: See live bus locations on interactive maps
- **Route Search**: Find routes from any location to your destination
- **Accurate ETAs**: Get precise arrival times based on current traffic and location
- **Multiple Route Options**: Compare different routes and choose the best one
- **Live Updates**: Receive real-time notifications about bus locations and delays

### 🚗 For Drivers
- **GPS Location Sharing**: Share live location with passengers automatically
- **Route Management**: Select and manage assigned routes easily
- **Dashboard**: View route information, stops, and real-time statistics
- **Simple Controls**: Start/stop tracking with one-click functionality

### 🛠️ Technical Features
- **Real-time Communication**: Socket.IO for instant updates
- **Interactive Maps**: Leaflet.js with route visualization
- **Geospatial Queries**: MongoDB with 2dsphere indexing
- **JWT Authentication**: Secure login for users and drivers
- **Mobile Responsive**: Works seamlessly on all devices

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v16 or higher)
- **MongoDB** (local installation or Atlas cloud)
- **npm** package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd transport-tracker
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   
   # Copy environment variables
   cp .env.example .env
   
   # Edit .env with your MongoDB connection string
   # MONGO_URI=mongodb://localhost:27017/transport-dev
   ```

3. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Seed the Database**
   ```bash
   cd backend
   npm run seed
   ```

5. **Start the Application**
   
   **Terminal 1 - Backend:**
   ```bash
   cd backend
   npm run dev
   ```
   
   **Terminal 2 - Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

6. **Access the Application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## 🔐 Demo Accounts

After seeding, you can use these accounts to test the application:

### Drivers
- **Email**: `driver1@test.com` **Password**: `123456`
- **Email**: `driver2@test.com` **Password**: `123456`

### Passengers
- **Email**: `user1@test.com` **Password**: `123456`
- **Email**: `user2@test.com` **Password**: `123456`

## 🗺️ Sample Routes

The seed script creates these demo routes:

1. **Vijayawada → Guntur Express**
   - Vijayawada Central → Mangalagiri → Tenali Junction → Guntur Central
   - Duration: ~90 minutes, Fare: ₹150

2. **Hyderabad → Warangal Highway**
   - Hyderabad MGBS → Outer Ring Road → Medchal → Warangal Central
   - Duration: ~120 minutes, Fare: ₹200

3. **Chennai → Bangalore IT Corridor**
   - Chennai Central → Hosur → Electronic City → Bangalore Majestic
   - Duration: ~180 minutes, Fare: ₹300

## 📁 Project Structure

```
transport-tracker/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── models/
│   │   ├── User.js            # User & Driver model
│   │   ├── Route.js           # Route model with stops
│   │   ├── Tracker.js         # Bus tracking model
│   │   └── Stop.js            # Bus stop model
│   ├── routes/
│   │   ├── authRoutes.js      # Authentication endpoints
│   │   ├── routeRoutes.js     # Route management endpoints
│   │   └── trackerRoutes.js   # Tracking endpoints
│   ├── middleware/
│   │   └── auth.js            # JWT authentication middleware
│   ├── utils/
│   │   └── etaCalculator.js   # ETA calculation utilities
│   ├── server.js              # Express server setup
│   ├── socket.js              # Socket.IO configuration
│   └── seed.js                # Database seeding script
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── MapView.jsx     # Leaflet map component
    │   │   ├── TrackerList.jsx # Bus list component
    │   │   ├── DriverPanel.jsx # Driver dashboard component
    │   │   └── Navbar.jsx      # Navigation component
    │   ├── pages/
    │   │   ├── Home.jsx        # Route search page
    │   │   ├── TrackerPage.jsx # Live tracking page
    │   │   ├── DriverDashboard.jsx # Driver control panel
    │   │   ├── Login.jsx       # Authentication page
    │   │   └── Register.jsx    # User registration page
    │   ├── contexts/
    │   │   └── AuthContext.jsx # Authentication context
    │   ├── utils/
    │   │   ├── api.js          # API client configuration
    │   │   └── socket.js       # Socket.IO client
    │   └── App.jsx             # Main application component
    └── package.json
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user/driver
- `POST /api/auth/login` - User/driver login
- `GET /api/auth/me` - Get current user profile

### Routes
- `GET /api/routes` - Get all available routes
- `GET /api/routes/:id` - Get specific route details
- `GET /api/routes/search/:from/:to` - Search routes by locations

### Tracking
- `GET /api/trackers/:routeId` - Get active buses on route
- `POST /api/trackers` - Create new tracker (drivers only)
- `POST /api/trackers/:id/stop` - Stop tracking (drivers only)
- `GET /api/trackers/driver/me` - Get driver's active tracker

## 🌐 Real-time Features

The application uses Socket.IO for real-time communication:

### Socket Events
- **`join:route`** - Join a route room for updates
- **`leave:route`** - Leave a route room
- **`driver:location`** - Driver sends GPS coordinates
- **`location:update`** - Server broadcasts location updates

### Real-time Flow
1. Driver starts tracking and joins route room
2. Driver's device sends GPS coordinates via Socket.IO
3. Server validates and stores location in database
4. Server broadcasts updates to all passengers in route room
5. Passenger maps update automatically with new bus positions

## 🛡️ Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-based Access**: Separate permissions for users and drivers
- **Input Validation**: Server-side validation for all inputs
- **CORS Configuration**: Proper cross-origin resource sharing setup
- **Password Hashing**: Bcrypt for secure password storage

## 🎯 Testing the Application

### As a Passenger:
1. Register/login as a regular user
2. Search for routes from the home page
3. Click on a route to view live tracking
4. See real-time bus locations on the map

### As a Driver:
1. Register/login with driver role
2. Go to Driver Dashboard
3. Select your assigned route
4. Start GPS tracking
5. Your location will be broadcast to passengers

## 🚧 Development

### Adding New Routes
1. Use the seed script as a template
2. Add route data to `backend/seed.js`
3. Run `npm run seed` to update the database

### Customizing Maps
- Maps use OpenStreetMap tiles (free)
- Customize markers and styles in `MapView.jsx`
- Add custom map layers or different tile providers

### Environment Variables
```bash
# Backend (.env)
MONGO_URI=mongodb://localhost:27017/transport-dev
JWT_SECRET=your_jwt_secret_key
PORT=5000
FRONTEND_URL=http://localhost:5173
```

## 🚀 Production Deployment

### Backend Deployment
1. Set production environment variables
2. Use MongoDB Atlas for cloud database
3. Deploy to services like Heroku, Railway, or DigitalOcean

### Frontend Deployment
1. Build the React app: `npm run build`
2. Deploy to Vercel, Netlify, or similar services
3. Update CORS settings in backend for production domain

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-repo/issues) page
2. Create a new issue with detailed information
3. Include error messages and steps to reproduce

---

**Built with ❤️ using MERN Stack + Socket.IO + Leaflet**