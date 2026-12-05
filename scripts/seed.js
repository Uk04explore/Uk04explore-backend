require('dotenv').config();
const connectDB = require('../config/db');
const Staff = require('../models/Staff');
const Vehicle = require('../models/Vehicle');
const Route = require('../models/Route');
const TourPackage = require('../models/TourPackage');
const ReligiousTour = require('../models/ReligiousTour');
const Hotel = require('../models/Hotel');

const IMG = (seed) => `https://images.unsplash.com/${seed}?auto=format&fit=crop&w=1200&q=80`;

async function seed() {
  await connectDB();

  // --- Superadmin ---
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@uk04explore.com').toLowerCase();
  const existingAdmin = await Staff.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await Staff.create({
      name: process.env.SEED_ADMIN_NAME || 'UK04 Explore Admin',
      email: adminEmail,
      password: process.env.SEED_ADMIN_PASSWORD || 'ChangeMe@123',
      role: 'superadmin',
    });
    console.log(`Superadmin created: ${adminEmail}`);
  } else {
    console.log('Superadmin already exists, skipping');
  }

  // --- Vehicles ---
  if ((await Vehicle.countDocuments()) === 0) {
    const vehicles = await Vehicle.insertMany([
      {
        name: 'Tempo Traveller',
        type: 'Tempo Traveller',
        seatingCapacity: 12,
        pricePerKm: 18,
        pricePerDay: 4500,
        features: ['AC', 'Pushback Seats', 'Music System'],
        images: [IMG('photo-1570125909232-eb263c188f7e')],
        description: 'Spacious tempo traveller, perfect for group pilgrimages and family trips.',
      },
      {
        name: 'Innova Crysta',
        type: 'SUV',
        seatingCapacity: 7,
        pricePerKm: 14,
        pricePerDay: 3200,
        features: ['AC', 'Hill-Ready', 'Extra Legroom'],
        images: [IMG('photo-1533473359331-0135ef1b58bf')],
        description: 'Comfortable SUV ideal for hill routes and long-distance travel.',
      },
      {
        name: 'Ertiga',
        type: 'SUV',
        seatingCapacity: 7,
        pricePerKm: 12,
        pricePerDay: 2800,
        features: ['AC', 'Fuel Efficient'],
        images: [IMG('photo-1619767886558-efdc259cde1a')],
        description: 'Budget-friendly 7-seater for small family groups.',
      },
      {
        name: 'Dezire',
        type: 'Sedan',
        seatingCapacity: 4,
        pricePerKm: 10,
        pricePerDay: 2200,
        features: ['AC', 'Comfortable Ride'],
        images: [IMG('photo-1511919884226-fd3cad34687c')],
        description: 'Economical sedan for one-day city and short-distance cab trips.',
      },
    ]);
    console.log(`Seeded ${vehicles.length} vehicles`);

    await Route.insertMany([
      {
        from: 'Rishikesh',
        to: 'Kedarnath',
        departureTime: '05:00 AM',
        serviceType: 'Shared',
        vehicle: vehicles[0]._id,
        totalSeats: 12,
        pricePerSeat: 1200,
        distanceKm: 220,
        durationHrs: 8,
      },
      {
        from: 'Haridwar',
        to: 'Badrinath',
        departureTime: '05:30 AM',
        serviceType: 'Seat Booking',
        vehicle: vehicles[0]._id,
        totalSeats: 12,
        pricePerSeat: 1400,
        distanceKm: 300,
        durationHrs: 10,
      },
      {
        from: 'Dehradun',
        to: 'Joshimath',
        departureTime: '06:00 AM',
        serviceType: 'Shared',
        vehicle: vehicles[1]._id,
        totalSeats: 7,
        pricePerSeat: 1100,
        distanceKm: 260,
        durationHrs: 9,
      },
    ]);
    console.log('Seeded daily service routes');
  }

  // --- Tour Packages ---
  if ((await TourPackage.countDocuments()) === 0) {
    await TourPackage.insertMany([
      {
        title: 'Uttarakhand Highlights',
        category: 'Friends & Family',
        nights: 4,
        days: 5,
        price: 14999,
        destinations: ['Mussoorie', 'Rishikesh', 'Dehradun'],
        images: [IMG('photo-1626621341517-bbf3d9990a23')],
        inclusions: ['Hotel Stay', 'Breakfast & Dinner', 'Private Vehicle', 'Sightseeing'],
        isFeatured: true,
        description: 'A perfect blend of hills, spirituality and adventure for families and friends.',
      },
      {
        title: 'Valley of Flowers Trek',
        category: 'Trekking',
        nights: 5,
        days: 6,
        price: 12999,
        destinations: ['Govindghat', 'Ghangaria', 'Valley of Flowers'],
        images: [IMG('photo-1606768666853-403c90a981ad')],
        inclusions: ['Camping', 'Meals', 'Trek Guide', 'Permits'],
        isFeatured: true,
        description: 'Trek through one of the most beautiful high-altitude valleys in the Himalayas.',
      },
      {
        title: 'Chopta - Tungnath - Chandrashila',
        category: 'Trekking',
        nights: 2,
        days: 3,
        price: 6499,
        destinations: ['Chopta', 'Tungnath', 'Chandrashila'],
        images: [IMG('photo-1551632811-561732d1e306')],
        inclusions: ['Homestay', 'Meals', 'Trek Guide'],
        isFeatured: true,
        description: 'A short, scenic Himalayan trek to the highest Shiva temple in the world.',
      },
      {
        title: 'Mussoorie Getaway',
        category: 'Weekend Getaway',
        nights: 2,
        days: 3,
        price: 7999,
        destinations: ['Mussoorie'],
        images: [IMG('photo-1605538032404-d7f6deadc17f')],
        inclusions: ['Hotel Stay', 'Breakfast', 'Sightseeing Cab'],
        description: 'A quick hill-station escape from the city.',
      },
    ]);
    console.log('Seeded tour packages');
  }

  // --- Religious Tours ---
  if ((await ReligiousTour.countDocuments()) === 0) {
    await ReligiousTour.insertMany([
      {
        title: 'Char Dham Yatra',
        temples: ['Kedarnath', 'Badrinath', 'Gangotri', 'Yamunotri'],
        nights: 9,
        days: 10,
        price: 24999,
        images: [IMG('photo-1609948543840-8731d35cde91')],
        inclusions: ['Hotel/Guesthouse Stay', 'All Meals', 'Private Vehicle', 'Pony/Helicopter Assistance'],
        isFeatured: true,
        description: 'The complete sacred circuit of all four Himalayan Dhams.',
      },
      {
        title: 'Kedarnath Yatra',
        temples: ['Kedarnath'],
        nights: 2,
        days: 3,
        price: 8999,
        images: [IMG('photo-1591017683300-def1c1e18f46')],
        inclusions: ['Stay', 'Meals', 'Vehicle'],
        isFeatured: true,
        description: 'Darshan of Lord Shiva at the sacred Kedarnath temple.',
      },
      {
        title: 'Badrinath Yatra',
        temples: ['Badrinath'],
        nights: 2,
        days: 3,
        price: 8499,
        images: [IMG('photo-1600100397608-57d7e9f00c54')],
        inclusions: ['Stay', 'Meals', 'Vehicle'],
        description: 'Visit the abode of Lord Vishnu in the Garhwal Himalayas.',
      },
    ]);
    console.log('Seeded religious tours');
  }

  // --- Hotels ---
  if ((await Hotel.countDocuments()) === 0) {
    await Hotel.insertMany([
      {
        name: 'Aditya Residency',
        location: 'Rishikesh',
        pricePerNight: 2200,
        rating: 4.3,
        amenities: ['WiFi', '24x7 Support', 'Parking', 'Room Service'],
        roomTypes: [
          { name: 'Deluxe', pricePerNight: 2200, capacity: 2 },
          { name: 'Family Suite', pricePerNight: 3500, capacity: 4 },
        ],
        images: [IMG('photo-1566073771259-6a8506099945')],
        description: 'Our trusted hospitality partner offering comfortable, safe stays near the Ganges.',
      },
    ]);
    console.log('Seeded hotels');
  }

  console.log('Seeding complete.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
