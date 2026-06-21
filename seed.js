require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const MenuItem = require('./src/models/MenuItem');
const Order = require('./src/models/Order');
const Coupon = require('./src/models/Coupon');
const Reservation = require('./src/models/Reservation');
const Review = require('./src/models/Review');
const ContactMessage = require('./src/models/ContactMessage');

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/cafeflow';
    console.log(`Connecting to MongoDB for seeding: ${mongoUri}`);
    await mongoose.connect(mongoUri);
    console.log('Connected. Clearing collections...');

    await User.deleteMany({});
    await MenuItem.deleteMany({});
    await Order.deleteMany({});
    await Coupon.deleteMany({});
    await Reservation.deleteMany({});
    await Review.deleteMany({});
    await ContactMessage.deleteMany({});

    console.log('Creating users (Admin, Staff, Customers)...');

    // Create Admin
    const admin = new User({
      name: 'Elena Vance',
      email: 'admin@cafeflow.com',
      password: 'AdminPass123!',
      role: 'admin',
      phone: '+91 98310 56789'
    });
    await admin.save();

    // Create Staff
    const staff1 = new User({
      name: 'Aarav Sharma',
      email: 'aarav.barista@cafeflow.com',
      password: 'StaffPass123!',
      role: 'staff',
      phone: '+91 98765 43210'
    });
    await staff1.save();

    const staff2 = new User({
      name: 'Diya Sen',
      email: 'diya.barista@cafeflow.com',
      password: 'StaffPass123!',
      role: 'staff',
      phone: '+91 98765 12345'
    });
    await staff2.save();

    // Create Customers
    const customer1 = new User({
      name: 'Sourav Ganguly',
      email: 'sourav@gmail.com',
      password: 'CustomerPass123!',
      role: 'customer',
      phone: '+91 98300 11223',
      loyaltyPoints: 340,
      addresses: [
        {
          label: 'Home',
          line1: 'Flat 4A, Shanti Niketan Apartments',
          line2: '12 Gariahat Road, Ballygunge',
          city: 'Kolkata',
          state: 'West Bengal',
          pincode: '700019',
          isDefault: true
        }
      ]
    });
    await customer1.save();

    const customer2 = new User({
      name: 'Priya Mukherjee',
      email: 'priya@yahoo.com',
      password: 'CustomerPass123!',
      role: 'customer',
      phone: '+91 98311 98765',
      loyaltyPoints: 120,
      addresses: [
        {
          label: 'Office',
          line1: 'Webel IT Park, Tower 2',
          line2: 'Sector V, Salt Lake',
          city: 'Kolkata',
          state: 'West Bengal',
          pincode: '700091',
          isDefault: true
        }
      ]
    });
    await customer2.save();

    const customer3 = new User({
      name: 'Anirban Chatterjee',
      email: 'anirban@outlook.com',
      password: 'CustomerPass123!',
      role: 'customer',
      phone: '+91 98305 44332',
      loyaltyPoints: 50
    });
    await customer3.save();

    console.log('Creating coupons...');
    const welcomeCoupon = new Coupon({
      code: 'WELCOME50',
      description: 'Get flat ₹50 off on your first order',
      discountType: 'flat',
      discountValue: 50,
      minOrderValue: 150,
      isActive: true
    });
    await welcomeCoupon.save();

    const festiveCoupon = new Coupon({
      code: 'FESTIVE20',
      description: 'Get 20% off on Puja Special items',
      discountType: 'percentage',
      discountValue: 20,
      minOrderValue: 299,
      maxDiscountAmount: 100,
      isActive: true
    });
    await festiveCoupon.save();

    console.log('Creating menu items (Indian delicacies & coffees)...');
    
    const menuData = [
      // Beverages
      { name: 'Saffron Elaichi Chai', category: 'Beverages', description: 'Traditional Indian milk tea infused with real saffron strands and freshly crushed cardamom.', price: 60, image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=400', isVeg: true, isBestseller: true, preparationTime: 5, tags: ['hot', 'milky', 'sweet'] },
      { name: 'Darjeeling First Flush Tea', category: 'Beverages', description: 'Delicate and highly aromatic tea brewed from the finest spring-harvested Darjeeling leaves.', price: 110, image: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&q=80&w=400', isVeg: true, isBestseller: false, preparationTime: 4, tags: ['hot', 'black', 'aromatic'] },
      { name: 'South Indian Filter Coffee', category: 'Beverages', description: 'Strong, frothy chicory-blended coffee brewed in a traditional metal drip filter and poured with hot milk.', price: 80, image: 'https://images.unsplash.com/photo-1606791405792-1004f1718d0c?auto=format&fit=crop&q=80&w=400', isVeg: true, isBestseller: true, preparationTime: 5, tags: ['hot', 'milky', 'strong'] },
      { name: 'Kolkata Cold Brew', category: 'Beverages', description: '18-hour slow steeped single origin coffee, served over ice blocks with a touch of condensed milk.', price: 160, image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=400', isVeg: true, isBestseller: false, preparationTime: 3, tags: ['cold', 'strong', 'sweet'] },
      { name: 'Rose Cardamom Latte', category: 'Beverages', description: 'Espresso combined with steamed milk, sweet rose syrup, and ground cardamom dust.', price: 150, image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&q=80&w=400', isVeg: true, isBestseller: true, preparationTime: 7, tags: ['hot', 'milky', 'rose'] },
      
      // Snacks
      { name: 'Kolkata Double Egg Roll', category: 'Snacks', description: 'Flaky paratha coated with double eggs, filled with crunch onions, green chillies, and fresh lime juice.', price: 90, image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&q=80&w=400', isVeg: false, isBestseller: true, preparationTime: 10, tags: ['savory', 'spicy', 'egg'] },
      { name: 'Baked Paneer Puff Samosa', category: 'Snacks', description: 'Crisp pastry triangles stuffed with spiced potato and crushed green peas, baked to golden perfection.', price: 40, image: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&q=80&w=400', isVeg: true, isBestseller: true, preparationTime: 5, tags: ['savory', 'spicy', 'veg'] },
      { name: 'Chilli Cheese Toast', category: 'Snacks', description: 'Grated cheddar, green bell peppers, and fresh chillies toasted on locally sourced sourdough bread.', price: 120, image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&q=80&w=400', isVeg: true, isBestseller: false, preparationTime: 8, tags: ['savory', 'cheesy', 'veg'] },
      { name: 'Chicken Keema Cutlet', category: 'Snacks', description: 'Minced chicken patty spiced with ginger-garlic, coated in breadcrumbs and deep-fried Bengal-style.', price: 130, image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&q=80&w=400', isVeg: false, isBestseller: false, preparationTime: 12, tags: ['savory', 'fried', 'spicy'] },

      // Desserts
      { name: 'Baked Nolen Gur Sandesh', category: 'Desserts', description: 'Soft cottage cheese fudge baked with seasonal date palm jaggery, a winter specialty.', price: 70, image: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&q=80&w=400', isVeg: true, isBestseller: true, preparationTime: 2, tags: ['sweet', 'gur', 'traditional'] },
      { name: 'Misti Doi Cheescake', category: 'Desserts', description: 'Fusion dessert featuring the rich texture of caramelized sweet yogurt over a crumbly biscuit crust.', price: 140, image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&q=80&w=400', isVeg: true, isBestseller: true, preparationTime: 3, tags: ['sweet', 'cold', 'creamy'] },
      { name: 'Espresso Gulab Jamun', category: 'Desserts', description: 'Warm gulab jamuns soaked in a rich coffee-espresso liqueur syrup, served with vanilla ice cream.', price: 120, image: 'https://images.unsplash.com/photo-1508737027454-e6454ef45afd?auto=format&fit=crop&q=80&w=400', isVeg: true, isBestseller: false, preparationTime: 5, tags: ['sweet', 'hot', 'fusion'] },

      // Puja Specials
      { name: 'Mahalaya Special Thali', category: 'Puja Specials', description: 'A celebratory mini platter containing Luchi, Chholar Dal, Beguni, and Alur Dom.', price: 250, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&q=80&w=400', isVeg: true, isBestseller: true, preparationTime: 15, tags: ['traditional', 'savory', 'feast'] }
    ];

    const savedMenuItems = [];
    for (const item of menuData) {
      const mi = new MenuItem(item);
      await mi.save();
      savedMenuItems.push(mi);
    }

    console.log('Creating table reservations...');
    const reservations = [
      {
        reservationId: 'RES-702391',
        customer: customer1._id,
        date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        time: '04:00 PM',
        guests: 4,
        occasion: 'Festive',
        specialRequests: 'Would like a table near the glass window facing Sector V lake.',
        status: 'confirmed',
        tableNumber: 5
      },
      {
        reservationId: 'RES-293810',
        customer: customer2._id,
        date: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().split('T')[0],
        time: '01:00 PM',
        guests: 2,
        occasion: 'Business',
        specialRequests: 'Need a quiet corner with power outlets for laptop charger.',
        status: 'pending'
      },
      {
        reservationId: 'RES-104928',
        customer: customer3._id,
        date: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString().split('T')[0],
        time: '07:00 PM',
        guests: 2,
        occasion: 'Date',
        status: 'completed',
        tableNumber: 2
      }
    ];
    await Reservation.insertMany(reservations);

    console.log('Creating mock orders for stats and charts...');
    
    // Order 1 (Customer 1 - Ballygunge)
    const o1 = new Order({
      orderId: 'CF-99230',
      customer: customer1._id,
      items: [
        {
          menuItem: savedMenuItems[0]._id,
          name: savedMenuItems[0].name,
          price: savedMenuItems[0].price,
          quantity: 2,
          image: savedMenuItems[0].image
        },
        {
          menuItem: savedMenuItems[5]._id,
          name: savedMenuItems[5].name,
          price: savedMenuItems[5].price,
          quantity: 1,
          image: savedMenuItems[5].image
        }
      ],
      subtotal: 210,
      gst: 10.5,
      deliveryCharge: 40,
      total: 260.5,
      paymentMethod: 'COD',
      paymentStatus: 'pending',
      orderStatus: 'placed',
      deliveryAddress: customer1.addresses[0]
    });
    await o1.save();

    // Order 2 (Customer 2 - Salt Lake Sector V)
    const o2 = new Order({
      orderId: 'CF-88310',
      customer: customer2._id,
      items: [
        {
          menuItem: savedMenuItems[4]._id,
          name: savedMenuItems[4].name,
          price: savedMenuItems[4].price,
          quantity: 1,
          image: savedMenuItems[4].image
        },
        {
          menuItem: savedMenuItems[10]._id,
          name: savedMenuItems[10].name,
          price: savedMenuItems[10].price,
          quantity: 2,
          image: savedMenuItems[10].image
        }
      ],
      subtotal: 430,
      gst: 21.5,
      deliveryCharge: 0,
      discount: 86,
      couponApplied: 'FESTIVE20',
      total: 365.5,
      paymentMethod: 'UPI',
      upiId: '9831198765@upi',
      paymentStatus: 'paid',
      orderStatus: 'preparing',
      deliveryAddress: customer2.addresses[0]
    });
    await o2.save();

    // Order 3 (Past order for Revenue charts)
    const o3 = new Order({
      orderId: 'CF-11029',
      customer: customer3._id,
      items: [
        {
          menuItem: savedMenuItems[2]._id,
          name: savedMenuItems[2].name,
          price: savedMenuItems[2].price,
          quantity: 3,
          image: savedMenuItems[2].image
        }
      ],
      subtotal: 240,
      gst: 12,
      deliveryCharge: 40,
      total: 292,
      paymentMethod: 'COD',
      paymentStatus: 'paid',
      orderStatus: 'delivered',
      deliveryAddress: {
        label: 'Home',
        line1: '14 Salt Lake Sector I',
        city: 'Kolkata',
        state: 'West Bengal',
        pincode: '700064'
      }
    });
    // Manually push back createdAt so it displays on chart
    o3.createdAt = new Date(Date.now() - 24 * 60 * 60 * 1000);
    await o3.save();

    console.log('Creating customer reviews...');
    const reviews = [
      {
        customer: customer1._id,
        menuItem: savedMenuItems[0]._id,
        rating: 5,
        title: 'Outstanding Saffron Tea',
        comment: 'The Saffron Elaichi Chai was brewed to absolute perfection. Tastes just like home but with a premium Touch!',
        isPublic: true
      },
      {
        customer: customer2._id,
        menuItem: savedMenuItems[10]._id,
        rating: 5,
        title: 'Misti Doi with a twist!',
        comment: 'The Misti Doi Cheesecake is a brilliant fusion. Truly a masterclass in combining traditional Kolkata flavors with contemporary desserts.',
        isPublic: true
      }
    ];
    await Review.insertMany(reviews);

    console.log('Creating support contact logs...');
    const contactMessages = [
      {
        name: 'Nilanjan Ghosh',
        email: 'nilanjan@gmail.com',
        subject: 'Corporate Diwali Party Catering Inquiry',
        message: 'Looking to hire CafeFlow to cater a small high tea event for 40 people in salt lake sector 5. Do you offer live South Indian filter coffee station?',
        category: 'Catering',
        priority: 'high',
        status: 'unread'
      },
      {
        name: 'Sagarika Sen',
        email: 'sagarika@yahoo.com',
        subject: 'Double billing issue on transaction 10293',
        message: 'My card was charged twice for the order yesterday. Please check and process refund.',
        category: 'Billing',
        priority: 'high',
        status: 'open'
      }
    ];
    await ContactMessage.insertMany(contactMessages);

    console.log('Database seeding finished successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seedData();
