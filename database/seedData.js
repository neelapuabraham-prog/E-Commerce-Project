require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('../backend/config/db');
const Product = require('../backend/models/Product');
const PromoCode = require('../backend/models/PromoCode');
const BlogPost = require('../backend/models/BlogPost');
const Review = require('../backend/models/Review');
const User = require('../backend/models/User');
const Order = require('../backend/models/Order');

const PRODUCTS = [
  {
    name: 'Assam Bamboo Zero-Waste Kitchen Brush Set',
    slug: 'assam-bamboo-zero-waste-kitchen-brush-set',
    category: 'Zero Waste Home',
    price: 449,
    originalPrice: 599,
    stock: 42,
    shortDescription: '4-piece FSC bamboo dish, kadai, and bottle brushes with natural coir bristles.',
    description:
      'Replace synthetic plastic dish scrubbers that shed microplastics into Indian waterways. Handcrafted in Assam from FSC-certified bamboo paired with natural coconut coir and sisal bristles for tough kadai and tawa cleaning without scratching cookware.',
    materials: ['FSC Certified Assam Bamboo', 'Natural Agave Sisal', 'Kerala Coconut Coir'],
    origin: 'Fair-Trade Artisan Collective, Guwahati, Assam',
    endOfLife: 'Remove metal ring and compost bamboo handle & plant bristles at home.',
    certifications: ['FSC Certified', 'Plastic-Free', 'Compostable'],
    ecoScore: 'A+',
    impact: { co2SavedKg: 2.1, plasticAvoidedGrams: 180, waterSavedLiters: 45 },
    imageTheme: { accent: '#2d6a4f', bg: '#e9f5db', icon: 'brush' },
    featured: true,
    rating: 4.9,
    reviewCount: 2,
  },
  {
    name: 'Beeswax Reusable Roti & Food Wraps (Pack of 4)',
    slug: 'beeswax-reusable-food-wraps',
    category: 'Zero Waste Home',
    price: 549,
    originalPrice: 699,
    stock: 35,
    shortDescription: 'Washable organic cotton wraps infused with Coorg forest beeswax.',
    description:
      'Keep rotis, cut fruits, paneer, and steel dabbas fresh naturally without single-use cling film or aluminum foil. Warm the wrap in your hands to create a breathable seal; rinse with cool water and reuse for over a year.',
    materials: ['GOTS Organic Cotton', 'Ethically Harvested Coorg Beeswax', 'Pine Rosin', 'Cold-Pressed Jojoba Oil'],
    origin: 'Small-Batch Apiary Collective, Coorg, Karnataka',
    endOfLife: 'Cut into strips and home-compost or use as natural kindling.',
    certifications: ['GOTS Organic', 'Plastic-Free', 'Compostable'],
    ecoScore: 'A+',
    impact: { co2SavedKg: 3.4, plasticAvoidedGrams: 420, waterSavedLiters: 60 },
    imageTheme: { accent: '#b07d2b', bg: '#fef3c7', icon: 'wrap' },
    featured: true,
    rating: 4.8,
    reviewCount: 1,
  },
  {
    name: 'Mysuru Vetiver & Neem Shampoo Bar',
    slug: 'mysuru-vetiver-neem-shampoo-bar',
    category: 'Personal Care',
    price: 349,
    originalPrice: 449,
    stock: 60,
    shortDescription: 'Concentrated cold-processed shampoo bar replacing 3 plastic shampoo bottles.',
    description:
      'Formulated in Mysuru with khus (vetiver) root, organic neem leaf extract, shikakai, and cold-pressed coconut oil. Gently cleanses hair and scalp in hard or soft Indian water with zero sulfates, zero parabens, and zero plastic.',
    materials: ['Khus Vetiver Root', 'Organic Neem & Shikakai', 'Cold-Pressed Coconut Oil'],
    origin: 'Zero-Waste Botanical Lab, Mysuru, Karnataka',
    endOfLife: '100% greywater-safe biodegradable formula in recycled seed-paper box.',
    certifications: ['Vegan', 'Plastic-Free', 'Carbon Neutral'],
    ecoScore: 'A+',
    impact: { co2SavedKg: 2.8, plasticAvoidedGrams: 240, waterSavedLiters: 110 },
    imageTheme: { accent: '#3a7d44', bg: '#d8f3dc', icon: 'soap' },
    featured: true,
    rating: 4.9,
    reviewCount: 1,
  },
  {
    name: 'Jaipur Pure Copper Tongue Cleaner & Bamboo Brush',
    slug: 'copper-scraper-bamboo-brush-duo',
    category: 'Personal Care',
    price: 399,
    originalPrice: null,
    stock: 50,
    shortDescription: 'Ayurvedic pure copper oral care duo packed in an unbleached khadi pouch.',
    description:
      'Rooted in traditional Indian oral care while eliminating plastic toothbrushes. Includes an heirloom-grade pure copper tongue cleaner crafted in Jaipur and a charcoal-infused bamboo toothbrush.',
    materials: ['100% Pure Hammered Copper', 'FSC Bamboo', 'Castor-Bean Bio Bristles', 'Khadi Cotton Pouch'],
    origin: 'Heritage Metalcraft Workshop, Jaipur, Rajasthan',
    endOfLife: 'Copper lasts a lifetime; bamboo handle is home compostable.',
    certifications: ['FSC Certified', 'Vegan', 'Plastic-Free'],
    ecoScore: 'A',
    impact: { co2SavedKg: 1.6, plasticAvoidedGrams: 145, waterSavedLiters: 35 },
    imageTheme: { accent: '#9c5221', bg: '#fde8d7', icon: 'spark' },
    featured: false,
    rating: 4.7,
    reviewCount: 1,
  },
  {
    name: 'Organic Hemp & Khadi Recycled Cotton Tote',
    slug: 'organic-hemp-khadi-cotton-tote',
    category: 'Sustainable Fashion',
    price: 799,
    originalPrice: 999,
    stock: 28,
    shortDescription: 'Heavyweight handloom utility tote dyed with indigo and marigold pigments.',
    description:
      'Built for Indian sabzi mandi hauls, college laptops, and weekend travel. Handwoven in Ahmedabad from Himalayan hemp and recycled khadi cotton using natural plant-based dyes.',
    materials: ['55% Himalayan Hemp', '45% Recycled Khadi Cotton', 'Natural Indigo & Marigold Dyes'],
    origin: 'Fair-Wage Handloom Co-op, Ahmedabad, Gujarat',
    endOfLife: '100% natural fibers—fully recyclable or biodegradable at end of life.',
    certifications: ['GOTS Organic', 'Fair Trade', 'Carbon Neutral'],
    ecoScore: 'A+',
    impact: { co2SavedKg: 5.2, plasticAvoidedGrams: 310, waterSavedLiters: 1450 },
    imageTheme: { accent: '#4a6b53', bg: '#e6efe9', icon: 'tote' },
    featured: true,
    rating: 4.9,
    reviewCount: 1,
  },
  {
    name: 'Upcycled Sea-Plastic Everyday Sneakers',
    slug: 'upcycled-sea-plastic-sneakers',
    category: 'Sustainable Fashion',
    price: 2499,
    originalPrice: 2999,
    stock: 19,
    shortDescription: 'Breathable knit sneakers crafted from recovered coastal plastics & Kerala natural rubber.',
    description:
      'Each pair reclaims 11 plastic bottles from coastal cleanups and pairs an airy knit upper suited for warm Indian weather with Kerala natural tree rubber soles and bio-foam insoles.',
    materials: ['Recycled Coastal PET Yarn', 'Kerala Natural Tree Rubber', 'Plant Bio-Foam'],
    origin: 'Carbon-Neutral Footwear Studio, Chennai, Tamil Nadu',
    endOfLife: 'Eligible for EcoCart India take-back sole recycling program.',
    certifications: ['Vegan', 'Carbon Neutral', 'Fair Trade'],
    ecoScore: 'A',
    impact: { co2SavedKg: 8.6, plasticAvoidedGrams: 450, waterSavedLiters: 680 },
    imageTheme: { accent: '#1d6f72', bg: '#d7f2f2', icon: 'shoe' },
    featured: true,
    rating: 4.8,
    reviewCount: 1,
  },
  {
    name: 'Insulated Recycled Steel Water Bottle (750ml)',
    slug: 'recycled-steel-water-bottle',
    category: 'Kitchen & Dining',
    price: 899,
    originalPrice: 1199,
    stock: 48,
    shortDescription: '90% recycled 304 stainless steel flask with leakproof bamboo cap.',
    description:
      'Keeps water chilled for 24 hours even in peak Indian summers or chai hot for 12 hours without any plastic lining. Finished with a zero-VOC matte mineral coat in Pune.',
    materials: ['90% Recycled 18/8 Stainless Steel', 'FSC Bamboo Cap', 'Food-Grade Silicone Ring'],
    origin: 'Certified Green-Steel Unit, Pune, Maharashtra',
    endOfLife: 'Infinitely recyclable stainless steel body.',
    certifications: ['Plastic-Free', 'Carbon Neutral', 'FSC Certified'],
    ecoScore: 'A+',
    impact: { co2SavedKg: 9.4, plasticAvoidedGrams: 1200, waterSavedLiters: 210 },
    imageTheme: { accent: '#2b5876', bg: '#dcebf7', icon: 'bottle' },
    featured: true,
    rating: 5.0,
    reviewCount: 1,
  },
  {
    name: 'Borosilicate Glass Tiffin & Prep Bowls (Set of 3)',
    slug: 'borosilicate-glass-tiffin-set',
    category: 'Kitchen & Dining',
    price: 1199,
    originalPrice: 1499,
    stock: 30,
    shortDescription: 'Haldi-stain-free oven-safe glass tiffin bowls with bamboo locking lids.',
    description:
      'Ditch plastic takeaway dabbas that absorb turmeric stains and odors. Thermal-shock resistant borosilicate glass moves from fridge to microwave or OTG cleanly, sealed with airtight bamboo lids.',
    materials: ['Borosilicate Glass', 'FSC Bamboo Lid', 'Removable Silicone Gasket'],
    origin: 'Clean-Glass Facility, Vadodara, Gujarat',
    endOfLife: 'Glass is 100% recyclable; bamboo lid is compostable.',
    certifications: ['Plastic-Free', 'FSC Certified'],
    ecoScore: 'A',
    impact: { co2SavedKg: 4.3, plasticAvoidedGrams: 640, waterSavedLiters: 90 },
    imageTheme: { accent: '#3d7068', bg: '#dff2ef', icon: 'bowl' },
    featured: false,
    rating: 4.7,
    reviewCount: 1,
  },
  {
    name: 'Solar-Powered Portable Lantern & USB-C Bank',
    slug: 'solar-portable-lantern',
    category: 'Solar & Eco Tech',
    price: 1499,
    originalPrice: 1899,
    stock: 22,
    shortDescription: 'High-efficiency monocrystalline solar lantern + phone charger for travel & power cuts.',
    description:
      'Charge effortlessly from sunlight on your balcony or terrace. Delivers 48 hours of warm dimmable LED light and doubles as a reliable backup phone charger during power outages or treks.',
    materials: ['Recycled ABS Housing', 'Monocrystalline Solar Panel', 'LiFePO4 Long-Life Cell'],
    origin: 'Clean-Energy Partner, Bengaluru, Karnataka',
    endOfLife: 'Modular battery pack replaceable & recyclable via e-waste take-back.',
    certifications: ['Carbon Neutral', 'Fair Trade'],
    ecoScore: 'A',
    impact: { co2SavedKg: 11.2, plasticAvoidedGrams: 150, waterSavedLiters: 80 },
    imageTheme: { accent: '#ca6702', bg: '#ffedd5', icon: 'sun' },
    featured: true,
    rating: 4.9,
    reviewCount: 1,
  },
  {
    name: 'Wheat-Straw Biodegradable MagSafe Phone Case',
    slug: 'wheat-straw-phone-case',
    category: 'Solar & Eco Tech',
    price: 599,
    originalPrice: 799,
    stock: 55,
    shortDescription: 'Drop-tested zero-plastic phone cover made from upcycled agricultural wheat straw.',
    description:
      'Turns leftover farm stubble into sleek, shock-absorbing phone protection—helping curb crop-residue burning while keeping permanent plastic out of landfills.',
    materials: ['Upcycled Punjab Wheat Straw Fiber', 'Plant Bio-Polymer (PBAT)', 'Soy Ink'],
    origin: 'Circular Bio-Materials Lab, Hyderabad, Telangana',
    endOfLife: 'Compostable within 12 months when discarded.',
    certifications: ['Compostable', 'Plastic-Free', 'Vegan'],
    ecoScore: 'A+',
    impact: { co2SavedKg: 1.9, plasticAvoidedGrams: 95, waterSavedLiters: 40 },
    imageTheme: { accent: '#588157', bg: '#e9f2e6', icon: 'phone' },
    featured: false,
    rating: 4.6,
    reviewCount: 1,
  },
  {
    name: 'Sanganer Plantable Wildflower Seed Notebooks (3-Pack)',
    slug: 'plantable-seed-paper-notebooks',
    category: 'Eco Stationery',
    price: 429,
    originalPrice: 549,
    stock: 64,
    shortDescription: 'Handmade recycled cotton-rag covers embedded with tulsi & wildflower seeds.',
    description:
      'Crafted by traditional kagzis in Sanganer using zero trees and chlorine-free recycled paper. Once your notebook is full, soak the cover in water, plant it in a pot, and watch tulsi and wildflowers sprout.',
    materials: ['100% Recycled Cotton-Rag Paper', 'Native Tulsi & Wildflower Seeds', 'Soy Ink'],
    origin: 'Kagzi Zero-Waste Paper Mill, Sanganer, Rajasthan',
    endOfLife: 'Covers sprout into plants; inner pages are 100% recyclable.',
    certifications: ['FSC Certified', 'Compostable', 'Plastic-Free'],
    ecoScore: 'A+',
    impact: { co2SavedKg: 2.4, plasticAvoidedGrams: 85, waterSavedLiters: 310 },
    imageTheme: { accent: '#6b4c9a', bg: '#efe8fa', icon: 'notebook' },
    featured: false,
    rating: 4.8,
    reviewCount: 1,
  },
  {
    name: 'Refillable Recycled Aluminum Gel Pen + 4 Ink Cores',
    slug: 'recycled-aluminum-pen-set',
    category: 'Eco Stationery',
    price: 499,
    originalPrice: null,
    stock: 40,
    shortDescription: 'Precision-milled reclaimed aluminum pen designed to replace 50 use-and-throw pens.',
    description:
      'Balanced for long exam and office writing sessions and built to last decades. Comes with four smooth water-based ink refills packed in kraft paper sleeves.',
    materials: ['100% Reclaimed Aluminum', 'Water-Based Non-Toxic Ink'],
    origin: 'Precision Reuse Workshop, Coimbatore, Tamil Nadu',
    endOfLife: 'Metal body is endlessly recyclable; refill for years.',
    certifications: ['Plastic-Free', 'Carbon Neutral'],
    ecoScore: 'B+',
    impact: { co2SavedKg: 1.4, plasticAvoidedGrams: 220, waterSavedLiters: 55 },
    imageTheme: { accent: '#495057', bg: '#e9ecef', icon: 'pen' },
    featured: false,
    rating: 4.7,
    reviewCount: 1,
  },
];

const PROMOS = [
  {
    code: 'FIRST10',
    description: '10% off any eco-friendly order across India for new & returning members.',
    discountPercent: 10,
    minOrderAmount: 0,
    badgeText: 'WELCOME OFFER',
    active: true,
  },
  {
    code: 'ECO15',
    description: '15% off sustainable essentials on orders of ₹999 or more.',
    discountPercent: 15,
    minOrderAmount: 999,
    badgeText: 'POPULAR',
    active: true,
  },
  {
    code: 'GREEN20',
    description: '20% off zero-waste bundles on orders of ₹1,999 or more + 2 trees planted.',
    discountPercent: 20,
    minOrderAmount: 1999,
    badgeText: 'BEST VALUE',
    active: true,
  },
];

const BLOG_POSTS = [
  {
    title: '5 Effortless Swaps to Make Your Indian Kitchen Plastic-Free',
    slug: 'five-swaps-plastic-free-indian-kitchen',
    category: 'Zero Waste',
    readTime: '4 min read',
    author: 'Meera Krishnan, Sustainability Editor',
    excerpt:
      'From coconut-coir kadai scrubbers to borosilicate glass tiffins, start with five practical daily swaps that last for years.',
    content: [
      'Most household single-use plastic quietly comes from the kitchen: green synthetic scrub pads, cling wrap, and stained plastic storage containers. Replacing everything overnight can feel expensive—instead, swap items only as your current ones wear out.',
      'Start by replacing plastic dish scrubbers with an Assam bamboo dish brush and coconut-coir heads. A single wooden handle lasts years while keeping microplastics out of household wastewater.',
      'Next, move leftover storage from plastic dabbas to borosilicate glass bowls that never absorb haldi stains or masala aromas, and keep rotis fresh with reusable Coorg beeswax cotton wraps.',
    ],
    impactTip: 'Swapping sponges and plastic food wraps prevents ~600g of household plastic waste every year.',
    accentColor: '#2d6a4f',
  },
  {
    title: 'How to Spot Genuine Eco-Certifications vs. Greenwashing in India',
    slug: 'read-eco-labels-avoid-greenwashing',
    category: 'Climate Action',
    readTime: '5 min read',
    author: 'Arjun Kulkarni, Materials Researcher',
    excerpt:
      'Vague terms like "herbal" or "natural" are often unregulated. Learn how audited standards and lifecycle Eco-Scores tell the real story.',
    content: [
      'Shopping aisles are filled with green leaf icons and promises like "earth friendly." Without verified material disclosures, marketing labels often hide conventional synthetic plastics or high-emission supply chains.',
      'Look for transparent third-party standards such as FSC Certified for bamboo and paper, GOTS for organic khadi and cotton textiles, and clear end-of-life disposal instructions.',
      'Every product on EcoCart India displays an audited Eco-Score (A+ to B+), artisan origin city, and exact CO₂ and plastic savings—so you can compare real impact before buying.',
    ],
    impactTip: 'Always check exact material percentages and whether a product is home-compostable or recyclable locally.',
    accentColor: '#1d6f72',
  },
  {
    title: 'Why Himalayan Hemp & Recycled Khadi Are Transforming Indian Fashion',
    slug: 'himalayan-hemp-recycled-khadi-fashion',
    category: 'Circular Fashion',
    readTime: '3 min read',
    author: 'Kavya Nair, Textile Advisor',
    excerpt:
      'Conventional cotton consumes thousands of liters of water. Discover how indigenous hemp and handloom khadi cut water use dramatically.',
    content: [
      'Conventional irrigated cotton places intense pressure on groundwater tables. Himalayan hemp thrives naturally on rainwater, enriches soil health, and yields fibers that outlast synthetic polyester.',
      'When blended with mechanically recycled khadi cotton in Gujarat handloom co-ops, the fabric becomes strong enough for daily groceries and commutes without virgin fiber extraction.',
      'Washing natural-fiber totes and garments in cold water and line-drying in shade preserves natural indigo and marigold dyes while cutting laundry energy use.',
    ],
    impactTip: 'Choosing 1 hemp-khadi tote over virgin canvas saves ~1,450 liters of water.',
    accentColor: '#4a6b53',
  },
  {
    title: 'Balcony Solar & Upcycled Farm Straw: Clean Tech Built for Indian Homes',
    slug: 'balcony-solar-upcycled-straw-indian-homes',
    category: 'Eco Home',
    readTime: '4 min read',
    author: 'Rohan Deshmukh, Clean-Tech Contributor',
    excerpt:
      'From solar terrace lanterns to phone cases made from Punjab wheat straw, local circular innovation is solving real everyday challenges.',
    content: [
      'India enjoys abundant sunshine across most of the year, making compact monocrystalline solar lanterns ideal for balconies, evening study desks, and backup charging during monsoon power cuts.',
      'Meanwhile, agricultural bio-materials like upcycled wheat straw turn seasonal crop residue into durable, compostable everyday accessories instead of letting it go to waste.',
      'Choosing LiFePO4 battery tech in portable solar lights multiplies charge cycles 3x–4x compared to ordinary batteries, avoiding frequent e-waste.',
    ],
    impactTip: 'One rechargeable solar lantern replaces over 150 disposable alkaline batteries across its lifespan.',
    accentColor: '#ca6702',
  },
];

async function seedDatabase({ reset = false } = {}) {
  if (reset) {
    await Promise.all([
      Product.deleteMany({}),
      PromoCode.deleteMany({}),
      BlogPost.deleteMany({}),
      Review.deleteMany({}),
      User.deleteMany({}),
      Order.deleteMany({}),
    ]);
  }

  const createdProducts = await Product.insertMany(PRODUCTS);
  await PromoCode.insertMany(PROMOS);
  await BlogPost.insertMany(BLOG_POSTS);

  const demoPasswordHash = await bcrypt.hash('EcoPass123!', 10);
  const demoUser = await User.create({
    name: 'Aanya Sharma',
    email: 'demo@ecocart.eco',
    passwordHash: demoPasswordHash,
    role: 'customer',
    savedImpact: {
      co2SavedKg: 14.3,
      plasticAvoidedGrams: 1840,
      waterSavedLiters: 1585,
      treesPlanted: 3,
    },
  });

  const sampleReviews = [
    {
      product: createdProducts[0]._id,
      user: demoUser._id,
      authorName: 'Aanya Sharma',
      rating: 5,
      title: 'Zero soggy plastic scrubbers ever again',
      comment: 'Cleans cast-iron tawas and kadais effortlessly and dries super fast in humid weather.',
      verifiedEcoBuyer: true,
    },
    {
      product: createdProducts[0]._id,
      authorName: 'Siddharth Rao',
      rating: 5,
      title: 'Sturdy Assam bamboo & zero plastic packaging',
      comment: 'Arrived wrapped in kraft paper with jute twine. Great quality for the price!',
      verifiedEcoBuyer: true,
    },
    {
      product: createdProducts[1]._id,
      authorName: 'Priya Nair',
      rating: 5,
      title: 'Keeps rotis and cut fruit fresh naturally',
      comment: 'Seals easily with hand warmth and rinses clean in cool water. No cling film needed.',
      verifiedEcoBuyer: true,
    },
    {
      product: createdProducts[2]._id,
      authorName: 'Vikram Mehta',
      rating: 5,
      title: 'Refreshing khus scent & rich lather',
      comment: 'Works great even with Bengaluru borewell water and easily lasted almost 3 months.',
      verifiedEcoBuyer: true,
    },
    {
      product: createdProducts[4]._id,
      authorName: 'Ananya Verma',
      rating: 5,
      title: 'Thick khadi weave handles sabzi mandi hauls',
      comment: 'Carries heavy groceries and my laptop comfortably. Love the natural indigo finish.',
      verifiedEcoBuyer: true,
    },
    {
      product: createdProducts[6]._id,
      authorName: 'Karthik Subramanian',
      rating: 5,
      title: 'Ice cold water even in peak May heat',
      comment: 'Zero metallic aftertaste and love the bamboo lid detail. Best ₹899 spent.',
      verifiedEcoBuyer: true,
    },
  ];

  for (let i = 0; i < createdProducts.length; i++) {
    const p = createdProducts[i];
    const existingCount = sampleReviews.filter((r) => String(r.product) === String(p._id)).length;
    if (existingCount === 0) {
      sampleReviews.push({
        product: p._id,
        authorName: 'EcoCart India Member',
        rating: Math.round(p.rating),
        title: 'Thoughtfully made in India & plastic-free',
        comment: `Works wonderfully in daily use and arrived completely plastic-free. Love the ${p.ecoScore} eco-rating!`,
        verifiedEcoBuyer: true,
      });
    }
  }

  await Review.insertMany(sampleReviews);

  await Order.create({
    user: demoUser._id,
    orderNumber: 'ECO-202601-108',
    items: [
      {
        product: createdProducts[0]._id,
        name: createdProducts[0].name,
        price: createdProducts[0].price,
        quantity: 1,
        impact: createdProducts[0].impact,
      },
      {
        product: createdProducts[6]._id,
        name: createdProducts[6].name,
        price: createdProducts[6].price,
        quantity: 1,
        impact: createdProducts[6].impact,
      },
    ],
    shippingAddress: {
      fullName: 'Aanya Sharma',
      street: '42 Indiranagar 100ft Road',
      city: 'Bengaluru',
      postalCode: '560038',
      country: 'India',
    },
    paymentMethod: 'Carbon-Neutral UPI',
    promoCode: 'ECO15',
    subtotal: 1348,
    discount: 202.2,
    shippingCost: 0,
    total: 1145.8,
    totalImpact: {
      co2SavedKg: 11.5,
      plasticAvoidedGrams: 1380,
      waterSavedLiters: 255,
      treesPlanted: 1,
    },
    status: 'Delivered',
  });

  console.log(`Seeded ${createdProducts.length} Indian eco products, ${PROMOS.length} INR promos, ${BLOG_POSTS.length} blog posts, and demo user (demo@ecocart.eco).`);
}

async function seedIfEmpty() {
  const count = await Product.countDocuments();
  if (count === 0) {
    console.log('Empty EcoCart database detected. Seeding Indian sustainable catalog...');
    await seedDatabase({ reset: false });
  }
}

if (require.main === module) {
  connectDB()
    .then(() => seedDatabase({ reset: true }))
    .then(() => {
      console.log('Database seed complete.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase, seedIfEmpty };
