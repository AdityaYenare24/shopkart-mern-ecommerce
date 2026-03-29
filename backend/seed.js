const mongoose = require('mongoose');
const Product = require('./models/Product');
const User = require('./models/User');
require('dotenv').config();

const sampleProducts = [
  // Electronics
  { name: 'Wireless Noise-Cancelling Headphones', description: 'Premium over-ear headphones with 30hr battery life, active noise cancellation, and hi-fi sound. Foldable design with carrying case included.', price: 12999, discountPrice: 9999, category: 'Electronics', brand: 'SoundMax', stock: 50, featured: true, images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80'] },
  { name: 'Mechanical Keyboard RGB', description: 'TKL mechanical keyboard with RGB backlight and Cherry MX Red switches. Perfect for gaming and typing.', price: 8999, discountPrice: 6999, category: 'Electronics', brand: 'KeyMaster', stock: 35, featured: true, images: ['https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=600&q=80'] },
  { name: 'Smart LED Bulb Pack of 4', description: 'WiFi-controlled RGB smart bulbs compatible with Alexa and Google Home. 16 million colors, voice control.', price: 2499, discountPrice: 1799, category: 'Electronics', brand: 'SmartHome', stock: 120, featured: true, images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80'] },
  { name: 'TWS Bluetooth Earbuds', description: 'True wireless earbuds with 8hr playtime + 24hr charging case. IPX5 waterproof, touch controls.', price: 3999, discountPrice: 2999, category: 'Electronics', brand: 'SoundMax', stock: 75, featured: true, images: ['https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=600&q=80'] },
  { name: 'Smartwatch Fitness Tracker', description: 'Smart fitness watch with heart rate monitor, SpO2 tracking, GPS, and 7-day battery life. 50m water resistance.', price: 7999, discountPrice: 5999, category: 'Electronics', brand: 'FitTech', stock: 45, featured: true, images: ['https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&q=80'] },
  { name: 'Wireless Charging Pad', description: '15W fast wireless charger compatible with iPhone, Samsung, and all Qi-enabled devices.', price: 1999, discountPrice: 1499, category: 'Electronics', brand: 'ChargeFast', stock: 90, featured: false, images: ['https://images.unsplash.com/photo-1591815302525-756a9bcc3425?w=600&q=80'] },
  { name: 'Laptop Stand Adjustable', description: 'Aluminum adjustable laptop stand with 6 height settings. Compatible with all laptops up to 17 inches.', price: 2999, discountPrice: 2299, category: 'Electronics', brand: 'DeskPro', stock: 60, featured: false, images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80'] },
  { name: 'Portable Bluetooth Speaker', description: '360-degree surround sound with 20hr battery, IPX7 waterproof. Perfect for outdoor adventures.', price: 4499, discountPrice: 3499, category: 'Electronics', brand: 'SoundMax', stock: 55, featured: false, images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80'] },
  // Clothing
  { name: 'Cotton Casual T-Shirt', description: 'Premium 100% organic cotton t-shirt with a relaxed fit. Pre-shrunk fabric, double-stitched seams.', price: 799, discountPrice: 599, category: 'Clothing', brand: 'UrbanWear', stock: 200, featured: true, images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80'] },
  { name: 'Slim Fit Denim Jeans', description: 'Classic slim fit jeans made from stretch denim for all-day comfort. Modern tapered leg styling.', price: 2499, discountPrice: 1799, category: 'Clothing', brand: 'DenimCo', stock: 150, featured: true, images: ['https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?w=600&q=80'] },
  { name: 'Hooded Sweatshirt', description: 'Cozy fleece-lined hoodie with kangaroo pocket and adjustable drawstring. Perfect for casual wear.', price: 1999, discountPrice: 1499, category: 'Clothing', brand: 'ComfortZone', stock: 120, featured: false, images: ['https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600&q=80'] },
  { name: 'Running Shoes', description: 'Lightweight running shoes with responsive cushioning and breathable mesh upper. Ideal for daily training.', price: 4999, discountPrice: 3799, category: 'Clothing', brand: 'SpeedRun', stock: 80, featured: true, images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80'] },
  { name: 'Formal Dress Shirt', description: 'Crisp cotton blend formal shirt with wrinkle-resistant finish. Slim fit for office and formal occasions.', price: 1799, discountPrice: 1399, category: 'Clothing', brand: 'ExecutiveWear', stock: 100, featured: false, images: ['https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=80'] },
  { name: 'Winter Jacket', description: 'Water-resistant winter jacket with thermal insulation. Detachable hood, multiple pockets.', price: 5999, discountPrice: 4499, category: 'Clothing', brand: 'WinterWear', stock: 60, featured: true, images: ['https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80'] },
  // Books
  { name: 'JavaScript: The Good Parts', description: 'Essential guide to writing clean, effective JavaScript code by Douglas Crockford. Must-read for web developers.', price: 499, category: 'Books', brand: "O'Reilly", stock: 75, featured: false, images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80'] },
  { name: 'Atomic Habits', description: 'The life-changing guide to building good habits and breaking bad ones by James Clear. Over 10 million copies sold.', price: 599, discountPrice: 449, category: 'Books', brand: 'Penguin', stock: 100, featured: true, images: ['https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&q=80'] },
  { name: 'The Alchemist', description: "Paulo Coelho's masterpiece about following your dreams. Best-selling book translated into 80 languages.", price: 399, discountPrice: 299, category: 'Books', brand: 'HarperCollins', stock: 150, featured: false, images: ['https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80'] },
  { name: 'Deep Work', description: 'Cal Newport reveals the superpower of focused distraction-free work. Essential reading for professionals.', price: 549, discountPrice: 399, category: 'Books', brand: 'Piatkus', stock: 80, featured: false, images: ['https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80'] },
  // Sports
  { name: 'Yoga Mat Premium', description: 'Non-slip 6mm thick yoga mat with alignment lines and carrying strap. Made from eco-friendly TPE material.', price: 1299, discountPrice: 999, category: 'Sports', brand: 'FitLife', stock: 80, featured: true, images: ['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&q=80'] },
  { name: 'Stainless Steel Water Bottle', description: 'Double-wall vacuum insulated 1L water bottle. Keeps cold 24hr / hot 12hr. BPA-free with leak-proof lid.', price: 1499, discountPrice: 1199, category: 'Sports', brand: 'HydroMax', stock: 200, featured: true, images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80'] },
  { name: 'Resistance Bands Set', description: 'Set of 5 resistance bands with different tension levels. Perfect for home workouts and physical therapy.', price: 999, discountPrice: 749, category: 'Sports', brand: 'FitLife', stock: 150, featured: false, images: ['https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=600&q=80'] },
  { name: 'Adjustable Dumbbell Set', description: 'Space-saving adjustable dumbbells from 2.5kg to 25kg. Quick-change weight selector for home gym.', price: 12999, discountPrice: 9999, category: 'Sports', brand: 'IronFit', stock: 30, featured: true, images: ['https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=600&q=80'] },
  // Beauty
  { name: 'Vitamin C Serum', description: '20% Vitamin C serum with hyaluronic acid and niacinamide for glowing skin. Dermatologist tested.', price: 999, discountPrice: 799, category: 'Beauty', brand: 'GlowUp', stock: 150, featured: false, images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80'] },
  { name: 'Moisturizing Face Cream', description: 'Deep hydration face cream with SPF 30 and retinol. Reduces fine lines. Suitable for all skin types.', price: 1499, discountPrice: 1199, category: 'Beauty', brand: 'SkinLux', stock: 100, featured: false, images: ['https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600&q=80'] },
  { name: 'Hair Care Gift Set', description: 'Complete hair care kit with shampoo, conditioner, hair mask, and serum. Sulfate-free formula.', price: 2499, discountPrice: 1899, category: 'Beauty', brand: 'LushHair', stock: 60, featured: true, images: ['https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=600&q=80'] },
  // Home & Garden
  { name: 'Scented Soy Candle Set', description: 'Set of 3 hand-poured soy wax candles in lavender, vanilla, and sandalwood. 40+ hours burn time each.', price: 1299, discountPrice: 999, category: 'Home & Garden', brand: 'AromaHome', stock: 80, featured: false, images: ['https://images.unsplash.com/photo-1602607144400-7f3f29a8b968?w=600&q=80'] },
  { name: 'Indoor Plant Pot Set', description: 'Set of 3 ceramic plant pots with drainage holes and bamboo trays. Modern minimalist matte white design.', price: 1799, discountPrice: 1399, category: 'Home & Garden', brand: 'GreenHome', stock: 60, featured: false, images: ['https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&q=80'] },
  { name: 'Kitchen Knife Set', description: 'Professional 5-piece stainless steel knife set with wooden block. Includes chef, bread, santoku, utility knives.', price: 3999, discountPrice: 2999, category: 'Home & Garden', brand: 'ChefPro', stock: 45, featured: true, images: ['https://images.unsplash.com/photo-1593618998160-e34014e67546?w=600&q=80'] },
  // Toys
  { name: 'LEGO Classic Creative Bricks', description: 'Classic LEGO set with 900+ colorful bricks for unlimited creativity. Suitable for ages 4 and up.', price: 2999, discountPrice: 2499, category: 'Toys', brand: 'LEGO', stock: 55, featured: true, images: ['https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&q=80'] },
  { name: 'Remote Control Car', description: 'High-speed RC car with 2.4GHz control, 25km/h top speed, rechargeable battery and shock absorbers.', price: 1999, discountPrice: 1599, category: 'Toys', brand: 'SpeedKing', stock: 70, featured: false, images: ['https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?w=600&q=80'] },
  // Food
  { name: 'Premium Dry Fruits Box', description: 'Assorted premium dry fruits gift box — cashews, almonds, pistachios, walnuts, and raisins. 1kg total.', price: 1299, discountPrice: 999, category: 'Food', brand: 'NutriBox', stock: 100, featured: true, images: ['https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600&q=80'] },
  { name: 'Organic Green Tea Pack', description: 'Premium Darjeeling first flush organic green tea. 100 tea bags with antioxidants. No artificial flavors.', price: 599, discountPrice: 449, category: 'Food', brand: 'TeaGarden', stock: 200, featured: false, images: ['https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&q=80'] },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce');
  console.log('Connected to MongoDB');

  await Product.deleteMany({});
  await User.deleteMany({});

  const products = await Product.insertMany(sampleProducts);
  console.log(`✓ Seeded ${products.length} products`);

  const admin = await User.create({ name: 'Admin User', email: 'admin@shopkart.com', password: 'admin123', role: 'admin' });
  const user = await User.create({ name: 'Test User', email: 'user@shopkart.com', password: 'user123' });
  console.log(`✓ Created admin: ${admin.email}`);
  console.log(`✓ Created user: ${user.email}`);

  console.log('\n🎉 Database seeded successfully!');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
