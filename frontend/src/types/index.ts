export interface GalleryCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  order: number;
  isActive: boolean;
}

export interface GalleryPhoto {
  _id: string;
  title: string;
  description: string;
  category: string;
  mediaType: 'photo' | 'video';
  url: string;
  thumbnailUrl?: string;
  publicId?: string;
  aspectRatio: 'portrait' | 'landscape' | 'square';
  tags?: string[];
  isFeatured: boolean;
  isPublished: boolean;
  sharesCount: number;
  order: number;
  createdAt: string;
}

export interface WeddingStory {
  _id: string;
  coupleNames: string;
  slug: string;
  weddingDate: string;
  location: string;
  coverImage: string;
  galleryImages: string[];
  shortSummary: string;
  description: string;
  highlightVideoUrl?: string;
  category: string;
  isFeatured: boolean;
  isPublished: boolean;
}

export interface PhotographyService {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  image: string;
  deliverables: string[];
  startingFrom: string;
  isActive: boolean;
  order: number;
}

export interface WeddingPackage {
  _id: string;
  name: string;
  slug: string;
  price: number;
  priceFormatted: string;
  tagline: string;
  description: string;
  features: string[];
  badge?: string;
  isPopular: boolean;
  isActive: boolean;
  order: number;
}

export interface CustomerReview {
  _id: string;
  customerName: string;
  email: string;
  rating: number;
  message: string;
  customerPhoto?: string;
  weddingDate?: string;
  eventLocation?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export type BookingStatus = 'New Enquiry' | 'Contacted' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface BookingRecord {
  _id: string;
  customerName: string;
  phone: string;
  email: string;
  eventType: string;
  weddingDate: string;
  eventLocation: string;
  selectedPackage: string;
  estimatedBudget?: string;
  additionalRequirements?: string;
  message?: string;
  clientPrivacyAccepted: boolean;
  allowPromoShowcase: boolean;
  status: BookingStatus;
  adminNotes?: string;
  createdAt: string;
}

export interface ContactEnquiryRecord {
  _id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'replied' | 'archived';
  createdAt: string;
}

export interface WebsiteSettings {
  brandName: string;
  hero: {
    title: string;
    tagline: string;
    subtitle: string;
    backgroundImage: string;
  };
  about: {
    heading: string;
    leadText: string;
    storyParagraphs: string[];
    teamIntro: string;
    imagePrimary: string;
    imageSecondary: string;
    stats: {
      yearsExperience: number;
      weddingsCaptured: number;
      preWeddingShoots: number;
      happyClients: number;
    };
  };
  visionMission: {
    visionTitle: string;
    visionText: string;
    visionImage: string;
    missionTitle: string;
    missionText: string;
    missionImage: string;
  };
  whyChooseUs: Array<{
    title: string;
    description: string;
    icon: string;
  }>;
  contact: {
    businessName: string;
    phoneDisplay: string;
    phoneRaw: string;
    whatsappNumber: string;
    email: string;
    instagramHandle: string;
    instagramUrl: string;
    location: string;
    mapEmbedUrl: string;
  };
  instagramFeed: Array<{
    imageUrl: string;
    caption: string;
    postUrl: string;
  }>;
  termsAndConditions: Array<{
    title: string;
    points: string[];
  }>;
}

export interface BootstrapPayload {
  settings: WebsiteSettings;
  categories: GalleryCategory[];
  photos: GalleryPhoto[];
  stories: WeddingStory[];
  services: PhotographyService[];
  packages: WeddingPackage[];
  reviews: CustomerReview[];
  reviewSummary: {
    totalReviews: number;
    averageRating: number;
  };
}
