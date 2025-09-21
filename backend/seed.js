const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Route = require('./models/Route');
const Tracker = require('./models/Tracker');

// Load environment variables
dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('📊 MongoDB Connected for seeding');
  } catch (error) {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    console.log('🌱 Starting database seed...');

    // Clear existing data
    await User.deleteMany({});
    await Route.deleteMany({});
    await Tracker.deleteMany({});

    console.log('🗑️  Cleared existing data');

    // Create users with Indian phone numbers
    const users = await User.create([
      {
        name: 'Rajesh Driver',
        phone: '+919876543210',
        password: '123456',
        role: 'driver',
        isPhoneVerified: true
      },
      {
        name: 'Priya Driver',
        phone: '+919876543211',
        password: '123456',
        role: 'driver',
        isPhoneVerified: true
      },
      {
        name: 'Amit User',
        phone: '+919876543212',
        password: '123456',
        role: 'user',
        isPhoneVerified: true
      },
      {
        name: 'Anna User',
        phone: '+919876543213',
        password: '123456',
        role: 'user',
        isPhoneVerified: true
      }
    ]);

    console.log('👥 Created users');

    // Create routes
    const routes = await Route.create([
      {
        name: 'Vijayawada → Guntur Express',
        description: 'Fast route connecting Vijayawada to Guntur via Mangalagiri',
        stops: [
          { name: 'Vijayawada Central', lat: 16.5062, lng: 80.6480, order: 1 },
          { name: 'Mangalagiri', lat: 16.4361, lng: 80.5680, order: 2 },
          { name: 'Tenali Junction', lat: 16.2395, lng: 80.6406, order: 3 },
          { name: 'Guntur Central', lat: 16.3067, lng: 80.4365, order: 4 }
        ],
        fare: 150,
        estimatedDuration: 90
      },
      {
        name: 'Hyderabad → Warangal Highway',
        description: 'Highway route connecting Hyderabad to Warangal',
        stops: [
          { name: 'Hyderabad MGBS', lat: 17.3850, lng: 78.4867, order: 1 },
          { name: 'Outer Ring Road', lat: 17.4399, lng: 78.3957, order: 2 },
          { name: 'Medchal', lat: 17.6211, lng: 78.4822, order: 3 },
          { name: 'Warangal Central', lat: 17.9689, lng: 79.5941, order: 4 }
        ],
        fare: 200,
        estimatedDuration: 120
      },
      {
        name: 'Chennai → Bangalore IT Corridor',
        description: 'Premium service connecting Chennai to Bangalore via IT hubs',
        stops: [
          { name: 'Chennai Central', lat: 13.0827, lng: 80.2707, order: 1 },
          { name: 'Hosur', lat: 12.7409, lng: 77.8253, order: 2 },
          { name: 'Electronic City', lat: 12.8456, lng: 77.6603, order: 3 },
          { name: 'Bangalore Majestic', lat: 12.9716, lng: 77.5946, order: 4 }
        ],
        fare: 300,
        estimatedDuration: 180
      }
    ]);

    console.log('🛣️  Created routes');

    // Create sample trackers (inactive)
    await Tracker.create([
      {
        routeId: routes[0]._id,
        driverId: users[0]._id,
        busNumber: 'AP29Z1234',
        isActive: false,
        status: 'off_duty',
        currentLocation: {
          type: 'Point',
          coordinates: [80.6480, 16.5062] // Vijayawada coordinates
        }
      },
      {
        routeId: routes[1]._id,
        driverId: users[1]._id,
        busNumber: 'TS08X5678',
        isActive: false,
        status: 'off_duty',
        currentLocation: {
          type: 'Point',
          coordinates: [78.4867, 17.3850] // Hyderabad coordinates
        }
      }
    ]);

    console.log('🚌 Created sample trackers');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Demo Accounts:');
    console.log('🚗 Driver 1: +919876543210 / 123456');
    console.log('🚗 Driver 2: +919876543211 / 123456');
    console.log('👤 User 1: +919876543212 / 123456');
    console.log('👤 User 2: +919876543213 / 123456');
    console.log('\n🛣️  Available Routes:');
    routes.forEach((route, index) => {
      console.log(`${index + 1}. ${route.name} (${route.stops.length} stops)`);
    });

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
  } finally {
    mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
};

// Run the seeding
connectDB().then(seedData);