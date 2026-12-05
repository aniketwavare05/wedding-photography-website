const mongoose = require('mongoose');

const websiteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: 'primary', unique: true },
    brandName: { type: String, default: 'WIDELENSBY AMOL' },
    hero: {
      title: { type: String, default: 'WIDELENSBY AMOL' },
      tagline: { type: String, default: 'Capturing Love, Creating Timeless Memories.' },
      subtitle: { type: String, default: 'Wedding Photography | Cinematography | Pre-Wedding Shoots' },
      backgroundImage: { type: String, default: '/images/hero-wedding.jpg' }
    },
    about: {
      heading: { type: String, default: 'Every Picture Tells a Beautiful Story.' },
      leadText: { type: String, default: '' },
      storyParagraphs: [{ type: String }],
      teamIntro: { type: String, default: '' },
      imagePrimary: { type: String, default: '/images/candid-bride.jpg' },
      imageSecondary: { type: String, default: '/images/prewedding-sunset.jpg' },
      stats: {
        yearsExperience: { type: Number, default: 6 },
        weddingsCaptured: { type: Number, default: 120 },
        preWeddingShoots: { type: Number, default: 85 },
        happyClients: { type: Number, default: 240 }
      }
    },
    visionMission: {
      visionTitle: { type: String, default: 'Our Vision' },
      visionText: {
        type: String,
        default: 'To become a trusted wedding photography and cinematography brand, capturing genuine emotions and timeless memories.'
      },
      visionImage: { type: String, default: '/images/traditional-mandap.jpg' },
      missionTitle: { type: String, default: 'Our Mission' },
      missionText: {
        type: String,
        default: 'To provide creative, professional and personalized photography services while preserving every beautiful moment.'
      },
      missionImage: { type: String, default: '/images/prewedding-sunset.jpg' }
    },
    whyChooseUs: [
      {
        title: { type: String },
        description: { type: String },
        icon: { type: String }
      }
    ],
    contact: {
      businessName: { type: String, default: 'WIDELENSBY AMOL' },
      phoneDisplay: { type: String, default: '+91 92841 72916' },
      phoneRaw: { type: String, default: '+919284172916' },
      whatsappNumber: { type: String, default: '919284172916' },
      email: { type: String, default: 'widelensbyamol@gmail.com' },
      instagramHandle: { type: String, default: '@widelensby_amol' },
      instagramUrl: { type: String, default: 'https://www.instagram.com/widelensby_amol/' },
      location: { type: String, default: 'Pune & Mumbai, Maharashtra, India (Available Worldwide)' },
      mapEmbedUrl: {
        type: String,
        default: 'https://www.google.com/maps?q=Pune,+Maharashtra,+India&output=embed'
      }
    },
    instagramFeed: [
      {
        imageUrl: { type: String },
        caption: { type: String },
        postUrl: { type: String }
      }
    ],
    termsAndConditions: [
      {
        title: { type: String },
        points: [{ type: String }]
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('WebsiteSettings', websiteSettingsSchema, 'WebsiteSettings');
