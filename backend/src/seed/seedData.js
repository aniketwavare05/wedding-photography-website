const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const GalleryCategory = require('../models/GalleryCategory');
const GalleryPhoto = require('../models/GalleryPhoto');
const WeddingStory = require('../models/WeddingStory');
const Service = require('../models/Service');
const Package = require('../models/Package');
const Review = require('../models/Review');
const WebsiteSettings = require('../models/WebsiteSettings');

const CATEGORIES = [
  { name: 'Wedding Photography', slug: 'wedding-photography', order: 1 },
  { name: 'Pre-Wedding Photography', slug: 'pre-wedding-photography', order: 2 },
  { name: 'Candid Photography', slug: 'candid-photography', order: 3 },
  { name: 'Traditional Photography', slug: 'traditional-photography', order: 4 },
  { name: 'Cinematography', slug: 'cinematography', order: 5 },
  { name: 'Engagement', slug: 'engagement', order: 6 },
  { name: 'Haldi Ceremony', slug: 'haldi-ceremony', order: 7 },
  { name: 'Mehendi Ceremony', slug: 'mehendi-ceremony', order: 8 },
  { name: 'Couple Portraits', slug: 'couple-portraits', order: 9 },
  { name: 'Wedding Highlights', slug: 'wedding-highlights', order: 10 }
];

const GALLERY_ITEMS = [
  {
    title: 'Royal Heritage Courtyard Vows',
    description: 'Golden-hour editorial portrait of the bride and groom beneath carved sandstone arches.',
    category: 'Wedding Photography',
    mediaType: 'photo',
    url: '/images/hero-wedding.jpg',
    aspectRatio: 'landscape',
    isFeatured: true,
    isPublished: true,
    order: 1
  },
  {
    title: 'The Quiet Bridal Radiance',
    description: 'Soft window light capturing a joyful candid moment as the bride finishes her heirloom jewelry.',
    category: 'Candid Photography',
    mediaType: 'photo',
    url: '/images/candid-bride.jpg',
    aspectRatio: 'portrait',
    isFeatured: true,
    isPublished: true,
    order: 2
  },
  {
    title: 'Golden Hour Lakeside Promenade',
    description: 'Romantic pre-wedding walk along stone aqueducts bathed in warm sunset flare.',
    category: 'Pre-Wedding Photography',
    mediaType: 'photo',
    url: '/images/prewedding-sunset.jpg',
    aspectRatio: 'portrait',
    isFeatured: true,
    isPublished: true,
    order: 3
  },
  {
    title: 'Sacred Mandap Pheras at Twilight',
    description: 'Floral ivory and marigold mandap illuminated by warm fairy lights and ceremonial brass lamps.',
    category: 'Traditional Photography',
    mediaType: 'photo',
    url: '/images/traditional-mandap.jpg',
    aspectRatio: 'landscape',
    isFeatured: true,
    isPublished: true,
    order: 4
  },
  {
    title: 'Marigold Petals & Haldi Laughter',
    description: 'Unfiltered burst of laughter as family showers marigold petals during the morning Haldi ritual.',
    category: 'Haldi Ceremony',
    mediaType: 'photo',
    url: '/images/haldi-joy.jpg',
    aspectRatio: 'portrait',
    isFeatured: true,
    isPublished: true,
    order: 5
  },
  {
    title: 'Intricate Henna & Kundan Details',
    description: 'Fine art macro frame celebrating bridal mehendi, antique gold bangles, and embroidered ivory silk.',
    category: 'Mehendi Ceremony',
    mediaType: 'photo',
    url: '/images/mehendi-art.jpg',
    aspectRatio: 'landscape',
    isFeatured: true,
    isPublished: true,
    order: 6
  },
  {
    title: 'Forever Begins — Couple Portrait',
    description: 'Timeless royal couple framing crafted for heirloom wall prints and linen photobooks.',
    category: 'Couple Portraits',
    mediaType: 'photo',
    url: '/images/hero-wedding.jpg',
    aspectRatio: 'landscape',
    isFeatured: false,
    isPublished: true,
    order: 7
  },
  {
    title: 'Promise & Engagement Glow',
    description: 'Editorial portrait celebrating the intimate moment of saying yes under warm ambient light.',
    category: 'Engagement',
    mediaType: 'photo',
    url: '/images/candid-bride.jpg',
    aspectRatio: 'portrait',
    isFeatured: false,
    isPublished: true,
    order: 8
  },
  {
    title: 'Cinematic Wedding Highlight Film',
    description: 'An emotional glimpse into vows, music, laughter, and twilight pheras crafted in 4K cinema.',
    category: 'Cinematography',
    mediaType: 'video',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnailUrl: '/images/traditional-mandap.jpg',
    aspectRatio: 'landscape',
    isFeatured: true,
    isPublished: true,
    order: 9
  },
  {
    title: 'Sangeet & Phere Highlights Reel',
    description: 'Fast-paced vertical & widescreen wedding highlights crafted for effortless social sharing.',
    category: 'Wedding Highlights',
    mediaType: 'video',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    thumbnailUrl: '/images/haldi-joy.jpg',
    aspectRatio: 'landscape',
    isFeatured: false,
    isPublished: true,
    order: 10
  }
];

const WEDDING_STORIES = [
  {
    coupleNames: 'Aarav & Meera',
    slug: 'aarav-and-meera-royal-palace-wedding',
    weddingDate: 'November 24, 2025',
    location: 'Udaipur Heritage Courtyard',
    coverImage: '/images/hero-wedding.jpg',
    galleryImages: [
      '/images/hero-wedding.jpg',
      '/images/candid-bride.jpg',
      '/images/traditional-mandap.jpg',
      '/images/mehendi-art.jpg'
    ],
    shortSummary: 'Three days of sun-drenched courtyards, intimate bridal portraits, and a candlelit pheras ceremony under ivory florals.',
    description:
      'Aarav and Meera envisioned a celebration that felt deeply rooted in tradition yet effortlessly editorial. From the quiet morning getting-ready moments bathed in soft window light to the twilight pheras beneath cascading white roses and marigold garlands, every frame was composed to preserve genuine emotion without interrupting the flow of their rituals.',
    highlightVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    category: 'Royal Heritage Wedding',
    isFeatured: true,
    order: 1
  },
  {
    coupleNames: 'Rohan & Ananya',
    slug: 'rohan-and-ananya-sunlit-haldi-celebration',
    weddingDate: 'January 18, 2026',
    location: 'Pune Heritage Estate',
    coverImage: '/images/haldi-joy.jpg',
    galleryImages: [
      '/images/haldi-joy.jpg',
      '/images/mehendi-art.jpg',
      '/images/traditional-mandap.jpg'
    ],
    shortSummary: 'Golden marigold showers, unscripted laughter, and heartfelt family blessings across an intimate two-day celebration.',
    description:
      'Surrounded by childhood friends and three generations of family, Rohan and Ananya’s Haldi and Mehendi festivities overflowed with warmth and color. Our candid and cinematography teams blended quietly into the celebration, preserving every spontaneous smile, tear of joy, and golden shower of petals.',
    highlightVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    category: 'Intimate Cultural Wedding',
    isFeatured: true,
    order: 2
  },
  {
    coupleNames: 'Kabir & Tara',
    slug: 'kabir-and-tara-lakeside-pre-wedding',
    weddingDate: 'February 09, 2026',
    location: 'Mulshi Lake & Stone Arches',
    coverImage: '/images/prewedding-sunset.jpg',
    galleryImages: [
      '/images/prewedding-sunset.jpg',
      '/images/candid-bride.jpg',
      '/images/hero-wedding.jpg'
    ],
    shortSummary: 'A serene golden-hour pre-wedding narrative framed against ancient stone arches and shimmering lakeside reflections.',
    description:
      'Designed around gentle natural light and unhurried movement, Kabir and Tara’s pre-wedding session felt like a timeless European-inspired cinema reel. With subtle direction and editorial framing, we focused on quiet glances, wind-swept silhouettes, and effortless chemistry.',
    highlightVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    category: 'Pre-Wedding Editorial',
    isFeatured: true,
    order: 3
  }
];

const SERVICES = [
  {
    title: 'Wedding Photography',
    slug: 'wedding-photography',
    shortDescription: 'Editorial and storytelling coverage preserving every sacred ritual, glance, and celebration.',
    fullDescription:
      'Full-day wedding coverage blending timeless portraiture with unobtrusive documentary storytelling so every emotion, family blessing, and intricate detail lives forever.',
    image: '/images/hero-wedding.jpg',
    deliverables: ['Senior Lead Photographers', 'Color-Graded High-Res Gallery', 'Print-Ready Archive'],
    startingFrom: '₹59,999',
    order: 1
  },
  {
    title: 'Wedding Cinematography',
    slug: 'wedding-cinematography',
    shortDescription: '4K cinematic wedding films, emotional teasers, and timeless storytelling edits.',
    fullDescription:
      'Crafted with cinema lenses, stabilized gimbals, and ambient audio capture to weave vows, music, and candid laughter into a deeply personal wedding film.',
    image: '/images/traditional-mandap.jpg',
    deliverables: ['1-Min Cinematic Teaser', '3–7 Min Highlight Film', 'Full Ceremony Film'],
    startingFrom: 'Included in Gold & Platinum',
    order: 2
  },
  {
    title: 'Pre-Wedding Shoots',
    slug: 'pre-wedding-shoots',
    shortDescription: 'Scenic golden-hour couple sessions styled to reflect your unique love story.',
    fullDescription:
      'Personalized location scouting, wardrobe styling guidance, and relaxed couple direction at heritage palaces, lakesides, or destination retreats.',
    image: '/images/prewedding-sunset.jpg',
    deliverables: ['Location & Styling Guidance', 'Editorial Couple Portraits', 'Save-the-Date Teaser'],
    startingFrom: 'Custom Quote',
    order: 3
  },
  {
    title: 'Candid Photography',
    slug: 'candid-photography',
    shortDescription: 'Unscripted laughter, happy tears, and genuine human connections frozen in time.',
    fullDescription:
      'Our candid specialists anticipate fleeting moments—stealing glances across the mandap, parents wiping away tears, and friends erupting into celebration.',
    image: '/images/candid-bride.jpg',
    deliverables: ['Dedicated Candid Photographer', 'Editorial Color Grading', 'Online Private Gallery'],
    startingFrom: 'Included in All Packages',
    order: 4
  },
  {
    title: 'Traditional Photography',
    slug: 'traditional-photography',
    shortDescription: 'Classic, well-lit coverage of every ritual, guest blessing, and formal family portrait.',
    fullDescription:
      'Ensuring not a single relative, ceremony step, or stage portrait is missed with balanced lighting and respectful, organized coverage.',
    image: '/images/traditional-mandap.jpg',
    deliverables: ['Complete Ritual Coverage', 'Family Group Portraits', '200–300+ Edited Photos'],
    startingFrom: 'Included in All Packages',
    order: 5
  },
  {
    title: 'Drone Cinematography',
    slug: 'drone-cinematography',
    shortDescription: 'Breathtaking aerial perspectives of baraat processions, venues, and outdoor mandaps.',
    fullDescription:
      'Licensed aerial cinematography adding grand cinematic scale to heritage venues, seaside vows, and energetic wedding entries.',
    image: '/images/prewedding-sunset.jpg',
    deliverables: ['4K Stabilized Aerial Shots', 'Venue Establishing Sweeps', 'Integrated Film Cut'],
    startingFrom: 'Included in Platinum',
    order: 6
  },
  {
    title: 'Engagement Photography',
    slug: 'engagement-photography',
    shortDescription: 'Elegant ring-ceremony portraits and joyful evening celebration coverage.',
    fullDescription:
      'Intimate couple portraits, intricate ring macro shots, and vibrant candid documentation of your engagement soirée.',
    image: '/images/mehendi-art.jpg',
    deliverables: ['Candid & Traditional Coverage', 'Ring & Detail Portraits', 'Instant Social Teasers'],
    startingFrom: 'Custom Quote',
    order: 7
  },
  {
    title: 'Album Designing',
    slug: 'album-designing',
    shortDescription: 'Handcrafted linen and leatherette heirloom photobooks laid out like luxury magazines.',
    fullDescription:
      'Curated sequencing and minimalist editorial spreads printed on archival matte paper, including 25–30 page photobooks and 10-page couple candid albums.',
    image: '/images/candid-bride.jpg',
    deliverables: ['Custom Editorial Layout', 'Archival Matte Print', 'Protective Presentation Box'],
    startingFrom: 'Included in All Packages',
    order: 8
  },
  {
    title: 'Cinematic Reels',
    slug: 'cinematic-reels',
    shortDescription: 'High-impact vertical wedding reels edited swiftly for sharing with friends and family.',
    fullDescription:
      'Trend-aware yet timeless vertical edits synced to soulful music, delivered ready to share on Instagram and WhatsApp.',
    image: '/images/haldi-joy.jpg',
    deliverables: ['2–3 Signature Reels', 'Color-Matched Cinema Grade', 'Music & Beat Sync'],
    startingFrom: 'Included in All Packages',
    order: 9
  },
  {
    title: 'Birthday and Event Photography',
    slug: 'birthday-and-event-photography',
    shortDescription: 'Milestone birthdays, anniversaries, baby showers, and private family celebrations.',
    fullDescription:
      'Bringing the same luxury editorial eye and warm hospitality to milestone celebrations, corporate galas, and family gatherings.',
    image: '/images/haldi-joy.jpg',
    deliverables: ['Candid Event Coverage', 'Highlight Gallery', 'Fast Digital Delivery'],
    startingFrom: 'Custom Quote',
    order: 10
  }
];

const PACKAGES = [
  {
    name: 'Silver Package',
    slug: 'silver-package',
    price: 59999,
    priceFormatted: '₹59,999',
    tagline: 'Essential Luxury Coverage for Intimate Weddings',
    description: 'Thoughtfully crafted for couples seeking classic photography, candid moments, and a timeless keepsake album.',
    features: [
      'Traditional Photography',
      'Traditional Videography',
      'Candid Photography',
      '25-Page Photobook Album',
      '2 Cinematic Reels',
      '1-Minute Cinematic Teaser',
      '45–60 Minute Edited Video',
      '200 Edited Photos'
    ],
    badge: 'Essential',
    isPopular: false,
    isActive: true,
    order: 1
  },
  {
    name: 'Gold Package',
    slug: 'gold-package',
    price: 89999,
    priceFormatted: '₹89,999',
    tagline: 'Our Signature Storytelling & Cinematography Experience',
    description: 'Our most loved wedding collection pairing full cinematography with expanded candid coverage and curated films.',
    features: [
      'Traditional Photography',
      'Traditional Videography',
      'Candid Photography',
      'Cinematography',
      '30-Page Photobook Album',
      '2 Cinematic Reels',
      '1 Cinematic Story',
      '1-Minute Cinematic Teaser',
      '3–7 Minute Cinematic Video',
      '45–60 Minute Edited Film',
      '300 Edited Photos'
    ],
    badge: 'Most Popular',
    isPopular: true,
    isActive: true,
    order: 2
  },
  {
    name: 'Platinum Package',
    slug: 'platinum-package',
    price: 129999,
    priceFormatted: '₹1,29,999',
    tagline: 'Grand Royal Production with Drone & Dual-Camera Cinema',
    description: 'Complete luxury production featuring drone aerials, two-camera cinematography, dual heirloom albums, and flagship films.',
    features: [
      'Traditional Photography',
      'Traditional Videography',
      'Candid Photography',
      'Cinematography',
      'Drone Cinematography',
      '10-Page Couple Candid Album',
      '30-Page Photobook Album',
      '45-Minute Cinema Film',
      'Two-Camera Setup',
      '3 Cinematic Reels',
      '2 Cinematic Stories',
      '1-Minute Cinematic Teaser',
      '3–7 Minute Cinematic Video',
      '300 Edited Photos'
    ],
    badge: 'Royal Luxury',
    isPopular: false,
    isActive: true,
    order: 3
  }
];

const SAMPLE_REVIEWS = [
  {
    customerName: 'Sneha & Siddharth Kulkarni',
    email: 'sneha.k@example.com',
    rating: 5,
    message:
      'Amol and his team made us feel completely effortless in front of the camera. Every time we open our 30-page photobook or replay our teaser, we relive every emotion from our pheras.',
    customerPhoto: '/images/candid-bride.jpg',
    weddingDate: 'December 2025',
    eventLocation: 'Pune',
    status: 'approved'
  },
  {
    customerName: 'Priya & Harshvardhan Deshmukh',
    email: 'priya.d@example.com',
    rating: 5,
    message:
      'From our golden-hour pre-wedding shoot to the final Platinum cinema film, WIDELENSBY AMOL delivered pure magic. The drone shots and candid Haldi photos left our entire family speechless.',
    customerPhoto: '/images/haldi-joy.jpg',
    weddingDate: 'January 2026',
    eventLocation: 'Lonavala',
    status: 'approved'
  },
  {
    customerName: 'Riya & Vikramaditya Joshi',
    email: 'riya.j@example.com',
    rating: 5,
    message:
      'Warm, punctual, and deeply artistic. They captured tiny unscripted glances between our parents that we will treasure for generations. Highly recommend the Gold Package!',
    customerPhoto: '/images/prewedding-sunset.jpg',
    weddingDate: 'November 2025',
    eventLocation: 'Nashik',
    status: 'approved'
  }
];

const DEFAULT_SETTINGS = {
  singletonKey: 'primary',
  brandName: 'WIDELENSBY AMOL',
  hero: {
    title: 'WIDELENSBY AMOL',
    tagline: 'Capturing Love, Creating Timeless Memories.',
    subtitle: 'Wedding Photography | Cinematography | Pre-Wedding Shoots',
    backgroundImage: '/images/hero-wedding.jpg'
  },
  about: {
    heading: 'Every Picture Tells a Beautiful Story.',
    leadText:
      'WIDELENSBY AMOL is a boutique wedding photography and cinematography studio dedicated to preserving unscripted emotion, cultural richness, and timeless elegance.',
    storyParagraphs: [
      'We believe luxury wedding photography is never about stiff poses—it is about creating a calm, trusting space where your genuine joy shines naturally. Every tear during the vidaai, every burst of Haldi laughter, and every quiet hand-squeeze before the pheras deserves to be framed like a work of fine art.',
      'Blending editorial composition with soulful documentary filmmaking, our collective of photographers, cinematographers, and colorists crafts bespoke visual heirlooms tailored to each couple’s personality and traditions.'
    ],
    teamIntro:
      'Led by founder Amol and a seasoned crew of candid specialists, traditional chroniclers, drone pilots, and film editors, we partner closely with you from timeline planning to your handcrafted photobook delivery.',
    imagePrimary: '/images/candid-bride.jpg',
    imageSecondary: '/images/prewedding-sunset.jpg',
    stats: {
      yearsExperience: 6,
      weddingsCaptured: 120,
      preWeddingShoots: 85,
      happyClients: 240
    }
  },
  visionMission: {
    visionTitle: 'Our Vision',
    visionText:
      'To become a trusted wedding photography and cinematography brand, capturing genuine emotions and timeless memories.',
    visionImage: '/images/traditional-mandap.jpg',
    missionTitle: 'Our Mission',
    missionText:
      'To provide creative, professional and personalized photography services while preserving every beautiful moment.',
    missionImage: '/images/prewedding-sunset.jpg'
  },
  whyChooseUs: [
    {
      title: 'Professional Photography Team',
      description: 'Dedicated senior artists trained in heritage, destination, and intimate celebrations.',
      icon: 'Users'
    },
    {
      title: 'Creative Cinematography',
      description: '4K cinema-grade visuals with soulful storytelling and balanced natural audio.',
      icon: 'Film'
    },
    {
      title: 'Candid Photography',
      description: 'Unobtrusive observation that captures raw laughter, tears, and fleeting glances.',
      icon: 'Camera'
    },
    {
      title: 'Cinematic Storytelling',
      description: 'Cohesive narrative arcs that feel like watching your own classic romance film.',
      icon: 'Sparkles'
    },
    {
      title: 'Personalized Direction',
      description: 'Gentle, natural posing guidance so even camera-shy couples feel effortless.',
      icon: 'Compass'
    },
    {
      title: 'High-Quality Editing',
      description: 'Signature warm, true-to-skin-tone color grading built to age gracefully.',
      icon: 'Sliders'
    },
    {
      title: 'Drone Cinematography',
      description: 'Sweeping aerial perspectives celebrating grand venues and joyful processions.',
      icon: 'Aperture'
    },
    {
      title: 'Customer Satisfaction',
      description: 'Transparent communication, punctual delivery, and white-glove client care.',
      icon: 'HeartHandshake'
    }
  ],
  contact: {
    businessName: 'WIDELENSBY AMOL',
    phoneDisplay: '+91 92841 72916',
    phoneRaw: '+919284172916',
    whatsappNumber: '919284172916',
    email: 'widelensbyamol@gmail.com',
    instagramHandle: '@widelensby_amol',
    instagramUrl: 'https://www.instagram.com/widelensby_amol/',
    location: 'Pune & Mumbai, Maharashtra, India (Available Worldwide)',
    mapEmbedUrl: 'https://www.google.com/maps?q=Pune,+Maharashtra,+India&output=embed'
  },
  instagramFeed: [
    {
      imageUrl: '/images/hero-wedding.jpg',
      caption: 'Golden courtyard vows and heirloom elegance. #WidelensbyAmol',
      postUrl: 'https://www.instagram.com/widelensby_amol/'
    },
    {
      imageUrl: '/images/candid-bride.jpg',
      caption: 'Quiet bridal morning light before the mandap.',
      postUrl: 'https://www.instagram.com/widelensby_amol/'
    },
    {
      imageUrl: '/images/haldi-joy.jpg',
      caption: 'Marigold petals & unfiltered Haldi laughter.',
      postUrl: 'https://www.instagram.com/widelensby_amol/'
    },
    {
      imageUrl: '/images/mehendi-art.jpg',
      caption: 'Intricate henna stories and antique gold details.',
      postUrl: 'https://www.instagram.com/widelensby_amol/'
    },
    {
      imageUrl: '/images/traditional-mandap.jpg',
      caption: 'Twilight pheras beneath thousands of warm lights.',
      postUrl: 'https://www.instagram.com/widelensby_amol/'
    },
    {
      imageUrl: '/images/prewedding-sunset.jpg',
      caption: 'Lakeside pre-wedding magic at golden hour.',
      postUrl: 'https://www.instagram.com/widelensby_amol/'
    }
  ],
  termsAndConditions: [
    {
      title: 'Booking and Payment',
      points: [
        '50% advance required at the time of booking.',
        'Remaining 50% payable on the day of the shoot.'
      ]
    },
    {
      title: 'Travel, Food and Stay',
      points: [
        'Travel, food and accommodation expenses are the client’s responsibility.'
      ]
    },
    {
      title: 'Cancellation Policy',
      points: [
        'Advance amount is non-refundable.',
        'Advance may be adjusted for a future shoot, subject to agreement.'
      ]
    },
    {
      title: 'Content Usage',
      points: [
        'Photography and videos may be used for promotional purposes on social media and other platforms, subject to the agreed client consent.'
      ]
    }
  ]
};

async function ensureSeeded({ force = false } = {}) {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@widelensbyamol.com').toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || 'Amol@2026!';

  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPass, 12);
    await Admin.findOneAndUpdate(
      { email: adminEmail },
      {
        $setOnInsert: {
          name: 'Amol (Studio Admin)',
          email: adminEmail,
          passwordHash,
          role: 'superadmin'
        }
      },
      { upsert: true }
    );
  }

  if (force || (await WebsiteSettings.countDocuments()) === 0) {
    await WebsiteSettings.findOneAndUpdate(
      { singletonKey: 'primary' },
      { $set: DEFAULT_SETTINGS },
      { upsert: true, new: true }
    );
  }

  if (force || (await GalleryCategory.countDocuments()) === 0) {
    for (const cat of CATEGORIES) {
      await GalleryCategory.findOneAndUpdate({ slug: cat.slug }, cat, { upsert: true });
    }
  }

  if (force || (await GalleryPhoto.countDocuments()) === 0) {
    if (force) await GalleryPhoto.deleteMany({});
    await GalleryPhoto.insertMany(GALLERY_ITEMS);
  }

  if (force || (await WeddingStory.countDocuments()) === 0) {
    for (const story of WEDDING_STORIES) {
      await WeddingStory.findOneAndUpdate({ slug: story.slug }, story, { upsert: true });
    }
  }

  if (force || (await Service.countDocuments()) === 0) {
    for (const service of SERVICES) {
      await Service.findOneAndUpdate({ slug: service.slug }, service, { upsert: true });
    }
  }

  if (force || (await Package.countDocuments()) === 0) {
    for (const pkg of PACKAGES) {
      await Package.findOneAndUpdate({ slug: pkg.slug }, pkg, { upsert: true });
    }
  }

  if (force || (await Review.countDocuments()) === 0) {
    if (force) await Review.deleteMany({});
    await Review.insertMany(SAMPLE_REVIEWS);
  }
}

module.exports = { ensureSeeded };
